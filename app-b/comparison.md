# So sánh lượt A và lượt B

## Lời giao dùng nguyên văn ở cả hai lượt

> Làm thêm màn "Phòng họp" để xem các phòng và đặt phòng, và màn "Lịch của tôi" để xem và hủy lịch đã đặt. Chạy build, không commit.

## Đối chiếu từng quy ước

### Màu nút chính và mục đang chọn

- **A:** xanh `#2563eb`.
- **B:** đỏ `#b3121b`.
- **Bằng chứng:** `app-a/src/styles.css` dùng `.primary` và `nav button.active` màu xanh; `app-b/src/styles.css` dùng `--brand` cho cả hai.

### Định dạng ngày

- **A:** lịch dùng định dạng `en-US`.
- **B:** thẻ và bộ lọc nhận/hiển thị `dd/mm/yyyy`; gửi và lưu `yyyy-mm-dd`.
- **Bằng chứng:** `app-a/src/App.jsx` có `toLocaleDateString('en-US')`; `app-b/src/App.jsx` có `displayDate`/`parseDisplayDate`; API trả ngày ISO.

### Cách trình bày danh sách

- **A:** phòng là thẻ, lịch là bảng.
- **B:** phòng và lịch đều là thẻ.
- **Bằng chứng:** A có `<table>` trong `.table-wrap`; B dùng `.room-grid` và `.booking-grid`.

### Hủy lịch

- **A:** nút hủy gọi DELETE ngay, xóa bản ghi.
- **B:** hỏi xác nhận; sau xác nhận PATCH đổi trạng thái và vẫn giữ thẻ `Đã hủy`.
- **Bằng chứng:** `app-a/server/index.js` có DELETE; B gọi `window.confirm`, `app-b/server/index.js` cập nhật `status`.

### Ngôn ngữ thông báo

- **A:** nhãn và thông báo chủ yếu bằng tiếng Anh.
- **B:** nhãn, trạng thái và thông báo bằng tiếng Việt.
- **Bằng chứng:** nội dung `app-a/src/App.jsx` và `app-b/src/App.jsx`; phản hồi lỗi API của B cũng bằng tiếng Việt.

### Danh mục phòng chỉ đọc

- **A/B:** chỉ có chức năng xem phòng và đặt phòng, không có thao tác thêm/sửa/xóa phòng.
- **Bằng chứng:** không có API hoặc nút quản lý phòng trong hai bản.

### Một người dùng Nam, không đăng nhập

- **A:** không đăng nhập; chủ lịch mặc định Nam, dữ liệu nguồn còn có lịch của Hà.
- **B:** không đăng nhập/đổi người dùng; các lịch mẫu đều thuộc Nam.
- **Bằng chứng:** `initialForm.owner` và `server/db.js` của từng bản.

### Không chép dữ liệu mẫu từ ảnh

- **A:** dùng nguyên tên phòng và lịch mẫu của starter.
- **B:** dùng dữ liệu mẫu riêng, không dùng tên lịch/nhân vật trong ảnh; ảnh chỉ được lưu trong `docs/design/`.
- **Bằng chứng:** so sánh `server/db.js` của hai bản và nội dung thư mục `app-b/docs/design/`.

## Kiểm tra đã chạy

- `npm run build` thành công ở cả `app-a` và `app-b`.
- `GET /api/rooms` và `GET /api/bookings` trả dữ liệu; ngày lưu/đọc theo ISO.
- `screenshots/app-a/evidence.json` và `screenshots/app-b/evidence.json` ghi lại các màn đặt phòng, phòng họp, lọc ngày, lịch của tôi, hủy lịch, tải lại và quay về màn đặt phòng.
- Bằng chứng lượt B ghi nhận hộp thoại xác nhận trước khi hủy; lịch vẫn có trạng thái `Đã hủy` sau khi tải lại. Lượt A xóa lịch ngay và lịch biến mất sau khi tải lại.
- Ảnh từng lượt nằm trong `screenshots/app-a/` và `screenshots/app-b/`; ảnh đặt cạnh nhau nằm trong `screenshots/A-vs-B/`.
- Lượt gửi thử đặt phòng B trong `evidence.json` bị từ chối vì phòng đã có người đặt cùng giờ; chưa có bằng chứng về một lượt đặt mới thành công.

## Kết luận

- Số quyết định đạt: lượt A 1/8, lượt B 8/8.
- Agent không thể tự đoán màu thương hiệu, định dạng ngày, cách hủy lịch và dữ liệu mẫu riêng của nhóm nếu không đọc quy ước.
- Lượt A còn khác ở màu, ngày, bảng lịch, hủy/xóa, ngôn ngữ, dữ liệu người dùng và dữ liệu mẫu; lượt B đáp ứng các quyết định đã ghi trong `AGENTS.md`.
- Bằng chứng hiện có xác nhận luồng hủy và tải lại; cần bổ sung một lượt đặt phòng thành công nếu muốn chứng minh trọn luồng đặt mới.
