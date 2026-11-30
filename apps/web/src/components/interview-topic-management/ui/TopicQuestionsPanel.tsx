'use client';

import { useCallback, useEffect, useState } from 'react';
import { unstable_rethrow } from 'next/navigation';
import { DifficultyLevel } from '@ats-platform/types';
import { Badge, Button, Dialog, Field, Select, Textarea } from '@/components/ui';
import { toast } from '@/lib/toast';
import {
    createTopicQuestionAction,
    getTopicQuestionsAction,
    updateTopicQuestionAction,
} from '@/servers/interviews/interview-questions.action';
import type { IInterviewQuestion } from '@/types/interfaces/interview-question.interface';
import type { IInterviewTopic } from '@/types/interfaces/interview.interface';

interface TopicQuestionsPanelProps {
    topic: IInterviewTopic;
    onClose: () => void;
}

const DIFFICULTIES: { value: DifficultyLevel; label: string }[] = [
    { value: DifficultyLevel.easy, label: 'Dễ' },
    { value: DifficultyLevel.medium, label: 'Trung bình' },
    { value: DifficultyLevel.hard, label: 'Khó' },
];

const parsePoints = (text: string) =>
    text.split('\n').map((line) => line.trim()).filter(Boolean);

const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((item, index) => item === b[index]);

export function TopicQuestionsPanel({ topic, onClose }: TopicQuestionsPanelProps) {
    const [questions, setQuestions] = useState<IInterviewQuestion[] | null>(null);
    const [total, setTotal] = useState(0);
    const [loadFailed, setLoadFailed] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    const [difficulty, setDifficulty] = useState<DifficultyLevel>(DifficultyLevel.easy);
    const [text, setText] = useState('');
    const [pointsText, setPointsText] = useState('');
    const [editing, setEditing] = useState<IInterviewQuestion | null>(null);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        try {
            const result = await getTopicQuestionsAction(topic.topicId);
            setQuestions(result.items);
            setTotal(result.pagination.total);
            setLoadFailed(false);
        } catch (error) {
            unstable_rethrow(error);
            setLoadFailed(true);
        }
    }, [topic.topicId]);

    useEffect(() => {
        void load();
    }, [load]);

    function resetForm() {
        setEditing(null);
        setDifficulty(DifficultyLevel.easy);
        setText('');
        setPointsText('');
    }

    function startEditing(question: IInterviewQuestion) {
        setMessage(null);
        setEditing(question);
        setDifficulty(question.difficulty);
        setText(question.questionText);
        setPointsText(question.expectedPoints.join('\n'));
    }

    async function submit() {
        const questionText = text.trim();
        const expectedPoints = parsePoints(pointsText);
        if (!questionText) return setMessage('Vui lòng nhập nội dung câu hỏi');
        if (expectedPoints.length === 0) return setMessage('Cần ít nhất một ý mong đợi');

        setSaving(true);
        setMessage(null);
        try {
            let result;
            if (editing) {
                const changes = {
                    ...(difficulty !== editing.difficulty ? { difficulty } : {}),
                    ...(questionText !== editing.questionText ? { questionText } : {}),
                    ...(!sameList(expectedPoints, editing.expectedPoints) ? { expectedPoints } : {}),
                };
                if (Object.keys(changes).length === 0) {
                    resetForm();
                    return;
                }
                result = await updateTopicQuestionAction(editing.questionId, changes);
            } else {
                result = await createTopicQuestionAction(topic.topicId, { difficulty, questionText, expectedPoints });
            }

            if (!result.success) return setMessage(result.message);
            toast.success('Thành công', result.message);
            resetForm();
            await load();
        } catch (error) {
            unstable_rethrow(error);
            setMessage('Lưu câu hỏi thất bại. Vui lòng thử lại.');
        } finally {
            setSaving(false);
        }
    }

    async function setActive(question: IInterviewQuestion, isActive: boolean) {
        setMessage(null);
        try {
            const result = await updateTopicQuestionAction(question.questionId, { isActive });
            if (!result.success) return setMessage(result.message);
            setQuestions((current) =>
                current?.map((item) => (item.questionId === question.questionId ? { ...item, isActive } : item)) ?? null,
            );
        } catch (error) {
            unstable_rethrow(error);
            setMessage('Cập nhật câu hỏi thất bại. Vui lòng thử lại.');
        }
    }

    const active = questions?.filter((question) => question.isActive) ?? [];
    const hidden = questions?.filter((question) => !question.isActive) ?? [];

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !saving) onClose();
            }}
            title={`Câu hỏi: ${topic.name}`}
            description="Ngân hàng câu hỏi dùng chung cho mọi tổ chức. Phiên phỏng vấn thử ưu tiên lấy câu từ đây."
            size="lg"
            footer={
                <Button variant="secondary" onClick={onClose} disabled={saving}>
                    Đóng
                </Button>
            }
        >
            {message && <ErrorNote>{message}</ErrorNote>}
            {loadFailed && <ErrorNote>Không thể tải câu hỏi. Vui lòng thử lại.</ErrorNote>}
            {questions === null && !loadFailed && (
                <p className="mb-3 text-body-sm text-ink-3">Đang tải câu hỏi…</p>
            )}

            {questions !== null && (
                <div className="mb-6 space-y-4">
                    {total > questions.length && (
                        <p className="text-caption text-ink-3">
                            Đang hiển thị {questions.length} trên {total} câu hỏi
                        </p>
                    )}
                    {DIFFICULTIES.map(({ value, label }) => (
                        <QuestionGroup key={value} label={label}
                            questions={active.filter((question) => question.difficulty === value)}
                            emptyText="Chưa có câu hỏi"
                            onEdit={startEditing}
                            action={{ label: 'Ẩn câu hỏi', onClick: (question) => setActive(question, false) }} />
                    ))}
                    {hidden.length > 0 && (
                        <QuestionGroup label="Đã ẩn" questions={hidden} onEdit={startEditing}
                            action={{ label: 'Hiện lại câu hỏi', onClick: (question) => setActive(question, true) }} />
                    )}
                </div>
            )}

            <form className="space-y-3 border-t border-line pt-4"
                onSubmit={(event) => { event.preventDefault(); void submit(); }}>
                <h3 className="text-body font-semibold text-ink">
                    {editing ? 'Sửa câu hỏi' : 'Thêm câu hỏi'}
                </h3>
                <Field label="Độ khó">
                    {(f) => (
                        <Select {...f} value={difficulty} disabled={saving}
                            onChange={(event) => setDifficulty(event.target.value as DifficultyLevel)}>
                            {DIFFICULTIES.map(({ value, label }) => (
                                <option key={value} value={value}>{label}</option>
                            ))}
                        </Select>
                    )}
                </Field>
                <Field label="Câu hỏi">
                    {(f) => (
                        <Textarea {...f} value={text} rows={2} maxLength={1000} disabled={saving}
                            onChange={(event) => setText(event.target.value)} />
                    )}
                </Field>
                <Field label="Ý mong đợi (mỗi dòng một ý)">
                    {(f) => (
                        <Textarea {...f} value={pointsText} rows={3} disabled={saving}
                            onChange={(event) => setPointsText(event.target.value)} />
                    )}
                </Field>
                <div className="flex justify-end gap-2">
                    {editing && (
                        <Button variant="ghost" onClick={resetForm} disabled={saving}>
                            Hủy sửa
                        </Button>
                    )}
                    <Button type="submit" loading={saving}>
                        {editing ? 'Lưu thay đổi' : 'Thêm câu hỏi'}
                    </Button>
                </div>
            </form>
        </Dialog>
    );
}

function ErrorNote({ children }: { children: string }) {
    return (
        <p role="alert" className="mb-3 rounded-ctl bg-danger-soft px-3 py-2 text-body-sm text-danger">
            {children}
        </p>
    );
}

interface QuestionGroupProps {
    label: string;
    questions: IInterviewQuestion[];
    emptyText?: string;
    onEdit: (question: IInterviewQuestion) => void;
    action: { label: string; onClick: (question: IInterviewQuestion) => void };
}

function QuestionGroup({ label, questions, emptyText, onEdit, action }: QuestionGroupProps) {
    return (
        <section aria-label={label}>
            <h3 className="mb-2 text-body-sm font-semibold text-ink" aria-hidden="true">{label}</h3>
            {questions.length === 0 ? (
                <p className="text-caption text-ink-3">{emptyText}</p>
            ) : (
                <ul className="space-y-2">
                    {questions.map((question) => (
                        <li key={question.questionId} className="rounded-ctl border border-line p-3">
                            <p className="break-words text-body-sm text-ink">{question.questionText}</p>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {question.expectedPoints.map((point, index) => (
                                    // An expected point is a sentence, so the badge may wrap.
                                    <Badge key={`${index}-${point}`} className="h-auto min-h-5 whitespace-normal break-words">
                                        {point}
                                    </Badge>
                                ))}
                            </div>
                            <div className="mt-2 flex gap-2">
                                <Button variant="ghost" size="sm" onClick={() => onEdit(question)}
                                    aria-label={`Sửa câu hỏi: ${question.questionText}`}>
                                    Sửa
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => action.onClick(question)}
                                    aria-label={`${action.label}: ${question.questionText}`}>
                                    {action.label === 'Ẩn câu hỏi' ? 'Ẩn' : 'Hiện lại'}
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
