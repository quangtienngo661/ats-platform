/**
 * What the minimum score threshold does. Mirrors the API's `determineRecommendation`: at or above the
 * threshold the AI recommends an interview, below it a rejection. There is no "hire" level since 16/07/2026.
 */
export function thresholdRuleHint(threshold: number): string {
    return `Từ ${threshold} điểm: AI gợi ý mời phỏng vấn · Dưới ${threshold} điểm: AI gợi ý loại`;
}
