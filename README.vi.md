# Tử Vi Đẩu Số · Bản tiếng Việt

Nhánh `vi-localization` Việt hóa bộ máy lập lá số Tử Vi theo hệ Nghê Hải Hạ («Thiên Kỷ» 《天纪》) và bổ sung:

- **Giao diện tiếng Việt**, thuật ngữ Hán-Việt (Tử Vi, Thiên Phủ, cung Mệnh, hóa Lộc/Quyền/Khoa/Kỵ…).
- **Nơi sinh Việt Nam** (63 tỉnh/thành) và **múi giờ lịch sử**: miền Nam dùng UTC+8 giai đoạn 1960–1975, UTC+8/UTC+9 thời 1942–1945… được tự động áp dụng khi hiệu chỉnh giờ Mặt Trời thật. Có thể chọn múi giờ thủ công.
- **AI giải đoán lá số, xem hợp số** bằng Claude (`/api/interpret`, `/api/heming`).
- **Xem tướng mặt và chỉ tay từ ảnh** bằng Claude (trang `/tuong`, API `/api/tuong`), có thể đối chiếu với lá số Tử Vi.

## Chạy thử

```bash
npm install
cp .env.example .env.local    # rồi điền ANTHROPIC_API_KEY
npm run dev                   # http://localhost:3000
```

| Biến môi trường | Ý nghĩa |
|---|---|
| `ANTHROPIC_API_KEY` | Bắt buộc cho các tính năng AI. Không có key thì lập lá số vẫn chạy, các API AI trả về 503. |
| `ANTHROPIC_MODEL` | Tùy chọn, mặc định `claude-opus-4-6`. |

## Cấu trúc phần đã thêm

| Đường dẫn | Nội dung |
|---|---|
| `lib/i18n/vi.ts` | Bảng thuật ngữ Hán → Hán-Việt; `term()`, `starName()`, `palaceName()`, `ganzhi()`, `tx()`. Dữ liệu nội bộ vẫn dùng chữ Hán làm khóa, chỉ dịch ở lớp hiển thị. |
| `lib/ziwei/cities-vn.ts` | 63 tỉnh/thành (kinh độ tỉnh lỵ, cờ nam/bắc vĩ tuyến 17) và `vnUtcOffsetMinutes()`. |
| `lib/ai/` | Gọi Claude (luồng SSE), mô tả lá số cho prompt, prompt hệ thống tiếng Việt, giới hạn tần suất theo IP. |
| `app/api/interpret`, `app/api/heming`, `app/api/tuong` | Các API AI. Server **lập lại lá số từ ngày giờ sinh**, không tin dữ liệu lá số do trình duyệt gửi. |
| `app/tuong` | Trang xem tướng: ảnh được thu nhỏ và xóa EXIF ngay trên trình duyệt, gửi thẳng tới Claude, không lưu trên server. |

## Giới hạn hiện tại

- **Kho kiến thức** (cách cục, cổ thư, ghi chép bài giảng) vẫn là Hán văn; AI sẽ giải thích bằng tiếng Việt.
- Engine theo **hệ Trung Hoa** (Thầy Nghê). Lá số Tử Vi kiểu Việt Nam phổ biến có cách an một số sao phụ, Tuần/Triệt hơi khác.
- Xem tướng bằng AI mang tính **tham khảo theo văn hóa truyền thống**; AI được dặn không nhận diện danh tính, không suy đoán dân tộc, tôn giáo, bệnh tật cụ thể…
- Giới hạn tần suất API nằm trong bộ nhớ tiến trình — triển khai nhiều instance cần thay bằng Redis.
