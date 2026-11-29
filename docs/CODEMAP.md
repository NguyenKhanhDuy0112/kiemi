# CODEMAP — Code nằm ở đâu

> Mỗi module 1 dòng. Chỉ mở file này khi chưa biết code nằm ở đâu. Cập nhật khi thêm/đổi vị trí module. Giữ dưới ~80 dòng.

## apps/desktop/src/main (Electron main — không React)
- `index.ts` → khởi động: mở DB, backfill (sản phẩm, ô môi trường), đăng ký IPC, RunManager/RecorderManager
- `api/trpc.ts` → context tRPC, map `DbError` → mã tRPC + `kiemiCode` · `api/root.ts` → gộp router
- `api/routers/data.ts` → projects, products, folders, testCases, suites, sharedSteps, elements, environments, datasets, io
- `api/routers/{runs,recorder,system,samples,updates,app}.ts` → chạy test, ghi, cài đặt/SSH test, test mẫu, cập nhật
- `run/` → `run-manager.ts` (lập kế hoạch chạy, môi trường, biến các cấp), `worker-core.ts`/`engine-worker.ts` (utility process), `protocol.ts`, `start-input.ts`, `testing.ts` (`createTestRunManager`)
- `record/` → `recorder-manager.ts` + `record-core.ts` (ghi trong engine process; tạm dừng, niêm bước, "Thử ngay"), `cart.e2e.test.ts` (K-07)
- `tunnel/` → `ssh-tunnel.ts` (SSH → SOCKS), `network.ts` (tunnel/proxy theo ô sản phẩm×môi trường), `router.ts` (SOCKS định tuyến theo host)
- `projects/` → `folder-manager.ts` (đồng bộ thư mục dự án, watcher), `locks.ts` (khóa mềm)
- `results/` → `kiemi-artifact://`, trace server · `samples/` → dự án mẫu · `update/`, `crash/`
## apps/desktop/src/renderer/src (React)
- `lib/recent-projects.ts` → ghim/gần đây dự án (O-08) · `components/command-palette.tsx` → Ctrl/⌘K toàn workspace
- `App.tsx` → khung U-01 (sidebar, thanh tiêu đề, màn hình lazy) · `lib/` → `store.ts` (điều hướng), `trpc.ts`, `tx.ts`, `errors.ts`, `environment.ts`
- `features/tests/` → cây Dự án → Sản phẩm → Thư mục → Test, suite-dialog
- `features/editor/` → bảng bước, `schema-form.tsx` (form tự sinh), `editor-tabs.tsx` (nội dung Dữ liệu/Biến/Phiên/Môi trường), `dataset-tree-view.tsx` (cây dữ liệu lồng), `effective-variables.tsx`, `environment-rows.tsx`
- `features/studio/` → khung Studio v1.3 (K-06): `studio-header.tsx`, `environment-menu.tsx`, `breadcrumb.ts`, `work-panel.tsx` (bảng làm việc + menu Công cụ; nội dung đang mở = `editor-store.panel`), `add-step-panel.tsx`, `variables-panel.tsx`, `elements-panel.tsx`, `formulas-panel.tsx`; ƒx = `editor/value-picker.tsx`; công thức: `formulas/{formula-card.tsx,use-formula-draft.ts}`, nơi dùng `callsFormula` (schema) + `formulas.usages`; `lib/studio.ts` (`useInStudio`)
- `features/environments/` → `environments-screen.tsx` (ma trận Môi trường × Sản phẩm, biến các cấp, bí mật, proxy/SSH), `environment-badge.tsx`
- `features/run/` → `fix-step-panel.tsx` (sửa step khi run chờ, FX-02/03), `run-screen.tsx`, `run-dialog.tsx` (`useStartRun`), `run-store.ts`, `report.ts`, `confirm-protected.tsx`
- `features/editor/quality-panel.tsx` → cảnh báo chất lượng test (CV-07), hiện trong bảng làm việc
- `features/test-coverage/` → màn Độ phủ (CV-01/02/04)
- `features/formulas/` → màn Công thức dùng chung theo dự án + thử từng bước (P-03)
- `features/environments/http-auth.tsx` → đăng nhập HTTP Basic/NTLM của môi trường (W-01)
- `features/manual/` → màn Case thủ công (T-03): `manual-screen.tsx`, `manual-edit.ts` (thuần, có test)
- `features/manual/import-panel.tsx` → nhập case từ Excel (X-08) · logic ở `db/src/io/manual-excel.ts`, router `routers/manual.ts`
- Phân quyền (Q-09): `schema/src/permission-matrix.ts` (ma trận + `permissionSteps`), `db/src/io/permission-excel.ts`, `main/permissions/generate-tests.ts`, router `routers/permissions.ts`; demo-site cổng nội bộ `server/portal.ts` + `portal.html`/`portal-fn.html`
- `features/permissions/` → màn Phân quyền (Q-09): `permissions-screen.tsx`, `matrix-edit.ts`
- Thông báo (X-03): `schema/src/notify.ts` (nội dung + request từng dịch vụ), `db/src/services/notify-channels.ts` (bảng mã hóa), `main/notify/send.ts` (gửi + `notifyRun`, hook `RunManagerDeps.onFinished`), UI `features/notify/` trong Cài đặt
- CLI (X-04, ADR 0022): `apps/desktop/src/cli/` — `args.ts`, `run.ts` (`execute`: thư mục dự án → DB tạm → `RunManager`), `junit.ts`, `schedule.ts`, `index.ts` (entry)
- Query DB (X-05, ADR 0023): `engine/src/db/` (`client.ts` cổng `DbClient`, `sql-safety.ts` `checkSql`/`bindPlaceholders`), action `actions/query-db.ts`, `Env.dbConnections` (schema/env.ts, cột `environments.db_connections`)
- Driver CSDL: `apps/desktop/src/main/db-query/` (`index.ts` `createDbClient` nạp lười, `sqlite|postgres|mysql|mssql.ts`), nối ở `run/worker-core.ts` (`WorkerDeps.db`); màn kết nối `features/environments/db-connections.tsx`, router `dbQuery.test`
- demo-site DB: `server/db.ts` (`DemoDb` ghi đơn nghỉ vào SQLite thật; `DemoSite.dbPath`/`SampleSite.dbPath`), mẫu L-03 #6 trong `main/samples/samples.ts` (kết nối `donNghi`)
- Dashboard theo cấp (O-10): `schema/src/dashboard.ts` (`statsOf`/`groupStats`), router `routers/dashboard.ts` (workspace→dự án→sản phẩm→môi trường), UI `features/dashboard/`
- Mẫu dự án (R-15) + nhân bản (O-12): `db/src/templates.ts` (`PROJECT_TEMPLATES`, `createProjectFromTemplate`, `cloneProject`), tRPC `projects.templates|createFromTemplate|clone`, menu ở `app-sidebar.tsx`
- Sửa dữ liệu khi chờ (FX-10): `edit.row {runCaseId, values}` → `DebugController.editRow/rowEdit` → `VariableStore.setRow`; `RunManager.rowOf/saveRow` (ghi lại bảng của test hoặc dataset đã lưu); UI `features/run/fix-row-panel.tsx`
- Kiểm tra chéo (M15-03): `engine/src/actions/{live,observe,propagate}.ts` (`markLive`+check `live`=`assertLive`, `observe`, `propagate` dùng `ctx.runAllSteps`), `RunResult.observations` → cột `run_cases.observations` (migration 24) → so sánh ở `history/compare*.ts` (`schema/src/observations.ts`); demo `chat.html`
- Môi trường trình duyệt (M15-04): `engine/src/actions/browser-env.ts` (`network`, `permission`, `clipboard`, `assertRequest`); nhật ký request ở `Runner.#requests` → `RunServices.requests`
- Kiểm tra trang (M15-05): `engine/src/actions/page-audit.ts` (`assertSeo`, `assertI18n`, `assertLayout`); demo `audit.html?bad=seo,i18n,layout&lang=en`
- Field nâng cao (M15-06): `engine/src/actions/field-ui.ts` (`stripClientValidation`, `assertFieldUi`, `assertTabOrder`, `assertLeaveWarning`); demo `server-form.html?bug=server|noleave`
- Quét site + bảo mật (M15-07): `engine/src/actions/site-audit.ts` (`crawl`, `securityScan`); demo có lỗ cố ý: `/api/profile/<user>` (IDOR), `/echo?q=` (XSS phản hồi), cookie `session_hint` (không HttpOnly), trang `crawl-start.html`/`crawl-bad.html`
- Dữ liệu (M15-08): `engine/src/vars/business-days.ts` (WORKDAYS/WORKDAY/ISWORKDAY/ENDOFMONTH|QUARTER|YEAR/DAYSBETWEEN/MONTHSBETWEEN/AGE/SENIORITY[MONTHS], ngày lễ qua biến `holidays` hoặc đối số cuối), `schema/src/combinations.ts` (đầy đủ/pairwise) + hộp thoại `features/editor/combinations-dialog.tsx`
- Kiểm tra nâng cao (M15-09): `engine/src/actions/quality.ts` (`timed`, `assertLayers`, `rapidClick`, `assertButtons`); demo `server-form.html?guard=1|bug=edit`
- Web thực tế 2 (M15-10): client cert `Env.clientCerts` (cột `environments.client_certs`, migration 25, `clientCertsFor` ở `engine/browser/proxy.ts`, UI `features/environments/client-certs.tsx`); `actions/print.ts` (`printToFile`); `actions/session-guard.ts` + `Runner.#handleExpiry` (tự đăng nhập lại); Shadow DOM chạy bằng bộ chọn có sẵn (demo `shadow.html`)
- Yêu cầu/ticket (T-04, CV-05): `schema/src/requirements.ts` (`requirementCoverage`, thẻ `req:<mã>`), cột `projects.requirements` (migration 26) + project.json, router `coverage.requirements`, UI `features/test-coverage/requirements-panel.tsx`
- Lịch sử phiên bản test (T-05): bảng `test_versions` (migration 27, tối đa 30/test, ghi ở `TestCaseService.save`), `history|versionContent|restore`, tRPC `testCases.history|versionContent|restoreVersion`, `schema/src/test-diff.ts` (`diffTests`), UI `features/editor/history-dialog.tsx`
- Xu hướng + điểm độ phủ (T-07, CV-09): `schema/src/dashboard.ts` (`flakyTests`, `slowestTests`), `schema/src/coverage-score.ts`, router `coverage.score` (ghi 1 điểm/ngày vào `projects.coverage_history`, migration 28, chỉ ở máy), UI ở `features/dashboard/dashboard-screen.tsx`
- Độ phủ phần tử (CV-03): `engine/src/forms/interactive.ts` (`scanInteractive`), lệnh `scanElements` qua `record-core`/`recorder-manager`, router `recorder.scanElements`, `schema/src/element-coverage.ts` (`elementCoverage`, `usedStrategies`), UI `features/test-coverage/elements-panel.tsx`
- Mock API (X-07): `engine/src/actions/mock-api.ts` (`mockApi`: respond/error/timeout/empty/off, theo ngữ cảnh phiên)
- Email/OTP (X-06): `engine/src/actions/read-mail.ts` (`readMail`: Mailpit `/api/v1`, Mailtrap + token secret; regex nhóm 1 → biến)
- Tạo issue (X-02): `schema/src/issue-tracker.ts` (`issueRequest`, `issueLink`, 5 tracker), tracker lưu như kênh thông báo (`notify_channels`, kind jira|redmine|azure|gitlab|github, token mã hóa), `main/issues/create.ts` + router `issues.create`, nút `features/run/create-issue-button.tsx`
- `features/plans/` → màn Đợt test (T-02): `plans-screen.tsx`, `plan-edit.ts` · logic tổng hợp ở `schema/src/test-plan.ts`
- `features/forms/` → màn Biểu mẫu: đặc tả field (R-01), suy từ trang/OpenAPI (`infer-panel.tsx`, R-02)
- `features/elements/` → kho phần tử + `shared-library.tsx` (thư viện workspace, O-07)
- `features/library/` → trang Thư viện (tab: phần tử, bước chung, công thức, biểu mẫu, popup), dùng lại màn cũ
- `features/record/` → `record-store.ts` (phiên ghi, `tryStep`, `values`, `offers`), `apply-changes.ts` (áp theo id, `followEdit`), `record-log.ts`, `offers.ts`, `editor-dialogs.tsx`
- Studio công cụ (M20B): panel trong `studio/work-panel.tsx` — `forms/forms-editor.tsx` (Biểu mẫu), `ai/chat-panel.tsx` `embedded` + `ai/chat-store.ts` (hội thoại) + `ai/chat-context.ts` (kèm bước/trang) + `ai/open-assistant.ts` (⌘J), `editor/history-panel.tsx` + `labels-editor.tsx` (Lịch sử, nhãn); xuất test = `lib/download.ts` `downloadText`
- Studio khi đang ghi (M20, ADR 0026): `studio/` → `record-start-button.tsx`, `record-controls.tsx`, `record-notices.tsx`, `record-log-panel.tsx`, `record-check-panel.tsx` + `check-{form,types,draft}.ts(x)`, `expectation-field.tsx`, `try-result.tsx`, `values-panel.tsx` + `saved-values.ts`, `offered-values.tsx`, `calc{,-options,-builder}.ts(x)`; engine `run/try-step.ts` (cờ `readOnly`)
- `features/{history,elements,settings,onboarding,projects,update}/`
- `components/ui/` → shadcn (đã chỉnh theo U-26: dialog, button, bảng… — giữ chỉnh sửa khi thêm lại) · `components/mascot/` → Cú Kiemi
- Khung v1.3: `components/{top-bar,kiemi-logo,pending-step,progress-line,drawn-check}.tsx`, `hooks/use-sidebar-open.ts`; chuyển động bước ở `motion.css`; cây test `features/tests/{tree-rows.ts,test-table.tsx,row-menu.tsx,add-menu.tsx,tree-reveal.ts}` (bảng, dnd, menu chuột phải; `ui/context-menu.tsx`), `create-menu.tsx` (Tạo mới ▾), `import-file.tsx`, `projects/project-actions.tsx`, `components/suite-list.tsx` (bộ test ở sidebar), `components/tabbed-page.tsx` + `features/results/` (trang Kết quả), `features/planning/` (trang Kế hoạch)
## apps/demo-site
- web mục tiêu cho e2e (`server.ts` + trang HTML); `startDemoServer()` từ `@kiemi/demo-site/server`
## packages/
- `schema/src/` → `test-case.ts` (DSL v2), `step.ts`, `locator.ts`, `env.ts` (Env, apps, loại môi trường), `product.ts`, `form-spec.ts` (FormSpec/FieldSpec), `manual-case.ts` (case thủ công T-03), `field-rules.ts` (quy tắc có sẵn + catalog thông báo), `form-cases.ts`/`form-steps.ts`/`form-matrix.ts` (sinh case + step + ma trận từ FormSpec), `migrate.ts` (migration DSL) · fixtures ở `schema/fixtures/vN/`
- `db/src/` → `tables.ts` (Drizzle), `migrations.ts` (SQL theo số), `services/*.ts` (1 service/bảng; `shared-resources.ts` = thư viện workspace), `folder/` (DB ↔ thư mục dự án: `format.ts`, `files.ts`, `snapshot.ts`, `sync.ts`), `io/` (bundle, Excel/CSV), `testing.ts` (`createMemoryServices`)
- `engine/src/` → `runner.ts` (`runTestCase`), `define-action.ts`, `actions/<type>.ts`, `assertions/`, `locator/` (cả `similar.ts`), `browser/` (launch, proxy, sessions), `vars/` (biến, `{{app}}`, các cấp), `run/` (services, debug, `protection.ts`, `popups.ts`), `e2e/` (demo-site)
- AI (M16-03a): `engine/src/knowledge.ts` (`buildKnowledge`, `knowledgeText`, `checkSteps` — gói kiến thức từ registry), `engine/src/forms/page-context.ts` (ngữ cảnh trang cho AI)
- `engine/src/actions/` web thực tế (M13): `tabs.ts` (tab có tên, `openIn`), `grid.ts` + `_table.ts` (`readVirtual`), `pick-option.ts`, `clock.ts`, `upload.ts` (`via`); `browser/sessions.ts` (tên tab, trình duyệt phụ) · `engine/src/forms/` → quét/suy đặc tả form (R-02) · `recorder/src/` → `injected.ts` (script trang), `collector.ts`, `pure.ts`
- `ai/src/` → trợ lý AI (ADR 0024): `providers.ts` (`createProvider`: Claude/OpenAI-compatible/Ollama bằng `fetch`, `modelFor`, `isLocal`), `http.ts`, `types.ts` (`AiError`), `redact.ts`, `cost.ts`, `gateway.ts` (cổng gọi AI), `review.ts` (Zod + diff), `guard.ts` (hàng rào hành động); chỉ chạy ở main; cấu hình theo dự án: `db/src/services/ai-settings.ts`, router `routers/ai.ts`, UI `features/ai/` (`ai-section.tsx` Cài đặt, `chat-panel.tsx` panel chat); nối vào app: `main/ai/gateway.ts` (`gatewayFor`, `guardAndLog`), `main/ai/tools.ts` (công cụ tra cứu + ghi chú dự án), `main/ai/assistant.ts` (`chat`, `ProposalSchema`, `acceptTest`), `main/ai/suggest.ts` (gợi ý case thiếu), `main/ai/diagnose.ts` (chẩn đoán lỗi + sửa), `main/ai/write.ts` (mô tả→step, tài liệu→case, bug, tóm tắt), `features/ai/suggest-fix-button.tsx`
- `shared/src/i18n/locales/` → `vi.ts`/`en.ts` (lỗi engine), `vi-ui.ts`/`en-ui.ts` (chuỗi UI)

## Khuôn mẫu nên làm theo
- Thêm action → copy `packages/engine/src/actions/clear-data.ts`, đăng ký ở `actions/index.ts`, chuỗi `actions.<type>` ở `shared/.../vi.ts` + `en.ts`, e2e ở `engine/src/e2e/actions.e2e.test.ts`
- Thêm cột/bảng DB → `tables.ts` + migration mới cuối `migrations.ts` (test `database.test.ts` đối chiếu); nếu là dữ liệu dự án → thêm vào `folder/format.ts`, `files.ts`, `snapshot.ts` (test round-trip `folder.test.ts`)
- Thêm tRPC → router trong `api/routers/data.ts` (input Zod), test qua `createCaller` như `api/data.test.ts`
- Thêm màn hình/khối UI → copy cấu trúc `features/environments/environments-screen.tsx` (Section + shadcn), chuỗi vào `vi-ui.ts` trước rồi `en-ui.ts`
- Thêm mã lỗi engine → `engine/src/errors.ts` + `shared/.../vi.ts`/`en.ts` + danh sách trong `shared/src/i18n/errors.test.ts`
- Tạo file khuôn → `pnpm gen action|i18n|table|router <tên>` (`scripts/gen/index.mjs`, tự vá registry/i18n/migration); xong chạy `biome check --write` file đã đụng
