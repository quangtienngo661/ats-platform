# Đo độ nhất quán điểm sàng lọc CV

- Ngày chạy: 2026-12-13
- Model: gpt-6.1-sol
- τ (SKILL_MATCH_THRESHOLD): 0.85
- k (ANCHOR_COUNT): 3
- Số cặp CV–job: 4; số lần chạy mỗi cặp mỗi chế độ: 5

| Chế độ | Trường | Độ lệch chuẩn TB | Độ lệch chuẩn lớn nhất |
|---|---|---|---|
| none | skills | 2.68 | 5.50 |
| none | experience | 2.07 | 4.02 |
| none | education | 1.80 | 2.24 |
| none | overall | 1.30 | 2.09 |
| skills | skills | 2.13 | 3.32 |
| skills | experience | 2.20 | 4.66 |
| skills | education | 1.39 | 2.76 |
| skills | overall | 1.27 | 2.08 |
| skills_anchors | skills | 2.22 | 4.45 |
| skills_anchors | experience | 1.53 | 2.76 |
| skills_anchors | education | 0.98 | 1.96 |
| skills_anchors | overall | 1.47 | 2.66 |

> skills_anchors không giảm độ lệch so với skills (1.47 so với 1.27, điểm tổng, độ lệch chuẩn TB). Số liệu giữ nguyên, không chỉnh.
