# WORLD MAP BUILDER v50 — SỬA ASSET LIBRARY MAIN CHARACTER

## Nguyên nhân lỗi trong v49

- `game_sim.js` gọi `$('gameFullscreen').onclick` nhưng `index.html` không có phần tử `gameFullscreen`. JavaScript ném TypeError và dừng thực thi script trước khi đăng ký phần xử lý Main Character trong Asset Library.
- Nhánh `renderAssetBrowser` mặc định không xử lý `mainCharacters`, khiến màn hình hiện `undefined · Level 4 · 0 sprite` khi chọn tab Main.

## Đã sửa

1. Chỉ đăng ký sự kiện `gameFullscreen` nếu nút thật sự tồn tại. Không còn lỗi runtime làm mất phần đăng ký Game UI.
2. `renderAssetBrowser` trong HTML gốc xử lý trực tiếp `mainCharacters`. Kể cả khi script game chưa tải xong, vẫn hiển thị danh sách Main đúng, không rơi vào nhánh Level.
3. Tab Main hiển thị từng Main Character có 20 frame; hai nút `⚙ Setting · Animation` và `🎮 Chơi bằng nhân vật này`.
4. Main Character vẫn không phân Level. Giữ nguyên tất cả setting FPS, Sort Y, bóng, kích thước, tốc độ và cách gán frame v49.
5. Cache-bust `wm45_library.js`, `main_character_settings.js`, `game_sim.js` bằng `?v=50` để tránh bản JavaScript cũ trong Chrome.
6. Cập nhật cả `index.html` và `view/index.html`.

## Cài đặt

Giải nén patch v49 → v50 vào thư mục WebBuildMap hiện tại, ghi đè các file code. Không xóa hay thay đổi `Asset/`, `Data/` hoặc các file đã setting. Mở editor bằng START_EDITOR_WINDOWS.bat và Ctrl+F5.

## Kiểm thử

- Node: cú pháp JavaScript toàn bộ code mới.
- Chromium: 5 tab thư viện, Main 20 frame, Setting Modal, chọn Main vào Game, không có lỗi JavaScript.
- Đối chiếu: toàn bộ các file hiện hữu dưới Asset/ và Data/ giữ nguyên bytes so với source v49.
