'use client';

import { Segmented } from '@/components/ui';
import type { DifficultyLevel } from '@ats-platform/types';

export const DIFFICULTY_OPTIONS: { value: DifficultyLevel; label: string }[] = [
    { value: 'easy', label: 'Dễ' },
    { value: 'medium', label: 'Trung bình' },
    { value: 'hard', label: 'Khó' },
];

interface DifficultySelectorProps {
    selected: DifficultyLevel;
    onSelect: (difficulty: DifficultyLevel) => void;
}

export function DifficultySelector({ selected, onSelect }: DifficultySelectorProps) {
    return (
        <div>
            <Segmented
                label="Độ khó"
                options={DIFFICULTY_OPTIONS}
                value={selected}
                onValueChange={(v) => onSelect(v as DifficultyLevel)}
            />
        </div>
    );
}
