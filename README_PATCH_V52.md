# PATCH v51 → v52

Chỉ thay: `index.html`, `view/index.html`, `game_sim.js`, `editor_server.py`, README mới.

- Nhân vật Main và NPC tự thay đổi tỉ lệ 100% ↔ 95% dựa theo lề 20px ở cạnh có bit `0` trong road tile, kể cả tile đã xoay.
- Giữ nguyên dữ liệu và PNG, không thêm hay đổi format JSON.
- `/view` dùng cùng code mô phỏng đã cập nhật.
