# ADR 0025 — Làm lại UI/UX: công cụ desktop pastel, Studio test

Ngày: 2026-11-29 · Trạng thái: chấp nhận (phong cách chi tiết chờ duyệt ở M17-02)

## Bối cảnh
v0.2.0 khó dùng: nhiều mục ngang hàng, nhiều nút, công thức/phần tử/biểu mẫu tách khỏi lúc soạn và ghi, trợ lý AI khó tìm. Qua ba vòng mockup, chủ dự án bỏ nền đậm + gradient, rồi bỏ kiểu thẻ bo tròn + kính vì "quá AI".

## Quyết định
1. **Phong cách công cụ desktop**: phẳng, dày thông tin, kẻ mảnh, bo góc nhỏ, xanh pastel chỉ để nhấn; không gradient, không kính trang trí (bỏ yêu cầu liquid glass ban đầu). Có logo Kiemi ở mọi màn.
2. Đổi bằng design token (`styles.css`); giữ shadcn + Tailwind + Lucide, **không thêm thư viện hay font** (mono dùng font hệ điều hành); chuyển động bằng CSS trong `motion.css`.
3. **Điều hướng 3 mục + Cài đặt**; Studio test gom soạn, ghi, chạy thử, dữ liệu, biến, phần tử, biểu mẫu, công thức, trợ lý.
4. **Làm lại lớp trình bày, giữ logic**: không đổi Step DSL. DB chỉ đổi nếu sắp xếp test bằng kéo thả cần cột thứ tự (xác định ở M22).
5. **Thay từng phần**: màn cũ chỉ bị gỡ khi `docs/design/PARITY.md` cho thấy mọi tính năng của nó đã có chỗ mới. Studio làm trước khi gọn sidebar.

## Hệ quả
Sửa U-01, U-12; thêm U-19 → U-27, K-06, P-11. Bàn giao chi tiết: `docs/design/UI-REDESIGN.md`.

## Bổ sung 2026-11-29 (đã duyệt phong cách)
Màu chủ đạo là **xanh lá** pastel; chữ 14px, một font (bỏ font mono ở quyết định 2); Studio dùng **một bảng làm việc theo ngữ cảnh** thay thanh công cụ + dãy tab dưới (quyết định 3). Thêm K-07.

## Bổ sung 2026-11-29 (đổi màu khi đóng M17)
Theme đổi sang **chàm nhạt theo màu logo** (thay "xanh lá" ở mục trên); xanh lá chỉ còn nghĩa "đạt". Lý do: chủ dự án muốn theme giống logo, chọn sau khi so 3 bộ màu. Bố cục, chữ, quy tắc không gradient giữ nguyên. Token: `docs/design/UI-REDESIGN.md` §3.
