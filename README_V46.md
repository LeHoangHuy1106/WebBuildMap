# WORLD MAP BUILDER v46 — GAME SIMULATION / MAIN CHARACTER

## Thay đổi

- Thêm nút **🎮 Mô phỏng Game** cạnh nút **Mô phỏng xe** (hai chế độ riêng biệt).
- Khi vào Game Simulation, chọn Main Character ở popup, chỉnh kích thước (45–130 world px) và tốc độ (35–160 world px/s).
- Click một điểm đường/vỉa hè/cầu để Main đi tới. Đường đi trực tiếp nếu hợp lệ, nếu bị chặn thì tìm lối vòng bằng A* trên lưới; không đi xuyên sông, không đi ngoài tile.
- Camera khóa theo **tâm hình ảnh Main** (không phải bàn chân), dùng con lăn hoặc thanh **Camera zoom** để phóng to/thu nhỏ mà không lệch nhân vật khỏi giữa màn hình.
- Đi bộ: 5 frame up, 5 frame down, 5 frame right; left = lật ngang right. Idle: 2 frame front, 1 back, 1 right, 1 left.
- Vẽ Main chung pipeline Sort Y với House và Deco, căn điểm chân nhân vật tại vị trí world Y và vẽ bóng tiếp xúc nhẹ.
- Dừng, tiếp tục, thoát; khi thoát trở lại camera, zoom và map editor trước đó.
- Main Character là một loại asset trong Asset Library. Thêm folder con mới vào `Asset/Sprites/MainCharacters/<character_id>/` có **20 PNG hợp lệ** sẽ tự xuất hiện sau khi mở lại editor bằng BAT/server.
- Chế độ `/view` công khai vẫn chỉ đọc và giữ nút Game Simulation cho người xem, độc lập với mô phỏng xe.

## Bộ frame `main_sprites.zip` người dùng gửi

ZIP có 21 file, trong đó `main_008.png` chỉ có kích thước 1×2 pixel, được scanner bỏ qua.

| Animation | Tên file |
|---|---|
| Walk Up | `main_001.png` ... `main_005.png` |
| Walk Down | `main_006.png`, `007`, `009`, `010`, `011` |
| Walk Right | `main_012.png` ... `main_016.png` |
| Walk Left | Mirror từ Right |
| Idle Down | `main_017.png`, `main_018.png` |
| Idle Up | `main_019.png` |
| Idle Right | `main_020.png` |
| Idle Left | `main_021.png` |

Các ảnh vẫn lưu nguyên vẹn trong source, kể cả `main_008.png` để bảo tồn đầu vào của người dùng.

## Cách chơi thử

1. Chạy `START_EDITOR_WINDOWS.bat` (server 127.0.0.1:8000) và mở một Map đã có đường hoặc vỉa hè.
2. Bấm **🎮 Mô phỏng Game** trên thanh trên cùng.
3. Chọn nhân vật Main, chỉnh chiều cao và tốc độ (nếu cần), bấm **▶ Vào Game**.
4. Click một điểm hợp lệ trên bản đồ. Camera bám Main; Main hiện chính giữa. Con lăn hoặc thanh HUD thay đổi zoom.
5. Nhấn **Dừng tại đây**, **Tạm dừng**, hoặc **✕ Thoát** để trở về editor.

## Giới hạn của bản mô phỏng cơ chế

- Đây là **demo click-to-move** độc lập, không chạy hệ thống xe/NPC trong cùng Game Mode. Mô phỏng xe gốc vẫn là chế độ khác.
- Pathfinding coi các tile đường, cầu, vỉa hè là đi được; sông và ô trống bị chặn. Chưa có collision chi tiết theo hình dạng House/Deco hoặc lối đi riêng trong công trình.
- Không lưu vị trí Main vào Map/House JSON. Trở về editor không ghi đè bố cục.
- Để dùng `/view`, cần deploy code/assets/data và chạy `START_PUBLIC_VIEW_WINDOWS.bat`. Public server từ chối thao tác chỉnh sửa và ghi JSON.

## Bảo toàn dữ liệu v45

Các file hiện có thuộc `Asset/` và `Data/` từ ZIP gốc được giữ nguyên byte; chỉ bổ sung `Asset/Sprites/MainCharacters/main/` và code liên quan. Bản vá **không chứa** ba JSON trong `Data/`.
