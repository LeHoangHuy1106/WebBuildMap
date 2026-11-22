# Patch World Map Builder v46 → v47

Copy các file trong ZIP vào thư mục WebBuildMap hiện tại, ghi đè khi Windows hỏi. Không xóa hay thay thế `Asset/` và `Data/`.

Các file thay đổi:
- `index.html`: giao diện Game HUD, marker render hook, fullscreen transition
- `game_sim.js`: Main nhỏ, dấu click, fullscreen modal, viewer traffic restore
- `view/index.html`: bản public viewer mới tương ứng
- `README_V47.md`: hướng dẫn và kiểm thử

Chạy `START_EDITOR_WINDOWS.bat` (editor) hoặc `START_PUBLIC_VIEW_WINDOWS.bat` (viewer). Nhấn Ctrl+F5 nếu trình duyệt còn cache code cũ.
