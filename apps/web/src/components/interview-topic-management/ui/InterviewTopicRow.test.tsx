import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { IInterviewTopic } from '@/types/interfaces/interview.interface';
import { InterviewTopicRow } from './InterviewTopicRow';

vi.mock('./DeleteInterviewTopicDialog', () => ({ DeleteInterviewTopicDialog: () => null }));

const topic: IInterviewTopic = {
  topicId: 'topic-1',
  name: 'Node.js & NestJS',
  _count: { sessions: 2 },
};

describe('InterviewTopicRow', () => {
  it('has a "Câu hỏi" menu item that opens the questions of this topic', async () => {
    const user = userEvent.setup();
    const onQuestions = vi.fn();
    render(
      <table>
        <tbody>
          <InterviewTopicRow topic={topic} onEdit={vi.fn()} onQuestions={onQuestions} />
        </tbody>
      </table>,
    );

    screen.getByRole('button', { name: 'Tùy chọn' }).focus();
    await user.keyboard('{Enter}');
    // Control: the row's other actions are still there.
    expect(await screen.findByRole('menuitem', { name: 'Chỉnh sửa' })).toBeVisible();
    await user.click(screen.getByRole('menuitem', { name: 'Câu hỏi' }));

    expect(onQuestions).toHaveBeenCalledWith(topic);
  });
});
