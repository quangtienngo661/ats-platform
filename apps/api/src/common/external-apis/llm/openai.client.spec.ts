import { ConfigService } from '@nestjs/config';
import { AiActionType } from '@ats-platform/database';
import { OpenAI } from 'openai';
import { OpenAiClient } from './openai.client';
import { LlmRequest } from './llm.types';

const mockCreate = jest.fn();
jest.mock('openai', () => ({
  OpenAI: jest.fn().mockImplementation(() => ({
    responses: { create: mockCreate },
  })),
}));

describe('OpenAiClient', () => {
  let env: Record<string, string | undefined>;

  const buildConfig = () =>
    ({
      get: jest.fn((key: string) => env[key]),
      getOrThrow: jest.fn((key: string) => {
        if (env[key] === undefined) throw new Error(`missing ${key}`);
        return env[key];
      }),
    }) as unknown as ConfigService;

  const buildRequest = (overrides: Partial<LlmRequest> = {}): LlmRequest => ({
    refId: 'ref-1',
    actionType: AiActionType.cv_scoring,
    tier: 'pro',
    reasoning: 'high',
    systemPrompt: 'SYSTEM PROMPT',
    content: 'USER CONTENT',
    signal: new AbortController().signal,
    ...overrides,
  });

  beforeEach(() => {
    env = { OPENAI_API_KEY: 'sk-test' };
    (OpenAI as unknown as jest.Mock).mockClear();
    mockCreate.mockReset().mockResolvedValue({
      output_text: '{"ok":true}',
      usage: {
        input_tokens: 1,
        output_tokens: 2,
        output_tokens_details: { reasoning_tokens: 0 },
      },
    });
  });

  it('creates the client with maxRetries 0', () => {
    new OpenAiClient(buildConfig());

    expect(OpenAI).toHaveBeenCalledWith({
      apiKey: 'sk-test',
      maxRetries: 0,
    });
  });

  it('sends model per tier, instructions = systemPrompt, input = content plus the JSON hint, text.format json_object, reasoning effort = req.reasoning, signal', async () => {
    const client = new OpenAiClient(buildConfig());
    const signal = new AbortController().signal;

    const pro = await client.generateJson(
      buildRequest({ tier: 'pro', reasoning: 'high', signal }),
    );
    const flash = await client.generateJson(
      buildRequest({ tier: 'flash', reasoning: 'medium', signal }),
    );

    expect(mockCreate).toHaveBeenNthCalledWith(
      1,
      {
        model: 'gpt-6.1-sol',
        instructions: 'SYSTEM PROMPT',
        input: 'USER CONTENT\n\nRespond with a JSON object.',
        text: { format: { type: 'json_object' } },
        reasoning: { effort: 'high' },
      },
      { signal },
    );
    expect(mockCreate).toHaveBeenNthCalledWith(
      2,
      {
        model: 'gpt-6-luna',
        instructions: 'SYSTEM PROMPT',
        input: 'USER CONTENT\n\nRespond with a JSON object.',
        text: { format: { type: 'json_object' } },
        reasoning: { effort: 'medium' },
      },
      { signal },
    );
    expect(pro.model).toBe('gpt-6.1-sol');
    expect(flash.model).toBe('gpt-6-luna');
  });

  // OpenAI rejects text.format json_object with a 400 unless the INPUT (not the instructions)
  // contains the word "json"; every prompt keeps that word in the system prompt only.
  it('appends the JSON hint to input when the content does not mention json', async () => {
    const client = new OpenAiClient(buildConfig());

    await client.generateJson(buildRequest({ content: 'CV text', systemPrompt: 'Return JSON.' }));

    expect(mockCreate.mock.calls[0][0].input).toBe(
      'CV text\n\nRespond with a JSON object.',
    );
  });

  it('leaves input unchanged when the content already mentions json, in any case', async () => {
    const client = new OpenAiClient(buildConfig());

    for (const content of ['Answer as json', 'Answer as JSON', '{"cv":"Json"}']) {
      await client.generateJson(buildRequest({ content }));
    }

    expect(mockCreate.mock.calls.map((c) => c[0].input)).toEqual([
      'Answer as json',
      'Answer as JSON',
      '{"cv":"Json"}',
    ]);
  });

  it('appends the hint to empty content', async () => {
    const client = new OpenAiClient(buildConfig());

    await client.generateJson(buildRequest({ content: '' }));

    expect(mockCreate.mock.calls[0][0].input).toBe(
      '\n\nRespond with a JSON object.',
    );
  });

  it('model env overrides', async () => {
    env.OPENAI_MODEL_PRO = 'custom-pro';
    env.OPENAI_MODEL_FLASH = 'custom-flash';
    const client = new OpenAiClient(buildConfig());

    const pro = await client.generateJson(buildRequest({ tier: 'pro' }));
    const flash = await client.generateJson(buildRequest({ tier: 'flash' }));

    expect(mockCreate.mock.calls[0][0].model).toBe('custom-pro');
    expect(mockCreate.mock.calls[1][0].model).toBe('custom-flash');
    expect(pro.model).toBe('custom-pro');
    expect(flash.model).toBe('custom-flash');
  });

  it('modelFor names the model each tier uses, honouring the env overrides', () => {
    expect(new OpenAiClient(buildConfig()).modelFor('pro')).toBe('gpt-6.1-sol');
    expect(new OpenAiClient(buildConfig()).modelFor('flash')).toBe(
      'gpt-6-luna',
    );

    env.OPENAI_MODEL_PRO = 'custom-pro';
    expect(new OpenAiClient(buildConfig()).modelFor('pro')).toBe('custom-pro');
  });

  it('returns the raw output_text without parsing it', async () => {
    mockCreate.mockResolvedValue({ output_text: 'not json', usage: {} });
    const client = new OpenAiClient(buildConfig());

    const result = await client.generateJson(buildRequest());

    expect(result.text).toBe('not json');
  });

  it('reads input/output tokens from usage; output_tokens already includes reasoning tokens, so they are not added again', async () => {
    mockCreate.mockResolvedValue({
      output_text: '{}',
      usage: {
        input_tokens: 200,
        output_tokens: 60,
        output_tokens_details: { reasoning_tokens: 40 },
      },
    });
    const client = new OpenAiClient(buildConfig());

    const result = await client.generateJson(buildRequest());

    expect(result.promptTokens).toBe(200);
    expect(result.outputTokens).toBe(60);
  });

  it('reports zero tokens when usage is missing', async () => {
    mockCreate.mockResolvedValue({ output_text: '{}' });
    const client = new OpenAiClient(buildConfig());

    const result = await client.generateJson(buildRequest());

    expect(result.promptTokens).toBe(0);
    expect(result.outputTokens).toBe(0);
  });
});
