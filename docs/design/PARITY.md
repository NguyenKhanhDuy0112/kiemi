# PARITY — nghiệm thu giao diện mới [U-24]

> Chuẩn là **chức năng app hiện tại**, không phải mockup. Không gỡ màn/khối cũ khi dòng liên quan chưa `xong`. M23 chỉ đóng khi không còn dòng `chưa` ở cột Code.

**Cách đọc**
- **Phạm vi:** ID SPEC đã làm đến hết M16 (gắn ở task ROADMAP), cộng các yêu cầu nền không gắn task (N-02, N-04, U-01 → U-15). Không gồm ID đã bỏ, v1.x và ID mới của v1.3.
- **Mockup:** `có` = chỗ mới đã xuất hiện trong mockup `Main`/`Studio` (xanh dương, bố cục cũ — phải vẽ lại theo bản đã duyệt `StudioCart` ở M17-02), có thể mới ở mức tổng quát, chưa đủ hộp thoại/rỗng/lỗi/tối. `chưa` = chưa vẽ hoặc chỉ có ở mockup phong cách cũ.
- **Code:** `chưa` / `xong` / `nền` (không có giao diện). Task làm xong thì đổi `chưa` → `xong` ngay trong commit đó. Dòng ghi 2 task chỉ `xong` khi cả hai xong.
- **Chỗ hiện tại / Chỗ mới** là chỗ của giao diện chính; hành động và kiểm tra dùng chung form tự sinh từ registry.

## Nền, phát hành (N)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| N-01 | Chạy test đầu tiên ≤ 5 phút | Chào mừng, tour, test mẫu | Giữ chỗ, giao diện mới | M23-01 | chưa | chưa |
| N-02 | Offline, không cần tài khoản | Không có giao diện | — | — | — | nền |
| N-03 | Dùng Edge/Chrome, tự tải Chromium (tiến trình) | Màn Chạy | Chạy và sửa lỗi; chạy thử trong Studio | M21-01, M19-05 | chưa | chưa |
| N-04 | Windows và macOS | Không có giao diện | — | — | — | nền |
| N-05 | Mở ≤ 3 giây, UI không đứng | Toàn app | Toàn app | M23-03 | chưa | chưa |
| N-06 | UI vi/en, lỗi dễ hiểu | Khung app (mọi màn) | Khung app mới | M18-02 | có | chưa |
| N-07 | Bí mật mã hóa, không lộ | Không có giao diện | — | — | — | nền |
| N-08 | schemaVersion, mở được file cũ | Không có giao diện | — | — | — | nền |
| N-09 | Tự cập nhật, báo lỗi crash opt-in | Cài đặt, thanh tiêu đề | Cài đặt → Ứng dụng; thông báo cập nhật | M22-07 | chưa | chưa |
| N-10 | Bản portable Windows | Không có giao diện | — | — | — | nền |
| N-11 | Phát hành tự động | Không có giao diện | — | — | — | nền |
| N-12 | Cập nhật ngầm, "Có gì mới" | Cài đặt, thanh tiêu đề | Cài đặt → Ứng dụng; thông báo cập nhật | M22-07 | chưa | chưa |
| N-13 | Không cần cài thêm gì | Không có giao diện | — | — | — | nền |

## Màn hình gốc (S)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| S-01 | Danh sách dự án/thư mục/test/bộ test, tìm, tag | Màn Test (cây) | Test: bảng cây | M22-01 | có | chưa |
| S-02 | Soạn test: ghi, bảng bước, thuộc tính, tab | Soạn test → bảng bước | Studio → bảng bước | M19-01 | có | chưa |
| S-03 | Chạy test: tiến độ, dừng, tạm dừng, bước tiếp | Màn Chạy | Chạy và sửa lỗi; chạy thử trong Studio | M21-01, M19-05 | chưa | chưa |
| S-04 | Kết quả từng bước, ảnh, video, trace | Màn Chạy/Kết quả của một lần chạy | Kết quả → mở một lần chạy | M21-04 | chưa | chưa |
| S-05 | Lịch sử chạy, lọc, so sánh | Màn Lịch sử | Kết quả → Lịch sử, So sánh | M22-03 | chưa | chưa |
| S-06 | Môi trường và bí mật | Màn Môi trường | Cài đặt → Môi trường | M22-05 | chưa | chưa |
| S-07 | Cài đặt: ngôn ngữ, trình duyệt, timeout, thư mục kết quả | Màn Cài đặt | Cài đặt → Chung | M22-05 | chưa | chưa |
| S-08 | Onboarding + test mẫu | Chào mừng, tour, test mẫu | Giữ chỗ, giao diện mới | M23-01 | chưa | chưa |

## Trải nghiệm (U)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| U-01 | Bố cục sidebar, vùng chính, panel | Khung app (mọi màn) | Khung app mới | M18-02 | có | chưa |
| U-02 | Một hành động chính mỗi màn | Khung app (mọi màn) | Khung app mới | M18-02 | có | chưa |
| U-03 | Bước đọc như câu tiếng Việt | Soạn test → bảng bước | Studio → bảng bước | M19-01 | có | chưa |
| U-04 | Ẩn dần tùy chọn nâng cao | Soạn test → panel thuộc tính | Studio → chi tiết bước (phải) | M19-02 | có | chưa |
| U-05 | Không thuật ngữ kỹ thuật ở chế độ thường | Soạn test → panel thuộc tính | Studio → chi tiết bước (phải) | M19-02 | có | chưa |
| U-06 | Màn rỗng có hướng dẫn | Hộp thoại, toast, màn rỗng | Khuôn chung mới | M18-06 | chưa | chưa |
| U-07 | Màu theo ý nghĩa | Toàn app | Design token sáng/tối | M18-01 | chưa | chưa |
| U-08 | Hoàn tác thay hộp xác nhận | Hộp thoại, toast, màn rỗng | Khuôn chung mới | M18-06 | chưa | chưa |
| U-09 | Phản hồi tức thì, skeleton | Hộp thoại, toast, màn rỗng | Khuôn chung mới | M18-06 | chưa | chưa |
| U-10 | Phím tắt, ⌘K | Sidebar → chọn dự án, ⌘K | Sidebar → chọn dự án, ⌘K | M18-02, M22-06 | chưa | chưa |
| U-11 | Sáng/tối/theo hệ thống | Toàn app | Design token sáng/tối | M18-01 | chưa | chưa |
| U-12 | Design token | Toàn app | Design token sáng/tối | M18-01 | chưa | chưa |
| U-13 | Khả năng tiếp cận | Toàn app | Toàn app | M23-03 | chưa | chưa |
| U-14 | Tooltip, tour | Chào mừng, tour, test mẫu | Giữ chỗ, giao diện mới | M23-01 | chưa | chưa |
| U-15 | Người mới tự dùng được | Chào mừng, tour, test mẫu | Giữ chỗ, giao diện mới | M23-01 | chưa | chưa |
| U-16 | Linh vật Cú Kiemi | Linh vật, splash, chuyển động | Giữ, theo giao diện mới | M23-01 | chưa | chưa |
| U-17 | Chuyển động, giảm chuyển động | Linh vật, splash, chuyển động | Giữ, theo giao diện mới | M23-01 | chưa | chưa |
| U-18 | Splash | Linh vật, splash, chuyển động | Giữ, theo giao diện mới | M23-01 | chưa | chưa |

## Hành động (A)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| A-01 | Mở URL | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-02 | Nhập | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-03 | Xóa ô | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-04 | Bấm, bấm đúp, chuột phải | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-05 | Hover | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-06 | Chọn dropdown | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-07 | Tick, radio | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-08 | Chọn ngày | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-09 | Nhấn phím | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-10 | Cuộn | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-11 | Upload file | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-12 | Tải lại, quay lại, tiến tới | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-13 | Tab, popup | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-14 | Hộp thoại trình duyệt | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-15 | Iframe | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-16 | Đổi phiên | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-17 | Xóa cookie/storage | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| A-18 | Chờ cố định (có cảnh báo) | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |

## Kiểm tra (B)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| B-01 | Hiển thị, tồn tại | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| B-02 | Trạng thái phần tử | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| B-03 | Text | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| B-04 | Giá trị ô | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| B-05 | So sánh số | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| B-06 | So sánh ngày | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| B-07 | Đếm phần tử | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| B-08 | Bảng theo dòng | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| B-09 | URL, tiêu đề | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| B-10 | Thông báo | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| B-11 | Kiểm tra cứng/mềm | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |

## Phần tử (C)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| C-01 | Nhiều chiến lược tìm phần tử | Màn Phần tử; ô Phần tử trong panel | Studio → tab Phần tử + Thư viện | M19-03, M21-02 | chưa | chưa |
| C-02 | Fingerprint phần tử | Không có giao diện | — | — | — | nền |
| C-03 | Định vị theo ngữ cảnh | Soạn test → panel thuộc tính | Studio → chi tiết bước (phải) | M19-02 | có | chưa |
| C-04 | Phần tử thứ N, đầu, cuối | Soạn test → panel thuộc tính | Studio → chi tiết bước (phải) | M19-02 | có | chưa |
| C-05 | ID động | Không có giao diện | — | — | — | nền |
| C-06 | Chỉ và tô sáng phần tử | Soạn test → panel thuộc tính | Studio → chi tiết bước (phải) | M19-02 | có | chưa |
| C-07 | Nâng cao: sửa bộ chọn | Soạn test → panel thuộc tính | Studio → chi tiết bước (phải) | M19-02 | có | chưa |

## Luồng (D)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| D-01 | Bước chung có tham số | Màn Phần tử → thư viện dùng chung | Thư viện (Bước chung, dùng chéo dự án) | M21-02 | chưa | chưa |
| D-02 | Chờ đến khi | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| D-03 | If/Else | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| D-04 | Lặp | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| D-05 | Cleanup luôn chạy | Soạn test → bảng bước | Studio → bảng bước | M19-01 | có | chưa |
| D-06 | Tắt bước, bỏ qua có điều kiện | Soạn test → panel thuộc tính | Studio → chi tiết bước (phải) | M19-02 | có | chưa |
| D-07 | Timeout từng bước | Soạn test → panel thuộc tính | Studio → chi tiết bước (phải) | M19-02 | có | chưa |

## Biến, phiên, API (E, F)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| E-01 | `{{biến}}` có gợi ý | Soạn test → tab Biến, ô gợi ý `{{` | Studio → bảng làm việc: Biến và bí mật; ƒx Chèn | M19-03 | có | chưa |
| E-02 | Phạm vi biến | Soạn test → tab Biến, ô gợi ý `{{` | Studio → bảng làm việc: Biến và bí mật; ƒx Chèn | M19-03 | có | chưa |
| E-03 | Dữ liệu Excel/CSV, bảng tay | Soạn test → tab Dữ liệu | Studio → bảng làm việc: Dữ liệu | M19-03 | chưa | chưa |
| E-04 | Lưu giá trị từ trang | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| E-05 | Sinh dữ liệu | Soạn test → tab Biến, ô gợi ý `{{` | Studio → bảng làm việc: Biến và bí mật; ƒx Chèn | M19-03 | có | chưa |
| E-06 | Biến ngày | Soạn test → tab Biến, ô gợi ý `{{` | Studio → bảng làm việc: Biến và bí mật; ƒx Chèn | M19-03 | có | chưa |
| E-07 | Biểu thức | Soạn test → tab Biến, ô gợi ý `{{` | Studio → bảng làm việc: Biến và bí mật; ƒx Chèn | M19-03 | có | chưa |
| E-08 | Bí mật được che | Soạn test → tab Biến, ô gợi ý `{{` | Studio → bảng làm việc: Biến và bí mật; ƒx Chèn | M19-03 | có | chưa |
| F-01 | Nhiều phiên | Soạn test → tab Phiên, nhãn phiên trên bước | Studio → cột Phiên, chi tiết bước | M19-03 | có | chưa |
| F-02 | Lưu và dùng lại đăng nhập | Soạn test → nút Ghi, thanh ghi | Studio → chế độ ghi | M20-02 | có | chưa |
| F-03 | Gọi API | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| F-04 | Lỗi console/network | Hộp thoại tùy chọn chạy | Hộp thoại chạy mới | M21-03 | chưa | chưa |

## Trình duyệt, chạy, kết quả (G, H, I)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| G-01 | Chọn trình duyệt | Màn Cài đặt | Cài đặt → Chung | M22-05 | chưa | chưa |
| G-03 | Kích thước màn hình, mobile | Hộp thoại tùy chọn chạy | Hộp thoại chạy mới | M21-03 | chưa | chưa |
| G-05 | Hiện/ẩn trình duyệt | Hộp thoại tùy chọn chạy | Hộp thoại chạy mới | M21-03 | chưa | chưa |
| G-06 | Proxy theo môi trường | Màn Môi trường → khối kết nối | Cài đặt → Môi trường | M22-07 | chưa | chưa |
| G-07 | SSH tunnel | Màn Môi trường → khối kết nối | Cài đặt → Môi trường | M22-07 | chưa | chưa |
| G-08 | Hướng dẫn VPN → SSH | Màn Môi trường → khối kết nối | Cài đặt → Môi trường | M22-07 | chưa | chưa |
| H-01 | Chạy test, bộ test, tag | Màn Test → bộ test (hộp thoại) | Sidebar bộ test + hộp thoại bộ test | M22-02, M21-03 | chưa | chưa |
| H-02 | Chọn môi trường | Hộp thoại tùy chọn chạy | Hộp thoại chạy mới | M21-03 | chưa | chưa |
| H-03 | Từng bước, breakpoint, từ bước X, chạy chậm | Màn Chạy | Chạy và sửa lỗi; chạy thử trong Studio | M21-01, M19-05 | chưa | chưa |
| H-04 | Dừng khi lỗi đầu tiên | Hộp thoại tùy chọn chạy | Hộp thoại chạy mới | M21-03 | chưa | chưa |
| I-01 | Trạng thái và thời gian từng bước | Màn Chạy/Kết quả của một lần chạy | Kết quả → mở một lần chạy | M21-04 | chưa | chưa |
| I-02 | Ảnh chụp khoanh đỏ | Màn Chạy/Kết quả của một lần chạy | Kết quả → mở một lần chạy | M21-04 | chưa | chưa |
| I-03 | Video, trace | Màn Chạy/Kết quả của một lần chạy | Kết quả → mở một lần chạy | M21-04 | chưa | chưa |
| I-04 | Lỗi tiếng Việt + gợi ý | Màn Chạy/Kết quả của một lần chạy | Kết quả → mở một lần chạy | M21-04 | chưa | chưa |
| I-05 | Báo cáo HTML | Kết quả → Xuất báo cáo | Báo cáo xuất ra (HTML, Excel, PDF) | M23-01b | chưa | chưa |

## Kho, ghi, mẫu (J, K, M, L)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| J-01 | Kho phần tử | Màn Phần tử; ô Phần tử trong panel | Studio → tab Phần tử + Thư viện | M19-03, M21-02 | chưa | chưa |
| J-02 | Tìm nơi dùng | Màn Phần tử; ô Phần tử trong panel | Studio → tab Phần tử + Thư viện | M19-03, M21-02 | chưa | chưa |
| J-03 | Xuất/nhập | Màn Test, sidebar → tạo/nhập/mẫu | Test → Tạo mới ▾ | M22-02 | có | chưa |
| J-04 | Nhân bản test/bước | Màn Test (cây) | Test: bảng cây | M22-01 | có | chưa |
| J-06 | Undo/redo | Soạn test → bảng bước | Studio → bảng bước | M19-01 | có | chưa |
| K-01 | Ghi thao tác | Soạn test → nút Ghi, thanh ghi | Studio → chế độ ghi | M20-02 | có | chưa |
| K-02 | Gộp thao tác thừa | Không có giao diện | — | — | — | nền |
| K-03 | Thanh công cụ nổi | Thanh nổi trên trình duyệt đang ghi | Thanh nổi giao diện mới | M20-07 | chưa | chưa |
| K-04 | Ghi chèn | Soạn test → nút Ghi, thanh ghi | Studio → chế độ ghi | M20-02 | có | chưa |
| K-05 | Mật khẩu → bí mật | Soạn test → nút Ghi, thanh ghi | Studio → chế độ ghi | M20-02 | có | chưa |
| M-01 | Gợi ý kiểm tra khi ghi | Soạn test → nút Ghi, thanh ghi | Studio → chế độ ghi | M20-02 | có | chưa |
| M-02 | Biến thành dữ liệu | Soạn test → menu ghi (…) | Studio → tab Dữ liệu / Biểu mẫu | M20-02, M20-03 | chưa | chưa |
| M-03 | Sinh biến thể từ form | Soạn test → menu ghi (…) | Studio → tab Dữ liệu / Biểu mẫu | M20-02, M20-03 | chưa | chưa |
| L-01 | Test mẫu | Chào mừng, tour, test mẫu | Giữ chỗ, giao diện mới | M23-01 | chưa | chưa |
| L-02 | Hướng dẫn lần đầu | Chào mừng, tour, test mẫu | Giữ chỗ, giao diện mới | M23-01 | chưa | chưa |
| L-03 | 8 bộ test mẫu theo loại | Chào mừng, tour, test mẫu | Giữ chỗ, giao diện mới | M23-01 | chưa | chưa |

## Dự án, sản phẩm, môi trường (O)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| O-01 | Cấp Sản phẩm | Màn Test (cây) | Test: bảng cây | M22-01 | có | chưa |
| O-02 | Ma trận Môi trường × Sản phẩm | Màn Môi trường | Cài đặt → Môi trường | M22-05 | chưa | chưa |
| O-03 | Loại và màu môi trường | Màn Môi trường | Cài đặt → Môi trường | M22-05 | chưa | chưa |
| O-04 | Kế thừa biến, giá trị hiệu lực | Soạn test → tab Biến, ô gợi ý `{{` | Studio → bảng làm việc: Biến và bí mật; ƒx Chèn | M19-03 | có | chưa |
| O-05 | Dữ liệu, tài khoản theo môi trường | Soạn test → tab Dữ liệu | Studio → bảng làm việc: Dữ liệu | M19-03 | chưa | chưa |
| O-06 | Giới hạn test theo môi trường | Soạn test → Lịch sử phiên bản, nút Chất lượng, nhãn, xuất | Studio | M20-05 | chưa | chưa |
| O-07 | Tài nguyên dùng chung nhiều cấp | Màn Phần tử → thư viện dùng chung | Thư viện (Bước chung, dùng chéo dự án) | M21-02 | chưa | chưa |
| O-08 | Chuyển dự án, tìm toàn workspace | Sidebar → chọn dự án, ⌘K | Sidebar → chọn dự án, ⌘K | M18-02, M22-06 | chưa | chưa |
| O-09 | Chạy ma trận | Hộp thoại tùy chọn chạy | Hộp thoại chạy mới | M21-03 | chưa | chưa |
| O-10 | Dashboard theo cấp | Màn Tổng quan | Kết quả → Tổng quan | M22-03 | chưa | chưa |
| O-11 | Mỗi dự án một thư mục | Sidebar → mở thư mục; hộp thoại xung đột, secret thiếu | Cài đặt → Dự án và nhóm; hộp thoại mới | M22-07 | chưa | chưa |
| O-12 | Tạo từ mẫu, nhân bản dự án | Màn Test, sidebar → tạo/nhập/mẫu | Test → Tạo mới ▾ | M22-02 | có | chưa |
| O-13 | Phiên bản sản phẩm, báo cáo release | Màn Đợt test | Kế hoạch → Đợt test | M22-04 | chưa | chưa |

## Sửa khi lỗi (FX)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| FX-01 | Tạm dừng khi lỗi | Màn Chạy → tạm dừng khi lỗi, panel sửa | Chạy và sửa lỗi | M21-01 | chưa | chưa |
| FX-02 | Sửa bước tại chỗ | Màn Chạy → tạm dừng khi lỗi, panel sửa | Chạy và sửa lỗi | M21-01 | chưa | chưa |
| FX-03 | Chọn lại phần tử trên trang | Màn Chạy → tạm dừng khi lỗi, panel sửa | Chạy và sửa lỗi | M21-01 | chưa | chưa |
| FX-04 | Chèn bước trước/sau, ghi tiếp | Màn Chạy → tạm dừng khi lỗi, panel sửa | Chạy và sửa lỗi | M21-01 | chưa | chưa |
| FX-05 | Thử lại, tiếp tục, bỏ qua, chạy đến bước | Màn Chạy → tạm dừng khi lỗi, panel sửa | Chạy và sửa lỗi | M21-01 | chưa | chưa |
| FX-06 | Sửa nhanh theo loại lỗi | Màn Chạy/Kết quả của một lần chạy | Kết quả → mở một lần chạy | M21-04 | chưa | chưa |
| FX-07 | Cập nhật kỳ vọng / báo bug | Màn Chạy → tạm dừng khi lỗi, panel sửa | Chạy và sửa lỗi | M21-01 | chưa | chưa |
| FX-08 | Phạm vi sửa | Màn Chạy → tạm dừng khi lỗi, panel sửa | Chạy và sửa lỗi | M21-01 | chưa | chưa |
| FX-09 | Sửa và chạy lại từ Kết quả | Màn Chạy/Kết quả của một lần chạy | Kết quả → mở một lần chạy | M21-04 | chưa | chưa |
| FX-10 | Sửa dữ liệu tại chỗ | Màn Chạy/Kết quả của một lần chạy | Kết quả → mở một lần chạy | M21-04 | chưa | chưa |
| FX-11 | Nhật ký sửa + Hoàn tác | Màn Chạy/Kết quả của một lần chạy | Kết quả → mở một lần chạy | M21-04 | chưa | chưa |
| FX-12 | Đề xuất sửa bằng AI | Kết quả / bước lỗi → nút Đề xuất sửa | Chạy và sửa lỗi → Đề xuất sửa | M21-04 | chưa | chưa |

## Biểu mẫu và độ phủ (R, CV)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| R-01 | Bảng đặc tả field | Màn Biểu mẫu | Studio → tab Biểu mẫu + Thư viện | M20-03, M21-02 | chưa | chưa |
| R-02 | Suy đặc tả từ form/OpenAPI | Màn Biểu mẫu | Studio → tab Biểu mẫu + Thư viện | M20-03, M21-02 | chưa | chưa |
| R-03 | Sinh test theo kỹ thuật chuẩn | Màn Biểu mẫu | Studio → tab Biểu mẫu + Thư viện | M20-03, M21-02 | chưa | chưa |
| R-04 | Bộ dữ liệu xấu | Màn Biểu mẫu | Studio → tab Biểu mẫu + Thư viện | M20-03, M21-02 | chưa | chưa |
| R-05 | Kiểm tra lỗi theo field | Màn Biểu mẫu | Studio → tab Biểu mẫu + Thư viện | M20-03, M21-02 | chưa | chưa |
| R-06 | Validate phía server | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| R-07 | Lưu rồi đọc lại | Màn Biểu mẫu | Studio → tab Biểu mẫu + Thư viện | M20-03, M21-02 | chưa | chưa |
| R-08 | Kiểm tra UI field | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| R-09 | Ma trận field × quy tắc | Màn Chạy/Kết quả của một lần chạy | Kết quả → mở một lần chạy | M21-04 | chưa | chưa |
| R-10 | Quy tắc và catalog thông báo | Màn Biểu mẫu | Studio → tab Biểu mẫu + Thư viện | M20-03, M21-02 | chưa | chưa |
| R-11 | Crawl toàn site | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| R-12 | Bảo mật cơ bản | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| R-13 | Back/Refresh | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| R-14 | Import đặc tả từ Excel | Màn Biểu mẫu | Studio → tab Biểu mẫu + Thư viện | M20-03, M21-02 | chưa | chưa |
| R-15 | Mẫu theo loại dự án | Màn Test, sidebar → tạo/nhập/mẫu | Test → Tạo mới ▾ | M22-02 | có | chưa |
| CV-01 | Nhãn kỹ thuật, đặc tính | Soạn test → Lịch sử phiên bản, nút Chất lượng, nhãn, xuất | Studio | M20-05 | chưa | chưa |
| CV-02 | Độ phủ trang | Màn Độ phủ | Kế hoạch → Độ phủ | M22-04 | chưa | chưa |
| CV-03 | Độ phủ phần tử | Màn Độ phủ | Kế hoạch → Độ phủ | M22-04 | chưa | chưa |
| CV-04 | Độ phủ checklist | Màn Độ phủ | Kế hoạch → Độ phủ | M22-04 | chưa | chưa |
| CV-05 | Độ phủ yêu cầu | Màn Độ phủ | Kế hoạch → Độ phủ | M22-04 | chưa | chưa |
| CV-07 | Lint chất lượng test | Soạn test → Lịch sử phiên bản, nút Chất lượng, nhãn, xuất | Studio | M20-05 | chưa | chưa |
| CV-08 | Nhắc sinh thêm case sau ghi | Soạn test → nút Ghi, thanh ghi | Studio → chế độ ghi | M20-02 | có | chưa |
| CV-09 | Điểm độ phủ, xu hướng | Màn Tổng quan | Kết quả → Tổng quan | M22-03 | chưa | chưa |

## Dữ liệu và bảng (P, Q)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| P-01 | Dataset lồng nhau | Soạn test → tab Dữ liệu | Studio → bảng làm việc: Dữ liệu | M19-03 | chưa | chưa |
| P-02 | Biến danh sách, object | Soạn test → tab Biến, ô gợi ý `{{` | Studio → bảng làm việc: Biến và bí mật; ƒx Chèn | M19-03 | có | chưa |
| P-03 | Thư viện công thức | Màn Công thức | Studio → tab Công thức + Thư viện | M19-04 | có | chưa |
| P-04 | So sánh số có sai lệch | Soạn test → panel thuộc tính | Studio → chi tiết bước (phải) | M19-02 | có | chưa |
| P-05 | Kỳ vọng 2 nguồn | Soạn test → panel thuộc tính | Studio → chi tiết bước (phải) | M19-02 | có | chưa |
| P-06 | So bảng theo khóa | Màn Chạy/Kết quả của một lần chạy | Kết quả → mở một lần chạy | M21-04 | chưa | chưa |
| P-07 | Hàm ngày nghiệp vụ | Màn Công thức | Studio → tab Công thức + Thư viện | M19-04 | có | chưa |
| P-08 | Sinh tổ hợp dữ liệu | Soạn test → tab Dữ liệu | Studio → bảng làm việc: Dữ liệu | M19-03 | chưa | chưa |
| P-09 | Sinh file upload | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| P-10 | Định dạng VN theo môi trường | Màn Môi trường | Cài đặt → Môi trường | M22-05 | chưa | chưa |
| Q-01 | Mọi dòng thỏa điều kiện | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Q-02 | Bảng được sắp xếp | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Q-03 | Duyệt mọi trang, khớp tổng | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Q-04 | Kiểm tra file tải về | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Q-05 | Thời gian phản hồi | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Q-07 | Đối chiếu UI = API = DB | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Q-08 | Thao tác lặp nhanh | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Q-09 | Ma trận phân quyền | Màn Phân quyền | Test → Tạo mới → Test phân quyền; ma trận ở Cài đặt | M22-02, M22-07 | chưa | chưa |
| Q-10 | Chuyển trạng thái | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |

## Web thực tế (V, Y, W)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| V-01 | Tab có tên | Soạn test → tab Phiên, nhãn phiên trên bước | Studio → cột Phiên, chi tiết bước | M19-03 | có | chưa |
| V-02 | Phạm vi khi mở tab | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| V-03 | So sánh 2 nơi | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| V-04 | Đồng bộ realtime | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| V-06 | So sánh 2 môi trường | Màn Lịch sử | Kết quả → Lịch sử, So sánh | M22-03 | chưa | chưa |
| V-07 | Điểm kiểm tra lan truyền | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Y-01 | Giả lập thời gian | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Y-02 | Giả lập mạng | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Y-03 | Quyền trình duyệt | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Y-04 | Clipboard | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Y-05 | Kiểm tra request | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Y-06 | SEO/meta | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Y-07 | Đa ngôn ngữ web cần test | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| Y-09 | Vỡ bố cục | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| W-01 | HTTP Basic/NTLM | Màn Môi trường → khối kết nối | Cài đặt → Môi trường | M22-07 | chưa | chưa |
| W-02 | Client certificate | Màn Môi trường → khối kết nối | Cài đặt → Môi trường | M22-07 | chưa | chưa |
| W-03 | Grid phức tạp | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| W-04 | Control phức tạp (cả khi ghi) | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| W-05 | Shadow DOM | Không có giao diện | — | — | — | nền |
| W-06 | Upload input ẩn, kéo thả | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| W-07 | In/PDF | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| W-08 | Session hết hạn | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| W-09 | Popup toàn cục | Màn Môi trường → khối kết nối | Cài đặt → Môi trường | M22-07 | chưa | chưa |
| W-10 | Môi trường được bảo vệ | Hộp thoại tùy chọn chạy | Hộp thoại chạy mới | M21-03 | chưa | chưa |

## Team và tích hợp (T, X)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| T-01 | Dự án dạng thư mục, Git, xung đột, khóa mềm | Sidebar → mở thư mục; hộp thoại xung đột, secret thiếu | Cài đặt → Dự án và nhóm; hộp thoại mới | M22-07 | chưa | chưa |
| T-02 | Đợt test | Màn Đợt test | Kế hoạch → Đợt test | M22-04 | chưa | chưa |
| T-03 | Case thủ công | Màn Case thủ công | Kế hoạch → Case thủ công | M22-04 | chưa | chưa |
| T-04 | Yêu cầu/ticket | Màn Độ phủ | Kế hoạch → Độ phủ | M22-04 | chưa | chưa |
| T-05 | Lịch sử phiên bản test | Soạn test → Lịch sử phiên bản, nút Chất lượng, nhãn, xuất | Studio | M20-05 | chưa | chưa |
| T-07 | Xu hướng, chập chờn, chậm nhất | Màn Tổng quan | Kết quả → Tổng quan | M22-03 | chưa | chưa |
| X-01 | Báo cáo Excel/PDF | Kết quả → Xuất báo cáo | Báo cáo xuất ra (HTML, Excel, PDF) | M23-01b | chưa | chưa |
| X-02 | Copy báo cáo bug, tạo issue | Màn Chạy/Kết quả của một lần chạy | Kết quả → mở một lần chạy | M21-04 | chưa | chưa |
| X-03 | Thông báo webhook/email | Cài đặt → Thông báo / công cụ lỗi | Cài đặt → Tích hợp | M22-05 | chưa | chưa |
| X-04 | CLI, lịch chạy, JUnit | Dòng lệnh `kiemi` | Giữ nguyên | — | — | nền |
| X-05 | Query DB + kết nối | Màn Môi trường → khối kết nối | Cài đặt → Môi trường | M22-07 | chưa | chưa |
| X-06 | Email/OTP | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| X-07 | Mock API | Soạn test → thêm bước, form tự sinh | Studio → Thêm bước ( / ), chi tiết bước | M19-02 | chưa | chưa |
| X-08 | Nhập case từ Excel | Màn Case thủ công | Kế hoạch → Case thủ công | M22-04 | chưa | chưa |

## Trợ lý AI (AI)

| ID | Tính năng | Chỗ hiện tại | Chỗ mới | Task | Mockup | Code |
|---|---|---|---|---|---|---|
| AI-01 | Cấu hình nhà cung cấp, khóa | Cài đặt → Trợ lý AI | Cài đặt → Trợ lý AI | M22-05 | chưa | chưa |
| AI-02 | Che dữ liệu, xem dữ liệu sẽ gửi | Panel Trợ lý (icon trên thanh trên) | Studio và mọi màn → "Trợ lý ⌘J" | M20-04 | có | chưa |
| AI-03 | Duyệt kết quả AI bằng diff | Panel Trợ lý (icon trên thanh trên) | Studio và mọi màn → "Trợ lý ⌘J" | M20-04 | có | chưa |
| AI-04 | Chi phí, giới hạn tháng | Cài đặt → Trợ lý AI | Cài đặt → Trợ lý AI | M22-05 | chưa | chưa |
| AI-05 | Mô tả → bước | Panel Trợ lý (icon trên thanh trên) | Studio và mọi màn → "Trợ lý ⌘J" | M20-04 | có | chưa |
| AI-06 | Tài liệu → test | Panel Trợ lý (icon trên thanh trên) | Studio và mọi màn → "Trợ lý ⌘J" | M20-04 | có | chưa |
| AI-08 | Gợi ý case nghiệp vụ | Panel Trợ lý (icon trên thanh trên) | Studio và mọi màn → "Trợ lý ⌘J" | M20-04 | có | chưa |
| AI-09 | Tự sửa selector | Kết quả / bước lỗi → nút Đề xuất sửa | Chạy và sửa lỗi → Đề xuất sửa | M21-04 | chưa | chưa |
| AI-10 | Phân loại nguyên nhân lỗi | Kết quả / bước lỗi → nút Đề xuất sửa | Chạy và sửa lỗi → Đề xuất sửa | M21-04 | chưa | chưa |
| AI-11 | Viết bug, tóm tắt lần chạy | Màn Chạy/Kết quả của một lần chạy | Kết quả → mở một lần chạy | M21-04 | chưa | chưa |
| AI-13 | Trợ lý chat | Panel Trợ lý (icon trên thanh trên) | Studio và mọi màn → "Trợ lý ⌘J" | M20-04 | có | chưa |
| AI-15 | Gói kiến thức | Không có giao diện | — | — | — | nền |
| AI-16 | Công cụ tra cứu dự án | Không có giao diện | — | — | — | nền |
| AI-17 | Ngữ cảnh trang đang mở | Panel Trợ lý (icon trên thanh trên) | Studio và mọi màn → "Trợ lý ⌘J" | M20-04 | có | chưa |
| AI-18 | Thiết kế test bằng hội thoại | Panel Trợ lý (icon trên thanh trên) | Studio và mọi màn → "Trợ lý ⌘J" | M20-04 | có | chưa |
| AI-19 | Gợi ý case còn thiếu | Panel Trợ lý (icon trên thanh trên) | Studio và mọi màn → "Trợ lý ⌘J" | M20-04 | có | chưa |
| AI-20 | Ghi chú dự án | Panel Trợ lý (icon trên thanh trên) | Studio và mọi màn → "Trợ lý ⌘J" | M20-04 | có | chưa |
| AI-21 | Hàng rào hành động, nhật ký | Panel Trợ lý (icon trên thanh trên) | Studio và mọi màn → "Trợ lý ⌘J" | M20-04 | có | chưa |

## File giao diện
Mọi `*.tsx` trong `apps/desktop/src/renderer/src` (trừ `components/ui/` và test). Thêm file mới thì thêm dòng.

| File | Task làm lại | Code |
|---|---|---|
| `App.tsx` | M18-02 | chưa |
| `main.tsx` | M18-02 | chưa |
| `components/app-sidebar.tsx` | M18-02 | chưa |
| `features/environments/environment-badge.tsx` | M18-02 | chưa |
| `features/run/step-status.tsx` | M18-03 | chưa |
| `components/empty-state.tsx` | M18-06 | chưa |
| `components/name-dialog.tsx` | M18-06 | chưa |
| `features/editor/editor-screen.tsx` | M19-01 | chưa |
| `features/editor/step-table.tsx` | M19-01 | chưa |
| `features/editor/step-sentence.tsx` | M19-01 | chưa |
| `features/editor/props-panel.tsx` | M19-02 | chưa |
| `features/editor/schema-form.tsx` | M19-02 | chưa |
| `features/editor/strategies-editor.tsx` | M19-02 | chưa |
| `features/editor/pick-context.tsx` | M19-02 | chưa |
| `features/editor/variable-input.tsx` | M19-02 | chưa |
| `features/editor/editor-tabs.tsx` | M19-03 | chưa |
| `features/editor/dataset-tree-view.tsx` | M19-03 | chưa |
| `features/editor/combinations-dialog.tsx` | M19-03 | chưa |
| `features/editor/effective-variables.tsx` | M19-03 | chưa |
| `features/editor/environment-rows.tsx` | M19-03 | chưa |
| `features/formulas/formulas-screen.tsx` | M19-04 | chưa |
| `features/run/editor-run-button.tsx` | M19-05 | chưa |
| `features/record/record-button.tsx` | M20-02 | chưa |
| `features/record/record-panel.tsx` | M20-02 | chưa |
| `features/record/more-menu.tsx` | M20-02 | chưa |
| `features/forms/forms-screen.tsx` | M20-03 | chưa |
| `features/forms/field-row.tsx` | M20-03 | chưa |
| `features/forms/generate-dialog.tsx` | M20-03 | chưa |
| `features/forms/infer-panel.tsx` | M20-03 | chưa |
| `features/forms/message-catalog.tsx` | M20-03 | chưa |
| `features/ai/chat-panel.tsx` | M20-04 | chưa |
| `features/editor/history-dialog.tsx` | M20-05 | chưa |
| `features/editor/quality-button.tsx` | M20-05 | chưa |
| `features/run/run-screen.tsx` | M21-01 | chưa |
| `features/run/fix-step-panel.tsx` | M21-01 | chưa |
| `features/elements/elements-screen.tsx` | M21-02 | chưa |
| `features/elements/shared-library.tsx` | M21-02 | chưa |
| `features/run/run-dialog.tsx` | M21-03 | chưa |
| `features/run/matrix-dialog.tsx` | M21-03 | chưa |
| `features/run/confirm-protected.tsx` | M21-03 | chưa |
| `features/tests/suite-dialog.tsx` | M21-03 | chưa |
| `features/run/form-matrix.tsx` | M21-04 | chưa |
| `features/run/table-diff-view.tsx` | M21-04 | chưa |
| `features/run/fix-row-panel.tsx` | M21-04 | chưa |
| `features/run/fix-log.tsx` | M21-04 | chưa |
| `features/run/quick-fixes.tsx` | M21-04 | chưa |
| `features/run/create-issue-button.tsx` | M21-04 | chưa |
| `features/ai/suggest-fix-button.tsx` | M21-04 | chưa |
| `features/tests/tests-screen.tsx` | M22-01, M22-02 | chưa |
| `features/dashboard/dashboard-screen.tsx` | M22-03 | chưa |
| `features/history/history-screen.tsx` | M22-03 | chưa |
| `features/history/compare-dialog.tsx` | M22-03 | chưa |
| `features/plans/plans-screen.tsx` | M22-04 | chưa |
| `features/manual/manual-screen.tsx` | M22-04 | chưa |
| `features/manual/import-panel.tsx` | M22-04 | chưa |
| `features/test-coverage/coverage-screen.tsx` | M22-04 | chưa |
| `features/test-coverage/elements-panel.tsx` | M22-04 | chưa |
| `features/test-coverage/requirements-panel.tsx` | M22-04 | chưa |
| `features/settings/settings-screen.tsx` | M22-05 | chưa |
| `features/environments/environments-screen.tsx` | M22-05 | chưa |
| `features/ai/ai-section.tsx` | M22-05 | chưa |
| `features/notify/notify-section.tsx` | M22-05 | chưa |
| `components/command-palette.tsx` | M22-06 | chưa |
| `features/permissions/permissions-screen.tsx` | M22-07 | chưa |
| `features/projects/folder-dialogs.tsx` | M22-07 | chưa |
| `features/environments/client-certs.tsx` | M22-07 | chưa |
| `features/environments/db-connections.tsx` | M22-07 | chưa |
| `features/environments/http-auth.tsx` | M22-07 | chưa |
| `features/environments/popup-rules.tsx` | M22-07 | chưa |
| `features/update/update-notice.tsx` | M22-07 | chưa |
| `features/update/update-section.tsx` | M22-07 | chưa |
| `components/mascot/mascot.tsx` | M23-01 | chưa |
| `features/onboarding/tour.tsx` | M23-01 | chưa |
| `features/onboarding/welcome-dialog.tsx` | M23-01 | chưa |

## Ngoài thư mục màn hình

| Phần | File | Task | Code |
|---|---|---|---|
| Thanh nổi, menu chỉ phần tử, tô sáng khi ghi | `packages/recorder/src/injected.ts` | M20-07 | chưa |
| Báo cáo HTML một lần chạy | `apps/desktop/src/renderer/src/features/run/report.ts` | M23-01b | chưa |
| Bảng trong báo cáo (Excel/PDF) | `apps/desktop/src/renderer/src/features/run/report-tables.ts` | M23-01b | chưa |
| Báo cáo đợt test / release | `apps/desktop/src/renderer/src/features/plans/plan-report.ts` | M23-01b | chưa |
| Báo cáo bug Markdown (chỉ chữ) | `apps/desktop/src/renderer/src/features/run/bug-report.ts` | M21-04 | chưa |
| Dựng file Excel/PDF ở main | `apps/desktop/src/main/api/routers/reports.ts` | M23-01b | chưa |
| Màn khởi động | `apps/desktop/src/renderer/index.html, apps/desktop/src/renderer/public/splash.css` | M23-01 | chưa |

## Thêm được khi đang ghi [K-07]

Mọi loại trong nhóm kiểm tra của registry (35), kèm bước lấy dữ liệu. **Mockup** = tên khung trong `docs/design/mockup/`. **Thử ngay** `không` = cần cả một lượt chạy (rời trang, tải file, đợi email, quét nhiều trang), mockup ghi rõ lý do; M20-01 phải xác nhận.

| Action | Nhóm trong "Thêm kiểm tra" | Mockup | Thử ngay | Code |
|---|---|---|---|---|
| `assertTabCount` | Trang và thông báo · Số tab đang mở | `RecordChecks` | có | chưa |
| `queryDb` | Request, API, CSDL · Hỏi cơ sở dữ liệu | `RecordChecks` | có | chưa |
| `assertRequest` | Request, API, CSDL · Request trang đã gửi | `RecordChecks` | có | chưa |
| `assertFieldUi` | Biểu mẫu · Giao diện của ô | `RecordChecks` | có | chưa |
| `assertTabOrder` | Biểu mẫu · Thứ tự phím Tab | `RecordChecks` | có | chưa |
| `assertLeaveWarning` | Biểu mẫu · Cảnh báo khi rời trang | `RecordChecks` | không | chưa |
| `timed` | Thời gian thực · Thời gian phản hồi | `RecordChecks` | không | chưa |
| `assertLayers` | Request, API, CSDL · Đối chiếu UI = API = DB | `RecordChecks` | có | chưa |
| `assertButtons` | Biểu mẫu · Nút theo trạng thái | `RecordChecks` | có | chưa |
| `crawl` | Cả trang web · Quét toàn site tìm lỗi | `RecordChecks` | không | chưa |
| `securityScan` | Cả trang web · Bảo mật cơ bản | `RecordChecks` | không | chưa |
| `assertSeo` | Trang và thông báo · SEO và thẻ meta | `RecordChecks` | có | chưa |
| `assertI18n` | Trang và thông báo · Bản dịch của trang | `RecordChecks` | có | chưa |
| `assertLayout` | Trang và thông báo · Vỡ bố cục | `RecordChecks` | không | chưa |
| `propagate` | Thời gian thực · Thay đổi lan tới nhiều nơi | `RecordChecks` | không | chưa |
| `download` | File và email · File tải về | `RecordChecks` | không | chưa |
| `printToFile` | File và email · In ra PDF | `RecordChecks` | không | chưa |
| `readMail` | File và email · Email và mã OTP | `RecordChecks` | không | chưa |
| `api` | Request, API, CSDL · Gọi API và kiểm tra | `RecordChecks` | có | chưa |
| `assertVisible` | Phần tử và chữ · Hiển thị | `RecordChecks` | có | chưa |
| `assertState` | Phần tử và chữ · Trạng thái | `RecordChecks` | có | chưa |
| `assertText` | Phần tử và chữ · Chữ | `RecordChecks` | có | chưa |
| `assertValue` | Phần tử và chữ · Giá trị ô nhập | `RecordChecks` | có | chưa |
| `assertNumber` | Số, ngày, tính toán · Số | `RecordChecks` | có | chưa |
| `assertDate` | Số, ngày, tính toán · Ngày | `RecordChecks` | có | chưa |
| `assertCount` | Phần tử và chữ · Số lượng phần tử | `RecordChecks` | có | chưa |
| `assertTable` | Bảng và danh sách · Một ô theo dòng | `RecordChecks` | có | chưa |
| `assertUrl` | Trang và thông báo · Địa chỉ trang | `RecordChecks` | có | chưa |
| `assertTitle` | Trang và thông báo · Tiêu đề trang | `RecordChecks` | có | chưa |
| `assertToast` | Trang và thông báo · Thông báo hiện ra | `RecordChecks` | có | chưa |
| `assertFieldError` | Biểu mẫu · Lỗi của ô nhập | `RecordChecks` | có | chưa |
| `assertFocus` | Phần tử và chữ · Con trỏ đang ở ô | `RecordChecks` | có | chưa |
| `assertVariable` | Số, ngày, tính toán · Giá trị biến | `RecordChecks` | có | chưa |
| `assertTableCompare` | Bảng và danh sách · Bảng khớp danh sách kỳ vọng | `RecordChecks` | có | chưa |
| `assertAllRows` | Bảng và danh sách · Mọi dòng thỏa điều kiện | `RecordChecks` | có | chưa |
| `assertSorted` | Bảng và danh sách · Đã sắp xếp | `RecordChecks` | có | chưa |
| `assertRowTotal` | Bảng và danh sách · Số dòng khớp tổng ghi trên trang | `RecordChecks` | có | chưa |
| `assertExpected` | Số, ngày, tính toán · Theo công thức hoặc Excel | `RecordChecks` | có | chưa |
| `assertSame` | Số, ngày, tính toán · So sánh giữa 2 nơi | `RecordChecks` | có | chưa |
| `assertLive` | Thời gian thực · Cập nhật tức thì | `RecordChecks` | không | chưa |
| `extract` | Lưu một giá trị | `RecordValues` | có | chưa |
| `extractTable` | Lưu danh sách / bảng | `RecordValues` | có | chưa |
| `generateFile` | Dữ liệu → tạo file tải lên (form chi tiết thuộc "Thêm bước", M17-02c) | `RecordValues` (nút) | không | chưa |
