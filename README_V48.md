# World Map Builder v48 — Game Simulation = Traffic World + Main Player

## Sửa lỗi Game Simulation thiếu xe/NPC

- v47 tắt `simMode` khi vào Game, làm xe, người đi bộ, đèn giao thông và weather animation ngừng chạy. v48 **giữ `simMode=true` khi Game chạy**.
- `renderWorldObjects()` ở cả `index.html` và `view/index.html` chèn Main vào đúng cùng danh sách Y-sort với House, Deco, Pedestrians, Bikes, Cars và Traffic Lights. Ngày đêm và thời tiết chạy bằng vòng mô phỏng cũ.
- Khi vào Game từ mô phỏng xe đang chạy: không khởi tạo lại xe, không xóa NPC, không reset đồng hồ giao thông.
- Khi vào Game từ editor: tự bật mô phỏng đầy đủ trước rồi mới tạo Main. Khi thoát, trở về editor. Trong `/view`, thoát Game trả về mô phỏng xe.
- **⚙ Điều khiển mô phỏng** trong Game HUD mở lại chính bảng điều khiển xe, NPC, thời gian, bóng và thời tiết. Có thể dùng cả trong `/view` và fullscreen. Khi Game pause, thế giới cũng pause.
- Click trên đường/vỉa hè vẫn có vòng marker và điều khiển Main như v47. Camera luôn khóa Main vào tâm, zoom được.

## Setting Main Character như cư dân

- Vào **Asset → Main Character → ⚙ Setting · Animation**.
- Có 7 nhóm kéo-thả PNG: `walk_up`, `walk_down`, `walk_right`, `idle_down`, `idle_up`, `idle_right`, `idle_left`. Hướng đi `left` lật ngang frame `right`, idle trái dùng sprite riêng.
- Kéo frame trong/cross nhóm đổi thứ tự/hướng, preview animation có tốc độ FPS chỉnh được.
- Điều chỉnh chiều cao, FPS đi, FPS idle, tốc độ đi và Sort Y (kéo chấm vàng trên preview).
- Lưu bằng **✓ Lưu Setting Main**, đồng bộ local và `Data/Asset_setup.json` qua `wm29AssetLocalPersist()`. Có thể dùng **File → Save Asset** để ghi thật.
- Setting lưu theo `mainCharacterSettings['MainCharacters/<id>']`, không thay sprite PNG, không đụng setting người đi bộ hoặc House.
- Mỗi Main có setting riêng, chọn nhân vật trước khi chơi sẽ tự đọc setting đó.

## Tương thích

- Dùng làm patch v47 → v48. KHÔNG chép đè `Asset/` hoặc `Data/` nếu đã có các thay đổi cục bộ trên máy.
- Đọc nguyên dữ liệu `Asset_setup.json`, `Map_setup.json`, `House_setup.json` cũ; không migration phá cấu trúc.
- Chạy bằng `START_EDITOR_WINDOWS.bat`; public read-only dùng `START_PUBLIC_VIEW_WINDOWS.bat` → `/view/`.
- `/view/` vẫn chặn chỉnh Map và mọi POST JSON (403).

## Kiểm tra đã thực hiện

- Syntax JavaScript mới và inline HTML cả editor lẫn `/view`.
- VM test: Game giữ xe/NPC trong live sim, vào/thoát editor, FPS và Sort Y riêng, camera và click marker.
- VM test: lưu 20 frame thành 7 nhóm + setting và bảo toàn cấu hình khác trong Asset Setup.
- HTTP test: public `/view` và script mới 200, trang editor và ghi JSON 403.
- Đối chiếu SHA256 1.039 file trong `Asset/` + `Data/` so với source v47, tất cả không thay đổi.

**Chưa có kiểm tra trực quan hoàn chỉnh trong trình duyệt thực tế với map của người dùng.** Chrome headless trong môi trường này bị chặn/hết thời gian chạy.
