# World Map Builder v47 — GAME SIZE, TAP MARKER & PUBLIC FULLSCREEN GAME

Bản v47 sửa trực tiếp trên v46, không thay đổi sprite hay dữ liệu đã lưu.

## 1. Main Character nhỏ hơn

- Chiều cao mặc định giảm từ 90 px xuống **38 px** ở zoom 100%.
- Thanh kích thước trong cửa sổ chọn nhân vật cho phép từ **18 đến 90 px**.
- Thanh **Chiều cao Main** trong Game HUD cho phép chỉnh ngay khi đang chơi, camera vẫn khóa Main ở tâm màn hình.

## 2. Chấm điểm đến có phản hồi

- Click lên ô đường, cầu, vỉa hè hợp lệ: xuất hiện dấu mục tiêu sáng có nhịp, hiển thị cho đến khi Main đi tới (sau đó mờ dần).
- Click lên sông hoặc ô không hợp lệ: hiện biểu tượng mục tiêu màu đỏ ngắn để xác nhận thao tác bị từ chối.
- Tín hiệu chỉ vẽ bằng Canvas, không lưu gì vào Map_setup hay House_setup.

## 3. Game trong /view và fullscreen

- Trong **/view/** có nút **🎮 Mô phỏng Game** cùng nút **⛶ Toàn màn hình**.
- Nếu đang ở full screen xem xe, có nút **🎮 Chơi Game** trực tiếp trên thanh HUD của fullscreen.
- Cửa sổ chọn nhân vật tự chuyển vào viewport khi ở fullscreen để luôn nhìn thấy được.
- Khi chuyển từ mô phỏng xe sang Game không tự đóng fullscreen.
- Game HUD hiển thị trong fullscreen, thay cho HUD điều khiển mô phỏng xe.
- Trong public viewer, thoát Game tự trở lại mô phỏng xe đã chạy trước đó.
- `/view` vẫn chỉ đọc: không được sửa Map, Asset hay ghi 3 file JSON.

## Sử dụng

Editor local: `START_EDITOR_WINDOWS.bat`, mặc định `http://127.0.0.1:8000/index.html`.

Public viewer: `START_PUBLIC_VIEW_WINDOWS.bat`, mặc định `http://localhost:8080/view/`.

Nếu đang có v46 đầy đủ, giải nén PATCH v46 → v47 vào thư mục WebBuildMap và ghi đè **code**, không xóa `Asset/` hoặc `Data/`.

## Kiểm tra

- Node.js check syntax cho JS mới và toàn bộ inline JS trong `index.html` + `view/index.html`.
- Unit smoke test: modal trong viewport fullscreen, Main 38px, marker đúng/sai, A*, camera, chỉnh kích thước tại HUD, trở về traffic trong `/view`.
- Public HTTP: `/view/` + `game_sim.js` + `/api/state` 200, `index.html` 403 và POST `api/save-json` 403.
- Chromium không truy cập được loopback trong môi trường kiểm thử (`ERR_BLOCKED_BY_ADMINISTRATOR`), nên chưa xác nhận trực quan sau sửa.
