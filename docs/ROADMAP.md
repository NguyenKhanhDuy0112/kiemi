# ROADMAP — Kiemi v1

Mỗi task: làm trong 1 phiên, tham chiếu ID trong `SPEC.md`. Tick `[x]` khi xong (theo Definition of Done trong `CLAUDE.md`).

## M0 — Nền móng
- [x] **M0-01** Khởi tạo monorepo: pnpm workspaces, Turborepo, TypeScript strict, Biome, Vitest; script `lint`, `typecheck`, `test`, `dev`
- [x] **M0-02** Tạo `apps/desktop` bằng electron-vite (React 19 + Tailwind + shadcn/ui); bật contextIsolation/sandbox; cửa sổ "Hello Kiemi" chạy được
- [x] **M0-03** Nối electron-trpc giữa renderer ↔ main, 1 procedure mẫu có Zod
- [x] **M0-04** i18next (vi/en), cấu trúc file dịch, hook `useT`
- [x] **M0-05** Tạo `apps/demo-site` (Vite): trang login 2 vai trò, form có validate, bảng phân trang, iframe, popup/confirm, trang giả WebForms ID động, dữ liệu đồng bộ trễ (A tạo → B thấy sau 5s)
- [x] **M0-06** GitHub Actions: lint + typecheck + test trên Windows & macOS

## M1 — Schema & Engine lõi
- [x] **M1-01** `packages/schema`: Locator, Step, TestCase, Env, Dataset, RunResult (Zod) + `schemaVersion: 1` + framework migration + xuất JSON Schema [N-08, C-01, C-02]
- [x] **M1-02** `packages/engine`: `defineAction` registry, runner chạy tuần tự, stream event (stepStart/stepEnd/log), timeout từng step [D-07]
- [x] **M1-03** Locator resolver nhiều lớp + ngữ cảnh + thứ N + ID động [C-01, C-03, C-04, C-05]
- [x] **M1-04** Trình duyệt: phát hiện Edge/Chrome, fallback tải Chromium; headed/headless; viewport/mobile [N-03, G-01, G-03, G-05]
- [x] **M1-04b** Proxy theo môi trường (HTTP/SOCKS5, DNS qua proxy) [G-06]
- [x] **M1-05** Nhiều phiên (browser context theo `session`) [F-01, A-16]
- [x] **M1-06** Biến: `{{…}}`, phạm vi, generator, ngày, biểu thức [E-01, E-02, E-05, E-06, E-07]
- [x] **M1-07** Actions điều hướng & nhập liệu [A-01 → A-12]
- [x] **M1-08** Actions tab, dialog, iframe, cookie, chờ [A-13 → A-18]
- [x] **M1-09** Assertions [B-01 → B-11]
- [x] **M1-10** Lưu giá trị vào biến [E-04]
- [x] **M1-11** Luồng: step dùng chung, waitUntil, if/else, lặp, cleanup, tắt step [D-01 → D-06]
- [x] **M1-12** API call + bắt lỗi console/network [F-03, F-04]
- [x] **M1-13** Artifacts: ảnh chụp (khoanh đỏ), video, trace; che secret [I-01 → I-03, E-08]
- [x] **M1-14** Thông báo lỗi tiếng Việt + gợi ý sửa [I-04, N-06]
- [x] **M1-15** E2E: test mẫu "A tạo → B kiểm tra" chạy pass trên demo-site

## M2 — Lưu trữ
- [x] **M2-01** SQLite + Drizzle: schema theo Phụ lục 2, migration, seed workspace mặc định
- [x] **M2-02** Repository + tRPC CRUD: Project, Folder, TestCase, Suite, SharedStep, Element
- [x] **M2-03** Environment, Variable, Secret (safeStorage) [S-06, E-08, N-07]
- [x] **M2-04** Dataset: import Excel/CSV, bảng nhập tay [E-03]
- [x] **M2-05** Xuất / Nhập project, test (`.kiemi.json` / `.zip`) [J-03]

## M3 — UI soạn test
- [x] **M3-01** Layout app, điều hướng, trang chủ danh sách [S-01]
- [x] **M3-02** Bảng step: thêm/sửa/xóa/kéo thả/tắt/nhân bản, undo/redo [S-02, J-04, J-06]
- [x] **M3-03** Panel thuộc tính step tự sinh form từ `params` + `ui` của action
- [x] **M3-04** Ô nhập có gợi ý biến `{{` [E-01]
- [x] **M3-05** Kho phần tử + tìm nơi dùng [J-01, J-02]
- [x] **M3-06** Tab Dữ liệu, Biến, Phiên trong màn soạn test [E-03, F-01]
- [x] **M3-07** Màn Môi trường & Cài đặt [S-06, S-07]
- [x] **M3-08** SSH tunnel tích hợp (thư viện `ssh2` ở main process, SOCKS cục bộ, jump host, Kiểm tra kết nối, credential lưu Secret) + hướng dẫn VPN → SSH [G-07, G-08]

## M4 — Chạy & Kết quả
- [x] **M4-01** Engine chạy trong utility process, nối event về UI [N-05]
- [x] **M4-02** Màn Chạy test: tiến độ realtime, Dừng/Tạm dừng/Bước tiếp, breakpoint, chạy từ bước X, slow-mo [S-03, H-03, H-04]
- [x] **M4-03** Chạy suite / tag, chọn môi trường [H-01, H-02]
- [x] **M4-04** Màn Kết quả: step, ảnh, video, trace viewer [S-04]
- [x] **M4-05** Lịch sử chạy [S-05]
- [x] **M4-06** Xuất báo cáo HTML tự chứa [I-05]

## M5 — Recorder & Pick
- [x] **M5-01** `packages/recorder`: bắt thao tác → step, gộp thao tác thừa [K-01, K-02]
- [x] **M5-02** Sinh locator nhiều lớp + fingerprint khi ghi [C-01, C-02]
- [x] **M5-03** Thanh công cụ nổi: Thêm kiểm tra, Lưu giá trị, Dừng [K-03]
- [x] **M5-04** Pick + Highlight phần tử [C-06]
- [x] **M5-05** Ghi chèn từ step X; nhận ô password → Secret [K-04, K-05]
- [x] **M5-06** Lưu & dùng lại phiên đăng nhập [F-02]
- [x] **M5-07** Gợi ý kiểm tra tự động khi ghi (theo dõi thay đổi DOM/URL sau thao tác) [M-01]
- [x] **M5-08** "Biến thành dữ liệu" sau khi ghi [M-02]
- [x] **M5-09** Sinh biến thể negative/biên từ form đã ghi [M-03]

## M6 — Hoàn thiện sản phẩm
- [x] **M6-01** Onboarding lần đầu + test mẫu [S-08, L-01, L-02, N-01]
- [x] **M6-02** Chế độ Nâng cao (sửa selector) [C-07]
- [x] **M6-03** Rà soát toàn bộ i18n, thông báo lỗi, accessibility cơ bản
- [x] **M6-04** Hiệu năng: mở app ≤ 3s, test 200 step không giật UI [N-05]

## M7 — Đóng gói & Phát hành
- [x] **M7-01** electron-builder: `.exe` (NSIS) + `.dmg` + **Windows portable `.exe`** [N-10]
- [x] **M7-02** Ký code Windows + notarize macOS — *chốt 2026-11-16: v1 phát hành chưa ký; cấu hình + workflow ký sẵn qua secret (ADR 0015); mac chưa ký chỉ báo bản mới [N-12]; ký thật = N-14 (v1.x)*
- [x] **M7-03** Auto-update (electron-updater, nguồn GitHub Releases): tải ngầm, "Có gì mới", khởi động lại để cập nhật; DB migration khi mở bản mới; portable chỉ thông báo [N-09, N-12]
- [x] **M7-03b** GitHub Actions release: tag → build Win (NSIS per-user + portable) & Mac (dmg, universal) → ký code → publish Releases; release notes từ Changesets [N-11, N-13]
- [x] **M7-04** Sentry opt-in [N-09]
- [x] **M7-05** Hướng dẫn sử dụng (docs người dùng) + checklist phát hành v1.0

## M8 — Giao diện thân thiện (linh vật)
- [x] **M8-01** Thiết kế linh vật Cú Kiemi (SVG, 4 biểu cảm, sáng/tối) + icon app mới (nhận diện ở 16px) [U-16]
- [x] **M8-02** Đưa linh vật vào hộp thoại chào mừng, màn hình trống, màn Chạy/Kết quả (theo trạng thái) [U-16, U-06]
- [x] **M8-04** Màn hình khởi động (splash) mỗi lần mở + chuyển cảnh lần đầu nối sang chào mừng [U-18, N-05]
- [x] **M8-05** Chuyển động toàn app + linh vật động + công tắc "Giảm chuyển động" (theo cả cài đặt hệ điều hành) [U-17, U-13]
- [x] **M8-03** Chỉnh design tokens: bo góc 10/16px, nền trạng thái pastel; kiểm lại tương phản (a11y test) + đo lại khởi động trên app đóng gói + phát hành v0.2.0 [U-12, U-13, N-05]

# Phần 2 — Sẵn sàng cho dự án thật (v1.1 → v1.2)
> Nguồn: SPEC Phần 2 (chốt 2026-11-23). Thứ tự milestone theo phụ thuộc: đổi cấu trúc nền (M9) trước, sửa khi fail (M10) trước các tính năng kiểm tra mới.
> Quy ước chung: đổi Step DSL → tăng `schemaVersion` + migration + fixture mọi version cũ (ADR 0003). Mỗi milestone kết thúc bằng: trang demo-site tương ứng + bộ test mẫu L-03 liên quan chạy pass trong CI, cập nhật cột Trạng thái trong `docs/QC-COVERAGE.md`.
> Milestone quá lớn cho 1 phiên → dừng sau 1 task trọn vẹn, ghi "Đang làm dở" (CLAUDE.md mục 2).

## M9 — Dự án · Sản phẩm · Môi trường (đổi cấu trúc dữ liệu nền: DB + DSL)
- [x] **M9-01** ADR: dự án dạng thư mục file là nguồn chính, SQLite chỉ index/cache + lịch sử chạy; mô hình Sản phẩm × Môi trường; DSL `schemaVersion: 2` [T-01, O-01, O-02, O-11]
- [x] **M9-02** Lưu dự án dạng thư mục: `.kiemi/` + mỗi test 1 file `.kiemi.json` (định dạng dễ diff), SQLite thành index; mở nhiều thư mục dự án; chuyển dữ liệu DB hiện có sang thư mục; secret chỉ lưu tên tham chiếu [T-01, O-11]
- [x] **M9-03** Làm việc chung qua Git/thư mục mạng: theo dõi file đổi (≤ 5s), cảnh báo xung đột + hộp thoại chọn bản, khóa mềm khi đang sửa; nhập dự án trên máy khác → hỏi secret còn thiếu [T-01, O-11]
- [x] **M9-04** Cấp **Sản phẩm**: schema + lưu trữ, test/phần tử/step dùng chung/tag gắn sản phẩm; migration map baseURL cũ thành 1 sản phẩm mặc định; UI cây Dự án → Sản phẩm → Thư mục [O-01]
- [x] **M9-05** Ma trận Môi trường × Sản phẩm: mỗi ô URL, tài khoản/secret, proxy/SSH tunnel, biến; ô trống; nhân bản môi trường; DSL v2 `{{app.<sảnPhẩm>}}` (migration v1 → v2); engine mở tunnel theo ô [O-02]
- [x] **M9-06** Loại môi trường + màu nhận diện (thanh tiêu đề, màn Chạy, báo cáo) + bảo vệ Production: chặn step ghi (cleanup, API POST/PUT/DELETE, DB write), xác nhận 2 lần, cảnh báo đỏ [O-03, W-10]
- [x] **M9-07** Kế thừa biến nhiều cấp (Workspace → … → Dòng dữ liệu) + màn "Giá trị hiệu lực"; dataset/biến/secret riêng theo môi trường [O-04, O-05]
- [x] **M9-07z** Generator `pnpm gen action|i18n|table|router <tên>`: tạo file khuôn cho action engine/file i18n/migration DB/tRPC router; không viết tay từng file từ đây trở đi [S]
- [x] **M9-08a** Giới hạn test theo môi trường — engine: skip logic + `RunResult.skipped` + lý do bỏ qua; kiểm tra `only`/`except` trong `RunManager.start` (dùng tên/id/loại môi trường) [O-06, S]
- [x] **M9-08b** Giới hạn test theo môi trường — UI: editor chọn `environments.only/except`, hộp thoại suite chọn môi trường mặc định [O-06, S]
- [x] **M9-09a** Phạm vi tài nguyên dùng chung — DB/schema: bảng `shared_resources`, cột phạm vi Sản phẩm/Dự án/Workspace, service + migration [O-07, M]
- [x] **M9-09b** Phạm vi tài nguyên dùng chung — UI: menu "Dùng chéo dự án", danh sách test bị ảnh hưởng khi sửa step dùng chung [O-07, M]
- [x] **M9-10** Chuyển dự án nhanh (bộ chọn, gần đây, ghim) + tìm kiếm toàn workspace Ctrl/Cmd+K [O-08, S]
- [x] **M9-11** Demo-site: 2 app khác domain (admin/web) + e2e: 1 test đi qua 2 sản phẩm, đổi môi trường lấy đúng URL/tài khoản; test cả milestone M9 + app thật + mở PR [L]

## M10 — Sửa khi fail
- [x] **M10-01** Tạm dừng khi lỗi: giữ trình duyệt + mọi tab/phiên, chọn sẵn step lỗi, highlight phần tử (bật mặc định khi chạy tay, tắt khi suite/CLI) [FX-01] [S]
- [x] **M10-02** Thử lại step · Tiếp tục từ đây · Bỏ qua step · Chạy lại đến bước N rồi dừng [FX-05] [S]
- [x] **M10-03** Sửa step tại chỗ trên màn Chạy (panel thuộc tính dùng chung với màn Soạn) + chọn lại phần tử trên trang thật (Pick/Highlight) [FX-02, FX-03] [M]
- [x] **M10-04** Chèn step trước/sau step lỗi: thêm tay hoặc ghi thao tác từ trạng thái hiện tại [FX-04] [S]
- [x] **M10-05** Trình xử lý popup toàn cục ("nếu thấy X thì bấm Y", cấp dự án) [W-09] [M]
- [x] **M10-06** Sửa nhanh theo loại lỗi (không tìm thấy → chọn lại/phần tử tương tự theo fingerprint/chờ lâu hơn; sai giá trị; bị popup che → W-09; hết thời gian; lỗi mạng) [FX-06] [M]
- [x] **M10-07** Cập nhật kỳ vọng bằng giá trị thực tế + câu hỏi "Thay đổi đúng / Đây là bug"; nút "Copy báo cáo bug" (Markdown) [FX-07, X-02] [S]
- [x] **M10-08** Phạm vi sửa: chỉ test này / mọi nơi dùng phần tử / step dùng chung, hiện danh sách test bị ảnh hưởng [FX-08] [S]
- [x] **M10-09** "Sửa và chạy lại" từ màn Kết quả (cùng dòng dữ liệu, cùng môi trường) → vào trạng thái tạm dừng [FX-09] [S]
- [x] **M10-10** Nhật ký sửa + Hoàn tác trong phiên sửa lỗi; đề nghị "Chạy lại từ đầu để xác nhận" [FX-11] [S]
- [x] **M10-11** Demo-site: popup ngẫu nhiên + trang lỗi theo từng loại; e2e luồng sửa khi fail

## M11 — Validate form, thiết kế test & đo độ phủ
- [x] **M11-01a** Schema `FormSpec`/`FieldSpec` (kiểu + quy tắc, phụ thuộc, so sánh giữa field, file) + lưu trong dự án (cột `form_specs`, `project.json`, tRPC `projects.setFormSpecs`) [R-01] [S]
- [x] **M11-01b** UI bảng đặc tả field (khai báo form 5 field không cần code) [R-01] [M]
- [x] **M11-02** Tự suy ra đặc tả từ HTML form (+ OpenAPI/JSON Schema nếu có), QC duyệt [R-02]
- [x] **M11-03** Thư viện quy tắc VN & catalog thông báo dùng chung (Email, SĐT VN, CCCD, MST, …) [R-10]
- [x] **M11-04** Sinh test theo kỹ thuật chuẩn (phân vùng, biên, bảng quyết định, pairwise; 1 hợp lệ + mỗi case sai 1 field), chuyển biến thể M-03 cũ sang mô hình mới [R-03, M-03]
- [x] **M11-05** Bộ dữ liệu xấu chuẩn, bật/tắt theo field, nhãn giải thích tiếng Việt [R-04]
- [x] **M11-06** Kiểm tra thông báo lỗi theo field (vị trí, nội dung theo catalog, focus, không xóa dữ liệu, không gửi form) + round-trip lưu rồi đọc lại [R-05, R-07]
- [x] **M11-07** Ma trận kết quả Field × Quy tắc (xem ảnh/chi tiết, xuất Excel) [R-09]
- [x] **M11-08** Import đặc tả field từ Excel (file mẫu) [R-14]
- [x] **M11-09** Nhãn kỹ thuật thiết kế + đặc tính ISO 25010 cho test/case (tự gắn với case sinh tự động) [CV-01]
- [x] **M11-10** Độ phủ trang (khai báo danh sách trang) + độ phủ theo checklist `QC-COVERAGE.md` [CV-02, CV-04]
- [x] **M11-11** Lint chất lượng test (có nút sửa nhanh/giải thích) + nhắc sinh thêm case sau khi ghi [CV-07, CV-08]
- [x] **M11-12** Demo-site: form Đăng ký 5 field có lỗi cố ý; mẫu L-03 #7 "Validate form" [L-03]

## M12 — Dữ liệu & tính toán
- [x] **M12-01** Biến danh sách & object: lưu bảng/danh sách thành list object, truy cập `{{x[0].y}}`, `{{x.length}}`, panel Biến (DSL tăng version) [P-02]
- [x] **M12-02a** Dataset lồng nhau — lõi: `Dataset.children` (bảng con nối bằng khóa), import Excel nhiều sheet, đồng bộ thư mục/bundle, step Lặp `over: children` [P-01]
- [x] **M12-02b** Dataset lồng nhau — UI: dạng cây trong tab Dữ liệu, chọn cột khóa, nhập nhiều sheet [P-01]
- [x] **M12-03a** ADR 0019 + engine công thức: so sánh, `SUM/COUNT/MIN/MAX/AVG/SUMIF/COUNTIF/FILTER/IF/AND/OR/ROUND*`, công thức có tên, vết từng bước [P-03]
- [x] **M12-03b** Công thức dùng chung theo dự án: lưu DB/`project.json`, truyền vào run, màn quản lý + thử (hiện từng bước tính) [P-03]
- [x] **M12-04** So sánh số có sai lệch + định dạng số/tiền/ngày VN theo môi trường [P-04, P-10]
- [x] **M12-05** Kỳ vọng 2 nguồn (cột Excel + công thức) + so sánh bảng với danh sách kỳ vọng theo khóa [P-05, P-06]
- [x] **M12-06** Kiểm tra bảng: mọi dòng thỏa điều kiện, đã sắp xếp (thứ tự tiếng Việt), duyệt mọi trang + tổng khớp nhãn [Q-01, Q-02, Q-03]
- [x] **M12-07** File tải về: tên/loại/dung lượng, đọc Excel/CSV/PDF → biến [Q-04]
- [x] **M12-08** Sinh file Excel/CSV từ dataset + file mẫu để upload [P-09]
- [x] **M12-09a** Demo-site: Shop (giỏ hàng, mã giảm, VAT, ship), Bảng lương (xuất Excel, PDF), Danh sách 500 dòng, Import/Export có dòng lỗi [L-03]
- [x] **M12-09b** Bộ test mẫu L-03 #1, #2, #4, #5 trong dự án mẫu + kiểm tra app thật + PR [L-03]

## M13 — Web thực tế & kiểm tra chéo
- [x] **M13-01** Tab có tên: mở/bắt tab do thao tác mở, đặt tên, chuyển theo tên, nhãn tab trên step, recorder tự đặt tên [V-01]
- [x] **M13-02** Phạm vi khi mở tab: cùng phiên / phiên khác / trình duyệt khác [V-02]
- [x] **M13-03** So sánh trực tiếp giữa 2 nơi trong 1 step (text, số có sai lệch, bảng vs bảng), ảnh cả 2 tab khi lệch [V-03]
- [x] **M13-04** Giả lập thời gian (đặt giờ, tua nhanh, đóng băng) [Y-01]
- [x] **M13-05** HTTP Basic / NTLM / Windows auth theo môi trường [W-01]
- [x] **M13-06a** Grid phức tạp — đọc: cuộn ảo (`virtual`) cho extractTable + các kiểm tra bảng, trang demo grid 1.000 dòng [W-03]
- [x] **M13-06b** Grid phức tạp — thao tác: sửa ô inline, chọn dòng, mở dòng con, lọc ở header (action `gridRow`/`gridFilter`) [W-03]
- [x] **M13-07a** Control phức tạp — engine: `pickOption` (Select2/Chosen/Ant Select/autocomplete), `pickDateRange`, gõ từng phím cho ô mặt nạ (`fill` `typing: keys`), soạn thảo rich text (contenteditable/iframe) [W-04]
- [x] **M13-07b** Control phức tạp — recorder: gộp click mở + gõ tìm + chọn mục thành 1 step `pickOption`, ghi rich text/ô mặt nạ đúng [W-04]
- [x] **M13-08** Upload qua input ẩn và kéo thả [W-06]
- [x] **M13-09** Demo-site: control phức tạp, Basic auth, khuyến mãi theo ngày + đếm ngược; mẫu L-03 #8 [L-03]

## M14 — Team & quy trình QA (→ phát hành v1.1)
- [x] **M14-01** Case thủ công (bước + kỳ vọng, đánh dấu pass/fail, ảnh, chuyển dần sang tự động) [T-03]
- [x] **M14-02** Test plan & đợt test theo release (giao người, Pass/Fail/Blocked/Chưa chạy, dashboard) [T-02]
- [x] **M14-03** Import test case từ Excel (file mẫu + map cột) thành case thủ công [X-08]
- [x] **M14-04a** Ma trận phân quyền — lõi: schema + đọc Excel + sinh test mỗi vai trò (menu, URL trực tiếp) + demo-site cổng nội bộ 3 vai trò + e2e báo đúng ô vi phạm [Q-09]
- [x] **M14-04b** Ma trận phân quyền — màn hình nhập Excel/sửa/sinh test + mẫu L-03 #3 [Q-09, L-03]
- [x] **M14-05** Báo cáo Excel/PDF (sheet Tổng hợp + Chi tiết) [X-01]
- [x] **M14-06** Thông báo kết quả qua webhook (Teams, Slack, Google Chat, Telegram, SMTP) [X-03]
- [x] **M14-07a** ADR + CLI lõi (`apps/desktop/src/cli/`): `kiemi run <thư-mục-dự-án> --suite … --env … --junit …`, mở thư mục dự án vào DB tạm, bí mật qua `--secret`/biến môi trường, mã thoát 0/1/2/3, JUnit XML, lệnh `schedule` in Task Scheduler/cron [X-04]
- [x] **M14-07b** CLI đóng gói cùng app (entry `cli` của electron-vite, chạy bằng `ELECTRON_RUN_AS_NODE`, file khởi chạy .cmd/.sh trong extraResources), hướng dẫn dùng [X-04]
- [x] **M14-08a** ADR + Query DB — lõi: `Env.dbConnections` (lưu DB + thư mục dự án), action `queryDb` (chỉ đọc mặc định, ghi cần cờ + xác nhận, W-10 chặn trên Production, kết quả → biến danh sách), cổng `DbClient` để engine không phụ thuộc driver [X-05]
- [x] **M14-08b** Query DB — driver thật (SQLite, Postgres, MySQL, SQL Server) ở `apps/desktop/src/main/db-query/`, nối vào worker + CLI, màn kết nối ở Môi trường + nút thử kết nối [X-05]
- [x] **M14-08c** Query DB — demo-site có DB SQLite thật, mẫu L-03 #6 (duyệt nhiều cấp + đối chiếu DB) + e2e [X-05, L-03]
- [x] **M14-09** Rà soát `QC-COVERAGE.md` (không còn ❌ ở dòng v1.1), user guide, chuẩn bị phát hành v1.1 (changeset; version + tag do chủ dự án)

## M15 — v1.2 (các mục còn lại)
- [x] **M15-01a** Chạy ma trận: suite × môi trường × trình duyệt, bảng kết quả [O-09]
- [x] **M15-01b** Dashboard theo cấp: workspace → dự án → sản phẩm → môi trường [O-10]
- [x] **M15-01c** Mẫu dự án theo loại + nhân bản dự án [R-15, O-12]
- [x] **M15-01d** Phiên bản sản phẩm: test plan gắn release, báo cáo theo release [O-13]
- [x] **M15-02** Sửa dữ liệu tại chỗ khi data-driven [FX-10]
- [x] **M15-03** Kiểm tra chéo: realtime không tải lại, so sánh 2 môi trường, điểm kiểm tra lan truyền [V-04, V-06, V-07]
- [x] **M15-04** Trình duyệt: giả lập mạng, quyền, clipboard, request mạng [Y-02, Y-03, Y-04, Y-05]
- [x] **M15-05** SEO/meta, đa ngôn ngữ web cần test, vỡ bố cục [Y-06, Y-07, Y-09]
- [x] **M15-06** Field nâng cao: validate phía server, UI của field, hành vi Back/Refresh [R-06, R-08, R-13]
- [x] **M15-07** Crawl toàn site + bảo mật cơ bản không phá hoại (IDOR, XSS phản hồi, cookie) [R-11, R-12]
- [x] **M15-08** Dữ liệu: hàm ngày nghiệp vụ, sinh tổ hợp pairwise [P-07, P-08]
- [x] **M15-09** Kiểm tra nâng cao: thời gian phản hồi, đối chiếu UI = API = DB, thao tác lặp nhanh, chuyển trạng thái [Q-05, Q-07, Q-08, Q-10]
- [x] **M15-10** Web thực tế: client cert, Shadow DOM, In/PDF, session hết hạn [W-02, W-05, W-07, W-08]
- [x] **M15-11a** Yêu cầu/ticket gắn vào test + độ phủ yêu cầu [T-04, CV-05]
- [x] **M15-11b** Lịch sử phiên bản test + so sánh 2 phiên bản [T-05]
- [x] **M15-11c** Xu hướng pass theo thời gian, test chập chờn/chậm nhất + điểm độ phủ tổng hợp trên dashboard [T-07, CV-09]
- [x] **M15-11d** Độ phủ phần tử tương tác, tô màu trên ảnh trang [CV-03]
- [x] **M15-12a** Tạo issue Jira/Redmine/Azure DevOps/GitLab/GitHub từ test lỗi [X-02]
- [x] **M15-12b** Email/OTP trong test [X-06]
- [x] **M15-12c** Mock API [X-07]

## M16 — Trợ lý Kiemi (AI, tùy chọn)
- [x] **M16-01a** ADR 0024 + `packages/ai`: adapter Claude/OpenAI-compatible/Ollama dùng `fetch` [AI-01]
- [x] **M16-01b** Lưu cấu hình AI theo dự án (bật/tắt, model theo tác vụ, API key mã hóa) + Cài đặt UI + nút thử kết nối [AI-01]
- [x] **M16-02a** `packages/ai`: che secret/PII, cổng gọi AI (local-only, cache, giới hạn tháng), duyệt qua Zod + diff từng phần, hàng rào hành động + nhật ký [AI-02, AI-03, AI-04, AI-21]
- [x] **M16-02b** Nối vào main: lưu tổng tháng/cache/nhật ký AI, router `ai.preview|usage`, màn "Xem dữ liệu sẽ gửi", giới hạn tháng + giá trong Cài đặt [AI-02, AI-04, AI-21]
- [x] **M16-03a** Gói kiến thức sinh từ registry + kiểm tra step AI tạo (chỉ trong danh mục) [AI-15]
- [x] **M16-03b** Công cụ tra cứu dự án (chỉ đọc) + ghi chú dự án `notes.md` [AI-16, AI-20]
- [x] **M16-03c** Ngữ cảnh trang đang mở: cây truy cập, form, ảnh (theo AI-02), pickElement/highlight [AI-17]
- [x] **M16-04a** Bộ máy chat ở main: prompt hệ thống, vòng lặp công cụ, kiểm đề xuất (test/bảng case/ghi chú), router `ai.chat` [AI-13, AI-18]
- [x] **M16-04b** Panel chat mọi màn hình + 'Xem dữ liệu sẽ gửi' + thẻ đề xuất (diff, chấp nhận từng phần → lưu) + bảng case cạnh chat [AI-13, AI-18, AI-02, AI-03]
- [x] **M16-04c** Gợi ý case còn thiếu / nghiệp vụ bổ sung (độ phủ, lịch sử fail, yêu cầu chưa có test) [AI-19, AI-08]
- [x] **M16-05a** Chẩn đoán lỗi (5 nhóm) + đề xuất sửa dạng diff + áp dụng (kể cả các bước cùng phần tử), router `ai.diagnose|applyFix` [AI-10, AI-09]
- [x] **M16-05b** Nút 'Đề xuất sửa' trên màn kết quả/bước lỗi: giải thích + diff + 1 nút áp dụng [FX-12]
- [x] **M16-06** Mô tả tiếng Việt → step, tài liệu → test, viết bug & tóm tắt lần chạy [AI-05, AI-06, AI-11]

# Phần 3 — Làm lại UI/UX (v1.3)
> **Đọc `docs/design/UI-REDESIGN.md` trước mọi task M17–M23.** 🔒 = dừng, chờ chủ dự án duyệt. Task > ~400 dòng hoặc > 8 file → chia nhỏ (CLAUDE.md §2). Không gỡ màn cũ khi PARITY chưa xong.
> **Mockup chỉ để duyệt thiết kế, không phải sản phẩm.** Từ M18, mỗi task làm trên app thật với dữ liệu và logic thật (không dữ liệu giả, không nút chỉ để xem). Task cuối mỗi milestone: build, chạy `_electron.launch` qua các luồng của milestone, chụp màn hình gửi chủ dự án xem; còn nút chưa hoạt động = chưa xong milestone.

## M17 — Thiết kế & chuẩn nghiệm thu (chỉ tài liệu và mockup, chưa sửa app)
- [x] **M17-01** `docs/design/PARITY.md`: mỗi ID SPEC của M1–M16 → chỗ hiện tại, chỗ mới, mockup, code; **và mỗi file `*.tsx` trong `renderer/src/{features,components}` (trừ `ui/`, test), thanh nổi của bộ ghi, báo cáo xuất ra** → task nào làm lại [U-24]
- [x] **M17-02a** Duyệt phong cách: mockup `StudioCart` (xanh lá, bảng làm việc theo ngữ cảnh), cập nhật SPEC/UI-REDESIGN [U-07, U-12, U-19, K-06] *(duyệt 2026-11-29)*
- [x] **M17-02b** 🔒 Mockup luồng ghi đủ K-07: mọi nhóm kiểm tra (có và không cần phần tử), lưu giá trị/danh sách/bảng, chèn biến/công thức, tạo công thức, thử ngay đạt/lỗi, tạm dừng, ghi chèn, popup, mật khẩu → bí mật, thanh nổi trên trình duyệt [K-07, P-11] *(duyệt 2026-11-29)*
- [x] **M17-02c** 🔒 Mockup Studio còn lại: chi tiết bước, dữ liệu dạng lưới, phần tử, biểu mẫu, trợ lý, lịch sử/nhãn/chất lượng, chạy thử và bước lỗi [K-06] *(duyệt 2026-11-29)*
- [x] **M17-02d** 🔒 Vẽ lại theo phong cách đã duyệt: Test, Chạy và sửa lỗi, Kết quả, Kế hoạch, Thư viện, Cài đặt [U-26, U-21, U-20] *(duyệt 2026-11-29)*
- [x] **M17-03** 🔒 Mockup hộp thoại, trạng thái rỗng/lỗi, chào mừng/splash/linh vật, giao diện tối; cập nhật PARITY cột mockup đến khi đủ [U-24, U-11, U-18] *(duyệt 2026-11-29, kèm đổi theme chàm theo logo [U-07, U-12, U-19])*

## M18 — Nền giao diện
- [x] **M20-01** *(chuyển lên đầu M18 để biết sớm rủi ro của K-07)* Spike bộ ghi: tạm dừng/ghi tiếp, sửa-xóa-đổi thứ tự khi đang ghi; thử kiểm tra và lấy giá trị/bảng thật trên trang đang ghi; tìm giá trị liên quan quanh phần tử được bấm. Kết quả: ADR + ước lượng lại M20; phần nào không khả thi → báo chủ dự án trước khi đi tiếp [K-06, K-07]
- [x] **M18-01** Design token sáng/tối + test tương phản [U-12, U-19, U-13]
- [x] **M18-02** Khung app: logo, sidebar kiểu mới (chưa gỡ mục nào), thanh trên, quy tắc một nút chính [U-25, U-23, U-26]
- [x] **M18-03** Component trạng thái bước + chuyển động (trượt vào, skeleton, quay, tick, tiến độ), áp vào bảng bước và màn Chạy hiện tại [U-27, U-17]
- [x] **M18-04** Cập nhật skill `branding` theo UI-REDESIGN [U-26]
- [x] **M18-05** Cây test: ＋ trên dòng, tự mở thư mục cha khi tạo (sửa nhanh lỗi "không tạo được thư mục lồng") [U-21]
- [x] **M18-06** Khuôn chung cho hộp thoại, menu, toast, màn rỗng (`name-dialog`, `empty-state`) [U-26, U-24]

## M19 — Studio: soạn và chạy thử
- [x] **M19-00** Gọn lịch sử phiên bản: tự lưu chỉ tạo một phiên bản mỗi đợt sửa [T-05]
- [x] **M19-01a** Khung Studio: thanh trên (dự án/sản phẩm/thư mục, tên test, trạng thái lưu, môi trường, một nút chính), sidebar thu thành rail, chỗ cho bảng làm việc; dùng được ở 960×600 (tự lưu, không có nút Lưu — UI-REDESIGN §7) [K-06]
- [x] **M19-01b** Danh sách bước mới theo mockup đã duyệt, "Thêm bước" ở đáy; giữ kéo thả, phím tắt, 200 bước không giật [K-06]
- [x] **M19-01c** Bảng làm việc theo ngữ cảnh + menu Công cụ: chuyển (chưa vẽ lại) chi tiết bước, các tab Dữ liệu/Biến/Phiên/Môi trường; lịch sử, chất lượng, lệnh phụ vào menu [K-06]
- [x] **M19-02a** Bảng "Thêm bước ( / )" theo nhóm, có tìm; nút "Thêm kiểm tra" mở cùng bảng, lọc nhóm kiểm tra [K-06]
- [x] **M19-02b** Chi tiết bước theo mockup ("Bước N · …", Chạy từ bước này, ⋯, Nâng cao) [K-06]
- [x] **M19-03a** Bảng làm việc: Biến và bí mật [K-06]
- [x] **M19-03b** Bảng làm việc: Dữ liệu [K-06]
- [x] **M19-03c** Bảng làm việc: Phần tử (dùng lại component hiện có) [K-06]
- [x] **M19-04a** Công thức tại chỗ: ƒx ở ô giá trị, chèn biến/công thức không phải gõ `{{ }}` [P-11]
- [x] **M19-04b** Bảng Công thức: tạo mới, chạy thử từng bước, nơi dùng [P-11]
- [x] **M19-05a** Chạy thử và xem kết quả ngay trong Studio [K-06]
- [x] **M19-05b** Đổi môi trường (cảnh báo/chặn Production), thêm biến/bí mật còn thiếu [K-06, O-03, W-10]

## M20 — Studio: ghi và kiểm tra khi ghi (K-07)
> Thứ tự theo phụ thuộc, làm từ trên xuống. M20-01 đã chuyển lên M18; task 08/09 chỉnh lại theo kết quả spike. Hết M20 = ghi được một test thật có đủ kiểm tra và công thức trên app mới.
- [x] **M20-02a1** Lõi bộ ghi: tạm dừng phía Node, `seal` bước, lệnh qua engine process và tRPC (ADR 0026) [K-06]
- [x] **M20-02a2** App áp thay đổi của bộ ghi theo id bước thay vì chỉ số (ADR 0026) [K-06]
- [x] **M20-02b1** Ghi trong Studio: bắt đầu, tạm dừng/ghi tiếp, dừng; bước hiện ngay kèm chuyển động [K-06, U-27]
- [x] **M20-02b2** Sửa, xóa, đổi thứ tự khi đang ghi (niêm bước); ghi chèn [K-06]
- [x] **M20-02b3** Gợi ý kiểm tra, mật khẩu → bí mật, nhật ký ghi; bỏ `RecordButton`/`RecordPanel` cũ [K-06, U-24]
- [x] **M20-07a** Thanh nổi mới trên trình duyệt đang ghi (`recorder/src/injected.ts`) [K-06, U-24]
- [x] **M20-07b** Chỉ phần tử và tô sáng từ app khi đang ghi; đang chỉ thì bấm trên trang không tạo bước [K-06, K-07]
- [x] **M20-08a1** Thêm kiểm tra theo phần tử khi đang ghi: chỉ phần tử → loại phù hợp → thêm đúng vị trí ghi [K-07]
- [x] **M20-08a2** Kỳ vọng gõ tay/giá trị đang thấy/biến/cột dữ liệu, sai lệch, cứng/mềm [K-07]
- [x] **M20-08b** Kiểm tra không cần phần tử khi đang ghi: URL, tiêu đề, thông báo, file tải về, API, CSDL, email, request, SEO, bố cục và các loại còn lại trong registry; test đối chiếu registry ↔ danh sách chọn (thiếu loại nào là đỏ) [K-07]
- [x] **M20-08c1** Engine thử trên trang đang mở: dùng lại phiên, giữ biến giữa các lần thử, cờ action chỉ đọc (ADR 0026) [K-07]
- [x] **M20-08c2** Thử ngay một kiểm tra, hiện đạt/lỗi + giá trị thực tế; không chạy bước ghi dữ liệu trên môi trường được bảo vệ [K-07, W-10]
- [x] **M20-09a1** Lưu giá trị/danh sách/bảng thành biến khi đang ghi, dùng được ngay; bảng "Giá trị đã lưu" [K-07, P-02]
- [x] **M20-09a2** Chèn biến/bí mật/giá trị vừa lưu vào mọi ô giá trị [K-07, P-02]
- [x] **M20-09b1** Bộ ghi lấy giá trị liên quan quanh thao tác; e2e bố cục bảng và dạng thẻ [K-07]
- [x] **M20-09b2** Tester xem, đổi tên, bỏ giá trị liên quan được đề xuất [K-07]
- [x] **M20-09c1** Phép tính (không cú pháp) → công thức, giá trị từng bước tính [K-07, P-11]
- [x] **M20-09c2** Giao diện tính kỳ vọng, xem dạng công thức, tạo/lưu công thức dùng chung [K-07, P-11]
- [x] **M20-09c3** E2e giỏ hàng trên demo-site: web tính sai VAT → báo lỗi đúng số lệch [K-07, P-11]
- [x] **M20-06** Nút "Ghi test" ở màn Test (tạo test và ghi luôn) [K-06]

## M20B — Studio: công cụ còn lại
- [x] **M20-03a** Biểu mẫu trong Studio: panel `forms` (chọn form, sửa field, lưu), tách phần sửa form dùng chung với màn cũ [K-06, R-01]
- [x] **M20-03b** Biểu mẫu trong Studio: đọc từ trang/OpenAPI, catalog thông báo, sinh case [K-06, R-02, R-03, R-04, R-10]
- [x] **M20-04a** Trợ lý AI thành panel `assistant` trong bảng làm việc (bỏ cột AI riêng ở Studio); chưa bật thì thiết lập ngay trong panel [U-22]
- [x] **M20-04b** Trợ lý tự đính kèm ngữ cảnh trang + bước đang chọn; phím ⌘J và mục trong ⌘K [U-22]
- [x] **M20-05a** Lịch sử phiên bản thành panel; nhãn của test trong Studio [K-06, T-05]
- [x] **M20-05b** Chất lượng test (cảnh báo, độ phủ, giới hạn theo môi trường) và xuất test trong Studio [K-06, O-06]
- [x] **M20-05c** Kiểm tra app thật ở 960×600 (`_electron.launch`), sửa lỗi tìm được [K-06]

## M21 — Chạy & sửa lỗi, Thư viện
- [x] **M21-01a** Khung màn Chạy: tiến độ, danh sách bước có chuyển động, dừng/tạm dừng/bước tiếp [S-03, H-03, U-27]
- [x] **M21-01b** Bảng sửa lỗi khi tạm dừng: sửa bước tại chỗ, chọn lại phần tử, chèn bước [FX-01..04]
- [x] **M21-01c** Thử lại/tiếp tục/bỏ qua/chạy đến bước; cập nhật kỳ vọng, báo bug; phạm vi sửa [FX-05, FX-07, FX-08]
- [x] **M21-02a** Trang Thư viện: khung, điều hướng, tab Phần tử [J-01, J-02, C-01, U-20]
- [x] **M21-02b** Thư viện: tab Công thức và Biểu mẫu (dùng lại component) [U-20]
- [x] **M21-02c** Thư viện: tab Bước chung và Popup, dùng chéo dự án [D-01, O-07]
- [x] **M21-03a** Hộp thoại chạy mới: trình duyệt, kích thước, console/network, dừng khi lỗi đầu tiên [F-04, G-03, G-05, H-04]
- [x] **M21-03b** Hộp thoại chạy: môi trường, bộ test, chạy ma trận, xác nhận môi trường được bảo vệ [H-01, H-02, O-09]
- [x] **M21-04a** Chi tiết kết quả: bước, ảnh, video, trace, lỗi và gợi ý [S-04, I-01..04]
- [x] **M21-04b** Chi tiết kết quả: ma trận ô × quy tắc, so bảng [U-24]
- [x] **M21-04c** Sửa dòng dữ liệu, nhật ký sửa, sửa nhanh, chạy lại từ Kết quả [FX-06, FX-09, FX-10]
- [x] **M21-04d** Tạo issue, đề xuất sửa [U-24]
- [x] **M21-05** Kiểm tra app thật (`_electron.launch`) ở 1440×900 và 960×600, sửa lỗi, mở PR [U-24]

## M22 — Gọn toàn app
- [x] **M22-01** Cây test dạng bảng: chuột phải, kéo thả, đổi tên tại chỗ (xác định có cần cột thứ tự trong DB) [U-21]
- [x] **M22-02** Màn Test: Tạo mới ▾, bộ test, trạng thái dùng chung, Phân quyền [U-20, U-23]
- [x] **M22-03** Kết quả (Tổng quan, Lịch sử, So sánh) [U-20]
- [x] **M22-04** Kế hoạch (Đợt test, Case thủ công, Độ phủ) [U-20]
- [x] **M22-05** Cài đặt 6 nhóm (gồm Môi trường) [U-20]
- [x] **M22-06** Gỡ mục sidebar và màn cũ đã có chỗ thay thế; ⌘K tới mọi màn [U-01, U-20]
- [x] **M22-07** Màn và hộp thoại còn lại: ma trận phân quyền, xung đột thư mục dự án + nhập secret thiếu, mở/nhập/xuất dự án, thông báo cập nhật, cấu hình môi trường (HTTP auth, chứng chỉ, CSDL, popup) [U-24]

## M23 — Nghiệm thu & phát hành v1.3
- [x] **M23-01** Chào mừng, tour, splash, màn rỗng, linh vật theo giao diện mới [U-18, U-06]
- [x] **M23-01b** Báo cáo xuất ra (HTML, Excel, PDF) đồng bộ logo và màu [U-25, U-24]
- [x] **M23-02** Soát PARITY 100% trên app thật, sửa phần thiếu [U-24]
- [x] **M23-03** Tương phản, bàn phím, giảm chuyển động, 200 bước [U-13, U-27]
- [ ] **M23-04** 🔒 Hướng dẫn sử dụng, changeset, chủ dự án dùng thử (U-15) [U-15]
- [x] **M23-05** Đổi tên và xóa dự án trong Cài đặt → Dự án [O-14]

## Sau v1.2 (v1.x)
N-14 (ký code Windows + notarize macOS, khi có chứng chỉ).
M-07 (import Playwright codegen / Selenium IDE), A-19, B-14, D-08, F-09, G-02, G-04, H-05, H-06, I-08.
CV-06, Q-06, Y-08, Y-10, T-06, AI-07, AI-12, AI-14.
