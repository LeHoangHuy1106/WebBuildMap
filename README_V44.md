# World Map Builder v44 — House Level Settings

- House Interior & Night Light Editor có bộ chọn Level 1–5 và danh sách House theo level, độc lập với Map Level. Khi mở từ thẻ Asset hoặc nhà trên Map, chọn đúng level và mẫu đang chỉnh.
- Level chưa có ảnh hiển thị thông báo thiếu PNG, không âm thầm chuyển sang nhà ở level khác.
- Tên PNG trùng giữa các level không còn trỏ nhầm nhà: ID nội bộ có level với tên không theo chuẩn house_0N_*. ID chuẩn cũ được giữ nguyên.
- House_setup được đọc bằng ID và level để chuyển tham chiếu cũ. Mask, đèn, bóng chân và Sort Y cũ được giữ; cấu hình legacy trùng tên từng dùng chung sẽ làm giá trị khởi tạo cho các level chưa có cấu hình riêng. Cần kiểm tra lại vùng mask nếu ảnh giữa các level khác nhau.
- Không thay đổi gameplay, xe, Deco hoặc ảnh PNG.

Cập nhật: sao lưu dự án v43, giải nén patch tại thư mục chứa index.html và ghi đè code. Giữ nguyên Asset/ và Data/. Chạy START_EDITOR_WINDOWS.bat để đọc asset local hoặc OPEN_EDITOR_FILE_WINDOWS.bat để cập nhật manifest khi mở file HTML. Nút File → Save Asset và Save House ghi các cấu hình mới khi cần.

Kiểm thử: Chromium, 5 mẫu thử cùng tên thuộc 5 level; mở Level 3, chuyển Level 5, kiểm tra ánh xạ dữ liệu cũ và cấu hình khác nhau giữa Level 2/5; không có pageerror. Source mẫu gốc chỉ chứa House Level 4, các mẫu thử không được đóng gói.
