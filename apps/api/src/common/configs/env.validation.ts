import { plainToInstance } from 'class-transformer';
import {
  IsIn,
  IsNotEmpty,
  IsNumberString,
  IsOptional,
  IsString,
  Matches,
  MinLength,
  ValidateIf,
  validateSync,
} from 'class-validator';

/**
 * Fail-fast validation of environment variables at application bootstrap.
 * Wired into `ConfigModule.forRoot({ validate })` so the process crashes on
 * startup — with a clear list of what's wrong — instead of deferring config
 * errors to the first request that happens to read the bad variable.
 *
 * Only variables the API actually reads are declared here. Variables that
 * have a runtime default or self-guard (SERVER_PORT, ADMIN_*, EMAIL_VERIFICATION_*)
 * are intentionally not required.
 */
class EnvironmentVariables {
  @IsNotEmpty()
  @IsString()
  DATABASE_URL!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(16, { message: 'JWT_SECRET phải dài ít nhất 16 ký tự' })
  JWT_SECRET!: string;

  // Text-generation provider; unset means gemini.
  @IsOptional()
  @IsIn(['gemini', 'openai'], {
    message: 'AI_PROVIDER phải là gemini hoặc openai',
  })
  AI_PROVIDER?: string;

  // Each provider's key is only required while that provider is selected.
  @ValidateIf((o) => o.AI_PROVIDER !== 'openai')
  @IsNotEmpty()
  @IsString()
  GOOGLE_API_KEY?: string;

  @ValidateIf((o) => o.AI_PROVIDER === 'openai')
  @IsNotEmpty()
  @IsString()
  OPENAI_API_KEY?: string;

  @IsOptional()
  @IsString()
  OPENAI_MODEL_PRO?: string;

  @IsOptional()
  @IsString()
  OPENAI_MODEL_FLASH?: string;

  // Cosine similarity at which a CV skill counts as the job skill when it is not an alias of it (0 to 1).
  // Unset = DEFAULT_SKILL_MATCH_THRESHOLD (0.85, from the real-embedding probe of 12/12/2026).
  @IsOptional()
  @Matches(/^(0(\.\d+)?|1(\.0+)?)$/, {
    message: 'SKILL_MATCH_THRESHOLD phải là số từ 0 đến 1',
  })
  SKILL_MATCH_THRESHOLD?: string;

  // How many reviewed screenings of the same posting are shown to the model as calibration anchors
  // (1 to 10). Unset = 3.
  @IsOptional()
  @Matches(/^([1-9]|10)$/, {
    message: 'ANCHOR_COUNT phải là số nguyên từ 1 đến 10',
  })
  ANCHOR_COUNT?: string;

  @IsNotEmpty()
  @IsString()
  REDIS_HOST!: string;

  @IsNotEmpty()
  @IsNumberString({}, { message: 'REDIS_PORT phải là số' })
  REDIS_PORT!: string;

  @IsNotEmpty()
  @IsString()
  CLIENT_URL!: string;

  @IsIn(['development', 'production', 'test'], {
    message: 'NODE_ENV phải là development, production hoặc test',
  })
  NODE_ENV!: string;

  @IsOptional()
  @IsNumberString({}, { message: 'SERVER_PORT phải là số' })
  SERVER_PORT?: string;

  // SMTP chỉ bắt buộc khi bật gửi mail
  @IsOptional()
  @IsString()
  SMTP_ENABLED?: string;

  @ValidateIf((o) => o.SMTP_ENABLED === 'true')
  @IsNotEmpty()
  @IsString()
  SMTP_HOST?: string;

  @ValidateIf((o) => o.SMTP_ENABLED === 'true')
  @IsNotEmpty()
  @IsNumberString({}, { message: 'SMTP_PORT phải là số' })
  SMTP_PORT?: string;

  @ValidateIf((o) => o.SMTP_ENABLED === 'true')
  @IsNotEmpty()
  @IsString()
  SMTP_USER?: string;

  @ValidateIf((o) => o.SMTP_ENABLED === 'true')
  @IsNotEmpty()
  @IsString()
  SMTP_PASS?: string;

  @ValidateIf((o) => o.SMTP_ENABLED === 'true')
  @IsNotEmpty()
  @IsString()
  SMTP_FROM?: string;

  // LiveKit (GĐ4): all three or none. None → the API boots and the interview room answers 503.
  @ValidateIf(usesLiveKit)
  @IsNotEmpty()
  @IsString()
  LIVEKIT_API_KEY?: string;

  @ValidateIf(usesLiveKit)
  @IsNotEmpty()
  @IsString()
  LIVEKIT_API_SECRET?: string;

  // The address BROWSERS use to reach LiveKit, not the one the API would use.
  @ValidateIf(usesLiveKit)
  @Matches(/^(wss?|https?):\/\/\S+$/, {
    message: 'LIVEKIT_PUBLIC_URL phải bắt đầu bằng ws://, wss://, http:// hoặc https://',
  })
  LIVEKIT_PUBLIC_URL?: string;
}

function usesLiveKit(o: Record<string, unknown>): boolean {
  return ['LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET', 'LIVEKIT_PUBLIC_URL'].some(
    (key) => o[key] !== undefined,
  );
}

export function validate(config: Record<string, unknown>) {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: false,
  });

  const errors = validateSync(validated, { skipMissingProperties: false });

  if (errors.length > 0) {
    const messages = errors
      .map((e) => Object.values(e.constraints ?? {}).join(', '))
      .join('\n  - ');
    throw new Error(`Env validation thất bại:\n  - ${messages}`);
  }

  // Trả về config gốc (không phải instance) để giữ nguyên mọi biến khác cho ConfigService.
  return config;
}
