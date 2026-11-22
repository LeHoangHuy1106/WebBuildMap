# World Map Builder v45

Gốc: WebBuildMap.zip của người dùng. Giữ nguyên toàn bộ Asset/ và Data/ (1.018 file, đối chiếu CRC). Không kèm .git, cache Python và standalone.html cũ. Có thể tạo lại standalone bằng python build_standalone.py; chế độ public cần dùng source HTTP.

## Editor
- Chạy START_EDITOR_WINDOWS.bat, mở http://127.0.0.1:8000/index.html. Không mở index trực tiếp nếu cần tự nhận asset và Save JSON.
- Buildings → Houses / Doors → mở thư mục Level → kéo card vào nút Level đích, hoặc chọn Level trong dropdown mỗi card. Level gốc và ID không đổi; không di chuyển PNG vật lý. Thư mục chung Constructions/Houses và Constructions/ClosedDoors hỗ trợ thêm mẫu mới chưa phân loại (Level 0).
- Deco → mở Chưa phân nhóm → + Nhóm → nhập tên → kéo nguyên card (cả 5 PNG) vào folder đích. Folder có thể mở bằng click; card có dropdown chuyển nhóm thay thế. Mỗi trang tối đa 24 bộ. Nhóm UI độc lập với group nhận dạng vật lý, lưu trong Asset_setup.decoLibrary, nên Sort Y, mask, mesh, lights, frame mappings giữ nguyên khóa. Các file Deco/<asset>/5 PNG được scanner gom đúng đủ 5 frame, mặc định thứ tự tự nhiên; có thể sửa thứ tự trong Setting.
- Save Asset để lưu phân nhóm vào Data/Asset_setup.json; Save Map + Save House để xuất bản mô phỏng.
- Interior không đổi, vẫn theo Level và ngành.

## Public viewer
- Chạy START_PUBLIC_VIEW_WINDOWS.bat hoặc `python editor_server.py --public --port 8080`. Mở http://localhost:8080/view/.
- Public server chỉ phục vụ viewer và asset/data cần thiết, chặn editor và API ghi JSON. Không expose cổng editor 8000 ra internet. Khi deploy dùng reverse proxy HTTPS tới public port 8080. Có thể dùng static hosting cho view/index.html (đường dẫn /view/), tải manifest và Data đã lưu; lưu ý static hosting toàn bộ source sẽ cho phép đọc editor code/JSON nhưng không có API ghi.
- Khách tự thay thông số mô phỏng trong phiên xem, không lưu JSON hoặc localStorage editor. Mỗi khách chạy mô phỏng riêng trên trình duyệt, không đồng bộ thời gian thực.
- ZIP gốc có Map_setup.maps và House_setup.houses rỗng. Cần Save Map, Save House trên máy có map thật trước khi mở viewer. Asset_setup gốc có 21 houseConfigs, một record calibrated=true. Các cấu hình chưa xuất từ localStorage không nằm trong ZIP; cần Save Asset trong editor cũ trước nếu muốn chuyển máy. Không thể phục hồi setting chưa có trong ZIP.

## Kiểm tra
- Scanner: 113 bộ Deco đủ 5 PNG; 81 houses; 55 doors; 28 interiors; 21 bikes; 16 cars.
- Toàn bộ 1.018 file Asset/Data trùng CRC với ZIP gốc.
- HTTP public /view/ 200; /index.html và POST /api/save-json 403.
- JavaScript syntax check. Browser Chromium bị policy chặn điều hướng, chưa kiểm thử trực quan drag/drop hay chạy map thực.
