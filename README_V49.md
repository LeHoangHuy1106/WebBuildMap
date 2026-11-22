# World Map Builder v49 — Main Character WITHOUT Levels + Visible Ground Shadow

## 1. Main Character không có Level

- Main Character là asset độc lập: một nhân vật có bộ animation Walk Up/Down/Right (Left lật Right) và Idle 4 hướng.
- Không có Level 1–5, không có gán frame theo Level. Chỉ có nhóm frame animation.
- Asset Browser luôn ẩn bộ chọn Level khi chọn `Main Character`, kể cả khi quay từ tab khác sang.
- Các thiết lập khác của Main v48 vẫn giữ nguyên.

## 2. Bóng của Main

- Bóng chân nằm sát mặt đất dưới Main và được vẽ trước sprite, trong Game Simulation, cả khi đứng và khi chạy.
- Bóng chân dùng gradient mờ dần, mặc định opacity 74% và width 84% chiều cao sprite.
- Bóng đổ hình nhân vật gọi chung `castFullSpriteShadow()` của mô phỏng thế giới (giống NPC). Bóng đổ tuân theo công tắc bóng chung và ngày đêm.
- Trong `Asset → Main Character → ⚙ Setting · Animation` có thêm Bật/tắt bóng, độ đậm và độ rộng bóng. Preview hiển thị bóng ngay.
- Setting được lưu tại `Asset_setup.json` → `mainCharacterSettings['MainCharacters/<id>'].shadow`.
- Dữ liệu v48 không có trường `shadow` sẽ được cấp mặc định an toàn, không làm mất frame, FPS, speed hoặc Sort Y đã lưu.

## 3. Cài bản vá

Giải nén `World_Map_Builder_v48_to_v49_Patch.zip` vào thư mục source v48 và ghi đè file code. Không xóa `Asset/` hoặc `Data/`. Sau đó tải lại editor qua local server bằng Ctrl+F5. Vào Setting Main, bấm Lưu Setting để lưu trường bóng mới.

## 4. Kiểm tra

- JS syntax của module và inline scripts hợp lệ.
- Test Node VM khẳng định Main không có trường Level, bóng chân được vẽ và các cấu hình cũ được giữ nguyên.
- Bài thử lifecycle v48 đã chạy đạt: mô phỏng Game tiếp tục dùng cùng thế giới xe/NPC.
- Chưa xác nhận trực quan UI từ trình duyệt thực tế của người dùng.
