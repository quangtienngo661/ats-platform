# Đo độ nhất quán điểm sàng lọc CV

- Ngày chạy: 2026-12-13 (p2, p4, p7, p9) và 2026-12-17 (6 cặp còn lại)
- Model: gpt-6.1-sol
- τ (SKILL_MATCH_THRESHOLD): 0.85
- k (ANCHOR_COUNT): 3
- Số cặp CV–job: 10; số lần chạy mỗi cặp mỗi chế độ: 5

| Chế độ | Trường | Độ lệch chuẩn TB | Độ lệch chuẩn lớn nhất |
|---|---|---|---|
| none | skills | 2.88 | 7.68 |
| none | experience | 3.04 | 12.65 |
| none | education | 1.67 | 4.00 |
| none | overall | 1.89 | 4.06 |
| skills | skills | 1.41 | 3.32 |
| skills | experience | 2.90 | 12.08 |
| skills | education | 1.23 | 2.76 |
| skills | overall | 1.31 | 3.67 |
| skills_anchors | skills | 2.32 | 7.48 |
| skills_anchors | experience | 1.61 | 2.76 |
| skills_anchors | education | 1.07 | 2.00 |
| skills_anchors | overall | 1.51 | 3.80 |

> skills_anchors không giảm độ lệch so với skills (1.51 so với 1.31, điểm tổng, độ lệch chuẩn TB). Số liệu giữ nguyên, không chỉnh.
