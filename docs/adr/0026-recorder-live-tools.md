# ADR 0026 — Công cụ khi đang ghi (K-06, K-07): kết quả spike M20-01

Ngày: 2026-11-29 · Trạng thái: chấp nhận

## Đã thử thật
Test tạm (đã xóa) trên Chrome, `shop.html?bug=vat`, có vá tạm runner để dùng chung `SessionPages` với bộ ghi:

| Câu hỏi | Kết quả |
|---|---|
| Tắt ghi bằng `setCapture(false)` trong trang | Chỉ giữ trong document hiện tại; **sau khi tải trang, bấm lại bị ghi** |
| Chạy `extractTable`, `extract`, `assertText` trên trang đang ghi | Được: lưu 2 dòng giỏ hàng, lấy VAT, kiểm tra sai báo giá trị thực tế; ~3 s gồm 1,5 s chờ của kiểm tra sai |
| Thử kiểm tra có sinh bước ghi không | Không (3 thao tác trên); trang và giỏ hàng giữ nguyên |
| Giá trị liên quan quanh nút "Thêm vào giỏ" | Dòng bảng: lấy đúng Mã, Sản phẩm, Đơn giá kèm tên cột |

Chưa thử: iframe, nhiều tab/phiên, popup, bố cục dạng thẻ (không phải bảng). Sửa/xóa/đổi thứ tự khi ghi: kết luận từ đọc mã, chưa chạy.

## Quyết định
1. **Tạm dừng ở phía Node**: `Recorder.setPaused()` bỏ mọi sự kiện thao tác, điều hướng và gợi ý, nhưng vẫn theo dõi tab/URL. Chỉ trỏ phần tử vẫn dùng được. Không dựa vào cờ trong trang. (M20-02a1: kiểm tra, lưu giá trị, lưu đăng nhập mà tester chủ động thêm từ thanh nổi vẫn được ghi; bước cuối bị niêm khi tạm dừng.)
2. **Áp thay đổi theo id bước, không theo chỉ số** (`apply-changes.ts` đang theo chỉ số). Tài liệu ở renderer là bản chính khi tester sửa, xóa, đổi thứ tự. Mỗi lần như vậy gửi lệnh `seal(stepId)` để `StepCollector` thôi gộp vào bước đó (gõ tiếp tạo bước mới, không ghi đè phần đã sửa, không mất vào bước đã xóa). Gộp nhấp đúp / `pickOption` cũng không chạm bước đã niêm.
3. **Ghi chèn**: bước mới đi sau bước ghi gần nhất; tester chọn chỗ chèn khác thì đổi mốc ở renderer.
4. **Thử ngay**: `RunOptions` thêm `sessions` (dùng lại `SessionPages`: không đóng, không chạy dọn dẹp) và cách nạp/lấy lại biến (kể cả bảng) giữa các lần thử — hiện giá trị chỉ thấy trong log. Trong lúc thử: tạm dừng ghi và ẩn thanh nổi (để không lọt vào kiểm tra bố cục/ảnh).
5. **An toàn khi thử**: không suy từ `ui.group` (nhóm `assert` có `crawl`, `securityScan`, `propagate`, `timed`…). Thêm cờ khai báo trên `ActionDefinition` cho action chỉ đọc; mặc định là không. Chỉ action có cờ được thử ngay; action còn lại vẫn thêm vào test được, nhãn "chỉ chạy khi chạy cả test".
6. **Giá trị liên quan**: script trong trang tìm khối chứa gần nhất (dòng bảng, mục danh sách, thẻ), lấy các ô chữ/số kèm nhãn (tiêu đề cột nếu có). Chỉ là **đề xuất**: tester đổi tên hoặc bỏ. Không đoán quy tắc tính (giữ "kỳ vọng độc lập").

## Ước lượng lại M20
- M20-02 vượt ngưỡng → tách **M20-02a** (lõi: tạm dừng, thay đổi theo id, seal) và **M20-02b** (giao diện ghi trong Studio).
- M20-08c lớn hơn dự kiến vì thêm quyết định 4–5, vẫn là một task (M).
- M20-09b: M; rủi ro nằm ở bố cục thẻ, cần e2e riêng.
- Các task còn lại giữ nguyên. Không phần nào của K-07 phải bỏ.

## Bổ sung khi làm M20-08c1
- Engine: `RunOptions.sessions` (dùng phiên đang mở, không đóng, không dọn dẹp), `variables`/`keepVariables`, và `tryStep()` (bỏ quy tắc popup, chờ tối đa 3 s). `ActionDefinition.readOnly` là cờ cho phép thử.
- `assertRequest` không thử được: request chỉ được ghi trong lúc chạy, trang đang ghi không có lịch sử đó. `assertLayout` (đổi cỡ cửa sổ), `assertLeaveWarning`, quét site, bảo mật, `timed`, `propagate`, tải file, email cũng không có cờ.

## Popup (khảo sát cho K-08 chưa chốt)
Bước đóng popup đã được ghi như một cú bấm thường, nên "luôn tự đóng" có thể là đổi bước đó thành quy tắc W-09 ở giao diện, không cần đổi bộ ghi. Chưa thử thật; vẫn chờ chủ dự án chốt.
