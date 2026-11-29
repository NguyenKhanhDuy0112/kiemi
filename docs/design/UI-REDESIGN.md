# Làm lại UI/UX — bản bàn giao (M17 → M23)

> **Đọc file này trước khi làm bất kỳ task nào của M17–M23.** Viết để một phiên Claude mới (kể cả tài khoản khác) làm tiếp được mà không cần lịch sử chat.
> Yêu cầu: SPEC `U-01, U-12 (sửa), U-19 → U-27, K-06, P-11`. Task: `docs/ROADMAP.md`. Quyết định: ADR 0025.

## 1. Phản hồi của chủ dự án (theo thứ tự thời gian)
1. v0.2.0 khó xài, khó nhìn; không tạo được thư mục lồng; công thức tách rời; ghi test sơ sài; không thấy AI chatbot. Muốn liquid glass.
2. Gọn tab sidebar; mọi thứ cần khi soạn/ghi phải có ngay trong màn đó.
3. Quá nhiều nút; thiết kế chìm.
4. Mockup nền chàm + gradient: "màu xấu, gradient làm gì" → **xanh pastel, nhẹ nhàng**; thiết kế phải đủ tính năng M1–M16.
5. Đồng ý lên roadmap/plan để tài khoản hoặc chat mới làm tiếp.
6. Bản pastel bo tròn + kính: "**quá AI**, muốn giống người làm hơn"; **bắt buộc có logo Kiemi**; **bước test có loading/animation mượt**; **giao diện record đầy đủ tính năng (công thức…)**; **mọi thứ M1–M16 phải có trong bản giao diện mới**.
7. Xem mockup (2026-11-29): giao diện và các tab **còn sơ sài**; theme là **xanh lá pastel** ("xanh pastel" trước đây bị hiểu nhầm là xanh dương); kiểu chữ và bố cục **rối mắt khi test**; màn ghi phải **đủ tính năng test**, vd đang ghi thêm giỏ hàng, sang giỏ hàng phải **tính được tổng mong đợi**.

**Chưa được duyệt:** phong cách mới nhất (sau phản hồi 6) — hỏi chủ dự án ở M17-02.

Nguyên nhân đã xác minh trong code: thư mục lồng có hỗ trợ nhưng chỉ ở menu "…" hiện khi rê chuột, nút trên cùng chỉ tạo ở gốc, cha đang đóng không tự mở, màn Test chưa kéo thả/chuyển thư mục (`features/tests/tests-screen.tsx`); `features/editor|record/` không nhắc tới công thức; màn Test không có nút ghi; AI chỉ là icon không chữ và tắt mặc định.

## 2. Mockup
- Mã nguồn: `docs/design/mockup/*.dc.html` (công cụ Design; **không mở thẳng bằng trình duyệt được**, đọc mã để lấy bố cục/màu/chữ/animation). Xem trực quan: https://claude.ai/artifact/HwzqKBQ3RpPzJHTTxAiHCx (riêng tư theo tài khoản đã tạo). Chưa được kiểm tra hiển thị bằng ảnh chụp.
- **Phong cách mới (chuẩn tham chiếu):** `Main.dc.html`, `Studio.dc.html`.
- **Phong cách cũ** (chỉ tham khảo nội dung, phải vẽ lại ở M17-02): `Run`, `Results`, `Plans`, `Library`, `Settings`. `FeatureMap` là bản gộp tính năng theo nhóm, viết trước khi Studio đổi bố cục.
- Số liệu và tên trong mockup là minh họa.

**Bản đang chờ duyệt (sau phản hồi 7): `StudioCart.dc.html`** (trang "Mới: ghi test (xanh lá)" trên artifact). Chỉ là màn ghi, ca giỏ hàng. Khác §3/§5: xanh lá pastel (nền phụ `#EEF7F0`, viền `#D8E8DD`, nút chính `#BDE3CA`/`#86C29D`, nhấn `#2F7A4F`); chữ 14px, một font, không font mono; 3 cột (trình duyệt minh họa · bước đã ghi · một bảng làm việc theo ngữ cảnh), bỏ thanh 8 nút và 7 tab dưới. Nếu được duyệt → sửa SPEC U-12/U-19 và §3, §5. **K-07 đã chốt (2026-11-29)**: kiểm tra, biến, công thức đầy đủ khi đang ghi; màn ghi phải hiện dự án · sản phẩm · môi trường.

## 3. Phong cách [U-12, U-19, U-25, U-26]
**Giống công cụ desktop do người thiết kế, không giống "giao diện AI".**

Làm: dày thông tin; bảng hàng 34–36px, kẻ mảnh, cột thẳng hàng; bo góc 5–8px; icon nét đồng bộ (Lucide, nét ~1.7); chọn dòng bằng nền nhạt + vạch trái 3px; chữ 13px (tiêu đề 14–15px, không tiêu đề khổng lồ).
Không: gradient (trừ vệt skeleton đang tải); lưới thẻ bo tròn giống nhau; nút viên thuốc to có quầng sáng; ký hiệu ✦ cho AI; emoji hay ký tự thay icon; đoạn chú thích giải thích tính năng rải trên màn; kính/blur trang trí.

> Yêu cầu "liquid glass" ban đầu đã được bỏ khỏi mockup sau phản hồi 4 và 6. Nếu chủ dự án muốn lại: chỉ cân nhắc blur nhẹ cho menu/hộp thoại nổi.

| Token | Sáng | Dùng cho |
|---|---|---|
| nền nội dung | `#FFFFFF` | bảng, vùng chính |
| nền sidebar / thanh phụ | `#EEF5FA` / `#F8FBFD` | |
| viền mảnh / viền control | `#DCE7EF` / `#C9DAE6` | |
| chữ / chữ phụ | `#1D2B36` / `#4E6475` | |
| nút chính / viền | `#B8DAF2` / `#8FC0E2` | chữ `#1D2B36` |
| nhấn (vạch chọn, tiến độ, focus) | `#2E6E99` | |
| mục chọn sidebar / dòng chọn | `#D3E8F7` / `#E6F2FB` | |
| chip phần tử | nền `#F0F8FD`, viền `#CBE0EF`, chữ `#1D4F72` | |
| đạt / lỗi | chữ `#1E6B43` / `#9B2C34` (nền `#DDF3E4` / `#FBE3E4`) | |
| cảnh báo / môi trường | nền `#FFF6D9`, viền `#E4CF8E`, chữ `#5F4500` | |

- Mỗi màn **một nút chính**; lệnh ít dùng vào menu, chuột phải, hoặc dòng đang chọn [U-23].
- **Logo** [U-25]: nguồn `apps/desktop/build/icon.svg` (Cú Kiemi nền chàm `#1F2A5C`) + chữ "Kiemi"; luôn thấy ở sidebar mọi màn, cả Studio (thu gọn chỉ icon). Giữ màu logo, không đổi sang pastel.
- Font Be Vietnam Pro. Chữ code/công thức: dùng **font mono của hệ điều hành** (mockup dùng JetBrains Mono từ Google Fonts; app chạy offline nên không thêm font).
- Giao diện tối (U-11) **chưa thiết kế**: M17-03.
- Tương phản AA (U-13) phải có test; các mã màu trên chưa được đo.

## 4. Chuyển động của bước test [U-27] (xem `Studio.dc.html`)
| Tình huống | Hiệu ứng | Thời lượng |
|---|---|---|
| Bước mới xuất hiện khi ghi | trượt xuống 6px + hiện dần | ~280ms |
| Đang chờ thao tác tiếp | hàng skeleton có vệt sáng chạy | lặp 1,3s |
| Bước đang chạy | vòng quay ở cột số, nền dòng xanh nhạt | lặp 0,7s |
| Bước đạt | dấu tick tự vẽ | ~350ms |
| Tiến độ cả test | thanh mảnh 2px chạy mượt | transition 0,5s |
| Đang ghi | chấm đỏ nhấp nháy | lặp 1,2s |

Lỗi: icon đỏ hiện, không rung mạnh (mockup chưa vẽ). Tôn trọng cài đặt Giảm chuyển động + `prefers-reduced-motion` (`motion.css`, U-17). Test 200 bước không giật (M6-04).

## 5. Điều hướng và màn hình
Sidebar [U-20]: logo · chọn dự án · **Test · Kết quả · Kế hoạch** · bộ test · dưới cùng **Cài đặt**. Trong Studio thu thành rail 68px.

| Màn cũ | Chỗ mới |
|---|---|
| Phần tử, Công thức, Biểu mẫu | Bảng công cụ dưới trong Studio; trang quản lý đầy đủ "Thư viện" mở từ Studio (+ Bước chung, Popup) |
| Môi trường | ô chọn ở thanh trên + Cài đặt → Môi trường |
| Phân quyền | Test → Tạo mới → Test phân quyền; quản lý ma trận ở Cài đặt |
| Tổng quan, Lịch sử | Kết quả (Tổng quan · Lịch sử · So sánh) |
| Đợt test, Case thủ công, Độ phủ | Kế hoạch (3 tab) |

⌘K tới được mọi màn. **Chỉ gỡ mục sidebar cũ sau khi chỗ thay thế dùng được** (M22).

**Test** [U-21]: dạng bảng cây (Tên · Bước · Lần chạy cuối · Kết quả), nhiều cấp, ＋/… trên dòng đang rê/chọn, chuột phải, kéo thả thư mục và test, đổi tên tại chỗ, tự mở cha khi tạo. Nút chính "Ghi test"; "Tạo mới ▾" gồm test trống, thư mục, sản phẩm, bộ test, từ mô tả AI, từ biểu mẫu, phân quyền, nhập file, mẫu/nhân bản dự án, mở thư mục dự án, test mẫu.

**Studio** [K-06, P-11] — một màn cho soạn, ghi và chạy thử:
- Thanh trên: đường dẫn, tên, môi trường, trạng thái ghi, Tạm dừng/Ghi tiếp, "Trợ lý ⌘J", nút chính đổi theo trạng thái (Dừng ghi → Chạy thử → Dừng/Chạy lại).
- Thanh công cụ ghi: Thêm bước (/), Thêm kiểm tra, Lưu giá trị, Chỉ phần tử, Công thức, Bước chung, Lưu đăng nhập, Ghi chèn từ đây.
- Giữa: bảng bước (# trạng thái · icon · câu tiếng Việt · phiên · thời gian) + gợi ý kiểm tra ở đáy bảng.
- Phải: chi tiết bước (phần tử, giá trị + **ƒx Chèn**, khi lỗi, chờ, phiên/tab, bỏ qua nếu, Nâng cao); mở Trợ lý thì thay chỗ.
- Dưới: **bảng công cụ** có tab Công thức (danh sách, biểu thức, **chạy thử từng bước tính** bằng dữ liệu vừa ghi, nơi dùng, tra hàm, tạo mới) · Biến và bí mật · Dữ liệu · Phần tử · Biểu mẫu · Thêm bước · Nhật ký ghi. Cần thu gọn/kéo đổi chiều cao được.
- Mockup chưa vẽ: Dữ liệu dạng lưới thật, trình sửa công thức gõ được, lịch sử phiên bản + nhãn + chất lượng test, popup, trạng thái lỗi. Phải có trong thiết kế chi tiết (M17-02/03).
- M20-01 khảo sát bộ ghi: tạm dừng, sửa/xóa/đổi thứ tự khi đang ghi.

Các màn Chạy và sửa lỗi, Kết quả, Thư viện, Kế hoạch, Cài đặt (Môi trường, Dự án và nhóm, Tích hợp, Trợ lý AI, Chung, Ứng dụng): nội dung theo mockup cũ, vẽ lại theo mục 3.

## 6. Nghiệm thu: mọi thứ M1–M16 [U-24] — bắt buộc
1. M17-01 lập `docs/design/PARITY.md`: **mỗi ID SPEC đã làm** một dòng: ID · tính năng · chỗ hiện tại · chỗ mới · mockup (`có`/`chưa`) · code (`chưa`/`xong`/`nền`). Nguồn: ROADMAP M1–M16, `node scripts/spec-lookup.mjs`, `docs/CODEMAP.md`.
2. Chuẩn là **chức năng app hiện tại**, không phải mockup.
3. Không xóa màn/khối cũ khi dòng PARITY của nó chưa `xong`. Dùng lại logic, router, store, component; đây là làm lại giao diện.
4. M23 chỉ đóng khi không còn dòng `chưa`.
5. Mỗi màn có mockup chi tiết (hộp thoại, rỗng, lỗi, tối) và chủ dự án duyệt trước khi code.

## 7. Câu hỏi chưa chốt
1. Phong cách mới nhất (bớt "AI") đã đạt chưa? Màu "xanh pastel" đang hiểu là xanh dương.
2. Tự lưu (bỏ nút Lưu) **chưa được đồng ý**. Nếu làm: chỉ tạo phiên bản (T-05, tối đa 30) khi rời test hoặc bấm Chạy. Chưa đồng ý thì giữ nút Lưu. (Mockup hiện không vẽ nút Lưu.)

## 8. Cách làm tiếp
- Gõ `Làm tiếp.` → đọc `docs/PROGRESS.md` "Tiếp theo" → làm milestone hiện tại theo CLAUDE.md §2. Task có 🔒 phải dừng chờ chủ dự án duyệt.
- Làm UI: tải skill `branding`; trong M17–M23 **file này thắng skill** nếu khác (skill cập nhật ở M18-04).
- Test phụ thuộc bố cục (`data-testid`, chữ nút) sẽ vỡ: sửa cùng task.
- Test chập chờn đã gặp: `cross-check.e2e` "logs in again…" (sửa ở `6e2bbac`), mẫu L-03 #8 khi máy tải nặng.
