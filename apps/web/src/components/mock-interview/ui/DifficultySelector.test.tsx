// Component behaviour: picking a level, and no promised easy/medium/hard split. The question bank fills a
// session with the chosen level only, so any fixed split on screen would be wrong.
import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { DifficultyLevel } from '@ats-platform/types';
import { DifficultySelector as LegacyDifficultySelector } from '@/legacy/components/mock-interview/ui/DifficultySelector';
import { DifficultySelector } from './DifficultySelector';

const PROMISED_SPLIT = /\d+\s*(dễ|trung bình|khó)/i;

function Modern() {
    const [level, setLevel] = useState<DifficultyLevel>('medium');
    return <DifficultySelector selected={level} onSelect={setLevel} />;
}

function Legacy() {
    const [level, setLevel] = useState<DifficultyLevel | null>('medium');
    return <LegacyDifficultySelector selected={level} onSelect={setLevel} />;
}

describe('DifficultySelector', () => {
    it.each(['Dễ', 'Trung bình', 'Khó'])('promises no question split when "%s" is chosen', async (label) => {
        const user = userEvent.setup();
        const { container } = render(<Modern />);

        await user.click(screen.getByRole('radio', { name: label }));

        expect(screen.getByRole('radio', { name: label })).toBeChecked();
        expect(container).not.toHaveTextContent(PROMISED_SPLIT);
    });

    it('promises no question split in the old interface either', () => {
        const { container } = render(<Legacy />);

        for (const label of ['Dễ', 'Trung bình', 'Khó']) {
            expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
        }
        expect(container).not.toHaveTextContent(PROMISED_SPLIT);
    });
});
