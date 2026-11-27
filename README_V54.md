# World Map Builder v54 — Biên vỉa hè tùy chỉnh và sửa lỗi khôi phục scale

## Điểm mới
- Trong **⚙ Điều khiển mô phỏng → 🚶 Người đi bộ** có thanh **↔ Độ rộng biên vỉa hè mỗi cạnh**.
- Chỉnh từ **0–30px**, bước 1px, mặc định **5px** trên một tile **120×120px**. Mỗi cạnh có bit **0** tạo vùng lề; bit **1** là hướng lưu thông. Không cộng gộp bốn cạnh thành một chiều rộng duy nhất.
- Tiếp tục giữ thanh **Kích thước khi xuống mặt đường** 50–100%, mặc định **85%**.
- Cả Main và NPC xác định vùng dựa trên **điểm chạm chân**, xét bốn cạnh **sau khi xoay tile**.
- Sửa lỗi lưu trạng thái scale: khi chân đã trên dải lề hoặc tile vỉa hè, hệ thống **trả về đúng 100%**, kể cả khi nhân vật dừng tại vị trí đó. Bóng/Sort Y/camera dùng tỷ lệ đúng.
- Không thay đổi vận tốc, kích thước xe, bản đồ, House/Deco, vùng tiếp xúc hay dữ liệu Asset cũ.

## Lưu dữ liệu
- Thêm thuộc tính `simulation.roadCurbWidth` vào bản ghi Map (ví dụ `5`) trong `Data/Map_setup.json`. Dữ liệu cũ không có key này dùng mặc định 5px.
- Không cần migration Asset_setup hoặc House_setup. Tỷ lệ cũ `roadCharacterScale` được giữ lại.
- Public `/view` có cùng thanh, vẫn chỉ đọc ở server; người xem chỉnh local riêng.

## Cập nhật
Giải nén patch v53→v54 vào source hiện có, ghi đè code, giữ nguyên thư mục `Asset/` và `Data/`, sau đó Ctrl+F5.

## Kiểm tra
Chạy `node test_v54.cjs` để kiểm tra hàm đo biên, scale, trạng thái đứng yên, xoay tile, UI, Map persistence và View.
