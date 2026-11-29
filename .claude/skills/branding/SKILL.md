# Skill: Branding & UI

**Tải skill này khi:** làm UI mới, thiết kế icon/linh vật, viết copy marketing, chọn màu/bo góc, thêm màn hình shadcn.

---

> Phong cách v1.3 (chuẩn đầy đủ: `docs/design/UI-REDESIGN.md` §3–§5, mockup `docs/design/mockup/`). Đang làm lại từng màn (M19–M23): đọc file đó trước.

## Thương hiệu
- Tên: **Kiemi** (từ "kiểm"). Package scope: `@kiemi/*`. File test: `.kiemi.json`. App ID: `app.kiemi.desktop`.
- Slogan (tiếng Anh, dùng mọi ngôn ngữ): *"Let Kiemi do the checking."*
- Màu logo/linh vật: chàm `#1F2A5C`, `#5B6CD6`, tick `#3DDC84`. Logo, linh vật, khởi động giữ màu riêng ở cả sáng và tối.
- Logo trong app: `components/kiemi-logo.tsx` (luôn thấy ở sidebar, thu gọn chỉ icon — U-25).
- Linh vật: **Cú Kiemi** — cú tròn màu chàm, mắt to, bụng/mỏ là **dấu tick xanh lá** (SPEC U-16). Code: `components/mascot/`.
- Icon app: ô vuông bo góc nền chàm có Cú Kiemi. Phải nhận diện ở 16px. Nguồn: `apps/desktop/build/icon.svg`.

## Làm UI nhanh — dùng đồ có sẵn
- **Component**: `pnpm dlx shadcn@latest add <tên>` trong `apps/desktop` (button, input, dialog, dropdown-menu, command, table, tabs, sonner, tooltip, sheet…).
- **Bố cục màn hình**: dùng **shadcn Blocks** (vd `sidebar-07` cho layout 3 vùng U-01) rồi chỉnh token màu trong `styles.css`.
- **Bảng**: TanStack Table theo mẫu "Data Table" của shadcn. Icon: Lucide. Toast: sonner. Command palette: `command` (cmdk).
- Chỉ tự viết component khi shadcn không có; không thêm UI kit khác (MUI, Ant…).
- Demo-site (`apps/demo-site`) là web mục tiêu để test, không cần đẹp — HTML/CSS thuần.

## Phong cách: công cụ desktop do người thiết kế (U-12, U-19, U-26)
**Làm:** dày thông tin; bảng hàng ≥ 36px, kẻ mảnh; bo góc 5–8px (`rounded-sm/md/lg` = 5/6/8px); icon Lucide; dòng đang chọn = nền nhạt + vạch trái 3px `brand`; chữ 14px (phụ 13px, tiêu đề `text-base`/`text-lg` 15–16px); một font Be Vietnam Pro (kể cả công thức, địa chỉ).
**Không:** gradient (trừ skeleton), lưới thẻ bo tròn lặp lại, nút viên thuốc phát sáng, ✦/emoji, đoạn chú thích giải thích rải trên màn, kính/blur trang trí.

### Token (`renderer/src/styles.css`, test `a11y-tokens.test.ts`)
| Class | Dùng cho |
|---|---|
| `bg-primary` + `border-primary-border` | **chỉ** nền nút chính (không bao giờ làm màu chữ/viền khác) |
| `text-brand`, `border-brand`, `ring-brand`, `bg-brand` | nhấn: liên kết, focus, tiến độ, ô đã chọn |
| `bg-accent` / `bg-info-soft` | mục đang chọn / thông báo, dòng đang chạy |
| `bg-panel` / `bg-sidebar` | bảng làm việc / sidebar |
| `text-pass-text`, `text-fail-text`, `text-warning-text` + `bg-*-soft` | trạng thái (luôn kèm icon/chữ; xanh lá chỉ = "đạt") |
| `text-destructive`, `bg-destructive text-destructive-foreground` | xóa, lỗi nghiêm trọng (không dùng `text-white`) |
Không viết mã màu trong component. Thêm token màu → thêm cả `.dark` và cặp tương phản vào test.

### Quy tắc bố cục
- **Một nút chính mỗi màn** (`<Button>` mặc định); còn lại `outline`/`ghost`, lệnh ít dùng vào menu, chuột phải, dòng đang chọn (U-23). Màn rỗng có nút chính thì nút ở thanh công cụ thành `outline`.
- Dùng được ở 1440×900, 1280×800, **960×600**: tên dài cắt "…", nhóm nút xuống hàng, bảng rộng cuộn trong khung; sidebar tự thu dưới 1200px; nút chính của bảng làm việc dính đáy.
- Chuyển động bước (U-27): `StatusIcon`, `PendingStep`, `ProgressLine`, class `step-enter`, `rec-dot`. Chỉ phần tử đang mới/chạy/chờ mới chuyển động.

## UI cho người không biết code
- Không hardcode chuỗi — dùng i18n (thêm key vào `packages/shared/src/i18n/locales/vi-ui.ts` trước, rồi `en-ui.ts`).
- Không hiện thuật ngữ kỹ thuật (selector, CSS, Playwright) trừ chế độ "Nâng cao".
- Lỗi phải nói bằng tiếng Việt dễ hiểu: *"Bước 5: Không tìm thấy nút 'Lưu' sau 10 giây"*.
- Chuyển động: `motion.css` phủ mọi animation. Mọi animation phải respect `prefers-reduced-motion` + setting `reduceMotion` DB.

## Màn hình tuân thủ
Mọi màn hình phải tuân thủ mục **U** trong `docs/SPEC.md` (U-01 → U-27). Trước khi làm màn hình mới, tra: `node scripts/spec-lookup.mjs U-01 U-06 U-16`.
