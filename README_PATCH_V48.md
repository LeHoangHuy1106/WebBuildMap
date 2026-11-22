# Patch v47 → v48

Giải nén patch vào thư mục `WebBuildMap` v47 đang dùng, chọn ghi đè code. Không xóa, di chuyển hoặc ghi đè `Asset/` và `Data/`.

File code được thay: `index.html`, `view/index.html`, `game_sim.js`, `editor_server.py`, `build_standalone.py`.
File code mới: `main_character_settings.js`.

Mở lại bằng `START_EDITOR_WINDOWS.bat` và tải mới trang (`Ctrl+F5`). Để công khai `/view`, chạy `START_PUBLIC_VIEW_WINDOWS.bat` và chỉ expose cổng viewer, không expose cổng editor.

Trong **Asset → Main Character**, bấm `⚙ Setting · Animation`, kéo-thả frame trong 7 nhóm. Bấm `✓ Lưu Setting Main`, rồi **File → Save Asset** khi cần ghi JSON.

Trong **🎮 Mô phỏng Game**, xe, NPC, công trình, Deco, ngày đêm, thời tiết chạy y như mô phỏng xe. Chọn `⚙ Điều khiển mô phỏng` để thay các thông số trong Game hoặc ở Full View.
