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

**Đã duyệt (2026-11-29):** phong cách và bố cục của `StudioCart` — chuẩn cho mọi màn. `Main`, `Studio` (xanh dương) chỉ còn dùng để tham khảo nội dung.

Nguyên nhân đã xác minh trong code: thư mục lồng có hỗ trợ nhưng chỉ ở menu "…" hiện khi rê chuột, nút trên cùng chỉ tạo ở gốc, cha đang đóng không tự mở, màn Test chưa kéo thả/chuyển thư mục (`features/tests/tests-screen.tsx`); `features/editor|record/` không nhắc tới công thức; màn Test không có nút ghi; AI chỉ là icon không chữ và tắt mặc định.

## 2. Mockup
- Mã nguồn: `docs/design/mockup/*.dc.html` (công cụ Design; **không mở thẳng bằng trình duyệt được**, đọc mã để lấy bố cục/màu/chữ/animation). Xem trực quan: https://claude.ai/artifact/HwzqKBQ3RpPzJHTTxAiHCx (riêng tư theo tài khoản đã tạo). Chưa được kiểm tra hiển thị bằng ảnh chụp.
- **Phong cách chuẩn:** `StudioCart.dc.html`. `Main`, `Studio` (xanh dương, phải vẽ lại): tham khảo nội dung; `Studio` còn là mẫu chuyển động (§4).
- **Phong cách cũ** (chỉ tham khảo nội dung, phải vẽ lại ở M17-02): `Run`, `Results`, `Plans`, `Library`, `Settings`. `FeatureMap` là bản gộp tính năng theo nhóm, viết trước khi Studio đổi bố cục.
- Số liệu và tên trong mockup là minh họa.

**Bản chuẩn tham chiếu (sau phản hồi 7): `StudioCart.dc.html`** (trang "Mới: ghi test (xanh lá)" trên artifact). Chỉ là màn ghi, ca giỏ hàng. Đã đưa vào §3/§5: xanh lá pastel (nền phụ `#EEF7F0`, viền `#D8E8DD`, nút chính `#BDE3CA`/`#86C29D`, nhấn `#2F7A4F`); chữ 14px, một font, không font mono; 3 cột (trình duyệt minh họa · bước đã ghi · một bảng làm việc theo ngữ cảnh), bỏ thanh 8 nút và 7 tab dưới. **Đã duyệt 2026-11-29** (màu, chữ, bố cục). **K-07 đã chốt (2026-11-29)**: kiểm tra, biến, công thức đầy đủ khi đang ghi; màn ghi phải hiện dự án · sản phẩm · môi trường.

## 3. Phong cách [U-12, U-19, U-25, U-26]
**Giống công cụ desktop do người thiết kế, không giống "giao diện AI".**

Làm: dày thông tin; bảng hàng ≥ 36px, kẻ mảnh, cột thẳng hàng; bo góc 5–8px; icon nét đồng bộ (Lucide, nét ~1.7); chọn dòng bằng nền nhạt + vạch trái 3px; chữ 14px (phụ 13px, tiêu đề 15–16px, không tiêu đề khổng lồ); mỗi vùng một việc, mỗi lúc một bảng làm việc.
Không: gradient (trừ vệt skeleton đang tải); lưới thẻ bo tròn giống nhau; nút viên thuốc to có quầng sáng; ký hiệu ✦ cho AI; emoji hay ký tự thay icon; đoạn chú thích giải thích tính năng rải trên màn; kính/blur trang trí.

> Yêu cầu "liquid glass" ban đầu đã được bỏ khỏi mockup sau phản hồi 4 và 6. Nếu chủ dự án muốn lại: chỉ cân nhắc blur nhẹ cho menu/hộp thoại nổi.

| Token | Sáng | Dùng cho |
|---|---|---|
| nền nội dung | `#FFFFFF` | bảng, vùng chính |
| nền sidebar / bảng làm việc | `#EEF7F0` / `#F7FBF8` | |
| viền mảnh / viền control | `#D8E8DD` / `#C3DACB` | |
| chữ / chữ phụ | `#1C2B22` / `#4D6356` | |
| nút chính / viền | `#BDE3CA` / `#86C29D` | chữ `#1C2B22` |
| nhấn (focus, tiến độ, viền chỉ phần tử) | `#2F7A4F` | liên kết `#256B43` |
| mục chọn / phân đoạn đang bật | `#D2ECD9` | dòng bước kiểm tra `#EEF7F0` |
| đạt / lỗi | chữ `#1E6B43` / `#9B2C34` (nền `#DDF3E4` / `#FBE3E4`) | luôn kèm tick/chữ (U-07) |
| cảnh báo / môi trường UAT | nền `#FFF6D9`, viền `#E4CF8E`, chữ `#5F4500` | Staging xanh dương nhạt, Production đỏ |

- Mỗi màn **một nút chính**; lệnh ít dùng vào menu, chuột phải, hoặc dòng đang chọn [U-23].
- **Logo** [U-25]: nguồn `apps/desktop/build/icon.svg` (Cú Kiemi nền chàm `#1F2A5C`) + chữ "Kiemi"; luôn thấy ở sidebar mọi màn, cả Studio (thu gọn chỉ icon). Giữ màu logo, không đổi sang pastel.
- **Một font** Be Vietnam Pro cho mọi chỗ, kể cả công thức và địa chỉ (không mono).
- Giao diện tối (U-11): bảng dưới (M17-03, chờ duyệt). Trang web đang test, thanh nổi của bộ ghi và báo cáo xuất ra **luôn sáng**. Logo, linh vật, màn khởi động giữ màu riêng (khởi động nền chàm **đặc**, không gradient).
- Tương phản AA và chữ ≥ 13px (U-13): `check-mockups` đo chữ ở cả sáng và tối trên mockup (không đo viền, focus, bàn phím). Rail Studio rộng 68px. App thật vẫn cần test token riêng (M18-01).

<details><summary>Token giao diện tối</summary>

| Token (màu sáng) | Tối |
|---|---|
| `#FFFFFF` | `#141A17` |
| `#F7FBF8` | `#18201C` |
| `#EEF7F0` | `#1B2420` |
| `#E6F4EA` | `#1F2E25` |
| `#E8F1EB` | `#27342D` |
| `#EDF0EE` | `#27342D` |
| `#D8E8DD` | `#2E3C34` |
| `#C3DACB` | `#3F5247` |
| `#CBD3CF` | `#3F5247` |
| `#1C2B22` | `#E7EFE9` |
| `#4D6356` | `#A9BDB0` |
| `#5E7366` | `#9DB2A5` |
| `#55625B` | `#A9BDB0` |
| `#256B43` | `#8FD6A9` |
| `#2F7A4F` | `#5FC088` |
| `#BDE3CA` | `#28593D` |
| `#86C29D` | `#4E9A6E` |
| `#D2ECD9` | `#2A4435` |
| `#9CC7AC` | `#4E7A5F` |
| `#7FBF97` | `#4E9A6E` |
| `#DDF3E4` | `#1C3627` |
| `#1E6B43` | `#8BDCA9` |
| `#9FD3B0` | `#3D7A56` |
| `#FBE3E4` | `#3B2024` |
| `#9B2C34` | `#F2A7AD` |
| `#E7AEB3` | `#7E454B` |
| `#C2414B` | `#E0636D` |
| `#FFF6D9` | `#372E14` |
| `#E4CF8E` | `#6E5C23` |
| `#5F4500` | `#F0D488` |
| `#F2F4F3` | `#101512` |
| `#FAFBFA` | `#18201C` |
| `#E3E8E5` | `#2E3C34` |
| `#EAF0FB` | `#202B44` |
| `#B9C9EA` | `#41558A` |
| `#25407A` | `#B8CBF7` |

</details>

### Không vỡ bố cục (yêu cầu chủ dự án 2026-11-29)
App cho thu cửa sổ đến **960×600** (`main/window-options.ts`). Mọi màn phải dùng được ở 1440×900, 1280×800 và 960×600:
- Dưới 1440: ẩn cột trình duyệt minh họa. Bảng làm việc 470 → 430 → 360px. Dưới 1200: lệnh phụ ở thanh trên gom vào "⋯", nút môi trường chỉ còn tên.
- Tên và đường dẫn dài cắt bằng "…"; nhóm nút xuống hàng; bảng rộng cuộn ngang **trong khung của nó**.
- **Nút chính của bảng làm việc dính ở đáy** (luôn thấy).
- Mỗi mockup (trừ `StudioCart`) có nút chọn cỡ cửa sổ và (trừ thanh nổi, báo cáo) nút Sáng/Tối. Sửa mockup xong chạy `node scripts/check-mockups.mjs` (0 lỗi mới được commit). Khi code (M18+) phải kiểm tra app thật ở 960×600.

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

**Studio** [K-06, K-07, P-11] — một màn cho soạn, ghi và chạy thử. Bố cục đã duyệt:
- **Thanh trên:** dự án / sản phẩm / thư mục, tên test, nút **Môi trường** (đổi môi trường; Production có dải cảnh báo đỏ), trạng thái ghi, Tạm dừng/Ghi tiếp, "Trợ lý ⌘J", một nút chính đổi theo trạng thái.
- **Danh sách bước:** câu tiếng Việt, dòng phụ (đã lưu giá trị gì, thử ngay đạt/lỗi), phiên và thời gian. Đáy danh sách: **Thêm kiểm tra** (chính khi đang ghi), Thêm bước ( / ), Giá trị đã lưu.
- **Một bảng làm việc bên phải**, đổi theo việc đang làm: chi tiết bước · thêm kiểm tra · giá trị đã lưu · công thức · biến và bí mật · dữ liệu · phần tử · biểu mẫu · thêm bước · nhật ký ghi · trợ lý. **Không** có thanh 8 nút hay dãy tab cố định. Mở nội dung bằng ngữ cảnh (chọn bước, chỉ phần tử, ƒx ở ô giá trị), nút đáy danh sách, menu "Công cụ" của bảng, ⌘K.
- **Trình duyệt đang ghi là cửa sổ riêng** đặt cạnh app; cột trình duyệt trong mockup chỉ để minh họa. App không nhúng trình duyệt.
- **Thêm kiểm tra** [K-07]: chỉ phần tử (hoặc chọn loại không cần phần tử) → loại phù hợp → kỳ vọng từ: tính toán · nhập tay · biến · cột dữ liệu · công thức → sai lệch, cứng/mềm → thử ngay → thêm. "Tính toán" là các dòng phép tính không cần gõ cú pháp, có "Xem dạng công thức", lưu thành công thức dùng chung.
- **Kỳ vọng độc lập:** tính từ giá trị lưu lúc thao tác và quy tắc tester nhập; app không tự điền quy tắc theo số trên trang đang kiểm tra.
- **Mockup luồng ghi (M17-02b, duyệt 2026-11-29):** `RecordChecks` (mọi loại kiểm tra, form theo tham số thật, thử ngay), `RecordValues` (lưu giá trị/bảng, ƒx, tạo công thức, nơi dùng, biến/bí mật, thành dữ liệu), `RecordStates` (tạm dừng, ghi chèn, mật khẩu, popup, hộp thoại/tab, gợi ý, lỗi, mất trình duyệt, dừng ghi), `RecorderBar` (thanh nổi). Dải tối trên cùng chỉ để chọn tình huống, không thuộc app. Form trong `RecordChecks` là rút gọn: app thật tự sinh đủ tham số từ registry.
- Mockup luồng ghi có 2 điều **chưa có trong SPEC**, phải chốt riêng trước khi code: hỏi "luôn tự đóng popup" ngay lúc ghi (nối W-09 vào bộ ghi); khi thử ngay lỗi, cho chọn "web sai / kỳ vọng sai / trang chưa xong".
- **Mockup Studio còn lại (M17-02c, duyệt 2026-11-29):** `StudioEdit` (chi tiết bước + Nâng cao, Thêm bước đủ 84 thao tác, khối lặp, dọn dẹp, bước chung, rỗng, sửa trùng), `StudioData` (lưới, cây, tổ hợp, theo môi trường, biến hiệu lực, phiên/tab/đăng nhập, giới hạn môi trường, phần tử), `StudioAssist` (biểu mẫu, đọc từ trang, sinh test, trợ lý, dữ liệu sẽ gửi, nhật ký ghi), `StudioQuality` (menu Công cụ, lịch sử, tag/nhãn, chất lượng, xuất), `StudioRun` (tùy chọn, thiếu bí mật, Production, tải trình duyệt, đang chạy, tạm dừng, các kiểu lỗi và sửa, phạm vi sửa, chạy xong).
- Khi soạn, Studio không có cột trình duyệt; Dữ liệu nới bảng làm việc rộng 720px. Bảng làm việc có nút chính thì nút "Chạy thử" ở thanh trên thành nút thường.
- "Nhật ký ghi" là phần **mới** (K-06 đã liệt kê; app hiện chưa có).
- M20-01 khảo sát bộ ghi (làm sớm, đầu M18).

**Mockup M17-02d (duyệt 2026-11-29):** `AppTest`, `AppRun`, `AppResults`, `AppPlans`, `AppLibrary`, `AppSettings` (Môi trường, Dự án và nhóm, Tích hợp, Trợ lý AI, Chung, Ứng dụng). Mẫu chung: sidebar (dưới 1200px thành rail 76px) · thanh trên (tab, một nút chính) · bảng hàng 38px (hẹp thì ẩn cột phụ) · một bảng chi tiết bên phải 420 → 380 → 330px · hộp thoại tối đa `100% − 48px`, cuộn bên trong. Mockup cũ `Main`, `Studio`, `Run`, `Results`, `Plans`, `Library`, `Settings` không còn là chuẩn.

## 6. Nghiệm thu: mọi thứ M1–M16 [U-24] — bắt buộc
1. M17-01 lập `docs/design/PARITY.md`: **mỗi ID SPEC đã làm** một dòng: ID · tính năng · chỗ hiện tại · chỗ mới · mockup (`có`/`chưa`) · code (`chưa`/`xong`/`nền`). Nguồn: ROADMAP M1–M16, `node scripts/spec-lookup.mjs`, `docs/CODEMAP.md`.
2. Chuẩn là **chức năng app hiện tại**, không phải mockup.
3. Không xóa màn/khối cũ khi dòng PARITY của nó chưa `xong`. Dùng lại logic, router, store, component; đây là làm lại giao diện.
4. M23 chỉ đóng khi không còn dòng `chưa`.
5. Mỗi màn có mockup chi tiết (hộp thoại, rỗng, lỗi, tối) và chủ dự án duyệt trước khi code.

## 7. Câu hỏi chưa chốt
1. Tự lưu (bỏ nút Lưu) **chưa được trả lời** → mặc định **giữ nút Lưu**; hỏi lại trước M19-01. Nếu làm: chỉ tạo phiên bản (T-05, tối đa 30) khi rời test hoặc bấm Chạy.

## 8. Cách làm tiếp
- Gõ `Làm tiếp.` → đọc `docs/PROGRESS.md` "Tiếp theo" → làm milestone hiện tại theo CLAUDE.md §2. Task có 🔒 phải dừng chờ chủ dự án duyệt.
- Làm UI: tải skill `branding`; trong M17–M23 **file này thắng skill** nếu khác (skill cập nhật ở M18-04).
- Test phụ thuộc bố cục (`data-testid`, chữ nút) sẽ vỡ: sửa cùng task.
- Test chập chờn đã gặp: `cross-check.e2e` "logs in again…" (sửa ở `6e2bbac`), mẫu L-03 #8 khi máy tải nặng.
