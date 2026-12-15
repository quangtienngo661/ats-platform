# Đo tải các API đọc nhiều (GĐ5, 14–15/12/2026)

Kết luận: hai API chậm bất thường, đã sửa. Các API còn lại giữ nguyên.

| API | Kết nối | p50 trước | p50 sau | Nguyên nhân và cách sửa |
|---|---|---|---|---|
| `GET /analytics/recruitment` (30 ngày) | 1 / 10 / 50 | 250 / 1.600 / 6.716 ms | 56 / 451 / 2.112 ms | Tạo một `Intl.DateTimeFormat` cho từng đơn. Nay dùng chung một đối tượng. |
| `GET /applications/board/all` (danh sách để đặt lịch) | 1 / 10 | 893 / 9.223 ms, 27.982 KB | 173 / 1.163 ms, 5.007 KB | Web tải mọi đơn rồi mới lọc. Nay gọi với `?status=interview`. |

Số liệu đầy đủ: [`results/`](results). `baseline.json` là trước khi sửa; `after-dashboard.json` và `after-schedulable.json` là sau khi sửa.

## Điều kiện đo

- Dữ liệu: 20 tổ chức, 2.000 tin, 10.000 ứng viên, 40.000 đơn, khoảng 100.000 dòng lịch sử. Tổ chức 1 có 10.000 đơn, tin đông nhất có 500 đơn.
- autocannon, 12 giây mỗi phép đo, 1/10/50 kết nối. Không gọi API nào dùng AI.
- API và database trong Docker, công cụ đo chạy cùng máy (12 luồng CPU). Số liệu chỉ dùng để so trước và sau.

## Chạy lại

Chỉ chạy trên stack test (`ats_test`); script SQL tự dừng nếu sai database. Chạy từ thư mục gốc, trong Git Bash:

```bash
docker compose -f docker-compose.test.yml up -d --build --wait
export LOAD_PASSWORD="Load-$(node -p "require('crypto').randomBytes(9).toString('hex')")A!"
HASH=$(node -p "require('bcrypt').hashSync(process.env.LOAD_PASSWORD, 10)")
docker compose -f docker-compose.test.yml exec -T postgres psql -q -v recruiter_hash="$HASH" -U ats_test -d ats_test < docs/tasks/gd5/load/seed-load.sql
node docs/tasks/gd5/load/run-load.mjs <nhãn> 12
SCHEDULABLE_PATH='/applications/board/all?status=interview' node docs/tasks/gd5/load/run-load.mjs <nhãn> 12 1,10 schedulable
docker compose -f docker-compose.test.yml exec -T postgres psql -q -U ats_test -d ats_test < docs/tasks/gd5/load/clean-load.sql
docker compose -f docker-compose.test.yml stop
```

Nếu cổng 56379 bận, đặt `TEST_REDIS_PORT=26379` trước lệnh đầu.

## Chưa đo

- `?status=interview` với 50 kết nối. Trước khi sửa, mức này chỉ có 2 yêu cầu hoàn tất trong 12 giây.
- API ghi, upload CV, Socket.IO và phòng LiveKit.
- Danh sách đặt lịch chưa phân trang, nên vẫn tăng theo số đơn ở vòng phỏng vấn.
