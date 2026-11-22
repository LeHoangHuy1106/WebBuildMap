# WORLD MAP BUILDER v51 — VÙNG TIẾP XÚC CHO MAIN CHARACTER

## Vùng tiếp xúc trên sprite, không phụ thuộc Sort Y hay bóng

- Deco: `Asset → Deco → ⚙ Setting` → `▣ Vùng tiếp xúc · Chặn Main`, chỉnh từng Level 1–5.
- Buildings (House): mở `House Interior & Night Light Editor`, chọn House rồi bấm `▣ Vùng tiếp xúc · Chặn Main`.
- Xe ô tô / xe máy: `Asset → Vehicles → Cars/Bikes → ⚙ Setting` → `▣ Vùng tiếp xúc · Chặn Main`. Cấu hình riêng cho Down/Right/Top. Left đối xứng từ Right.
- Mỗi vùng được kéo trực tiếp trên sprite; kéo bên trong để di chuyển, bốn góc để resize; cũng nhập X/Y/Rộng/Cao theo % ảnh được.
- Bật vùng tiếp xúc và bấm `✓ Lưu vùng tiếp xúc`. Chạy qua local server thì `Asset_setup.json` được tự đồng bộ. Dùng File → Save Asset để lưu thủ công khi cần.

## Khi chạy Game Simulation

- Vẫn giữ nguyên mô phỏng giao thông: ô tô, xe máy, NPC, thời tiết, ánh sáng, ngày đêm, House/Deco.
- Main không đi xuyên qua các **vùng tiếp xúc đã bật** trên House, Deco, xe máy/ô tô.
- Click điểm đến: tìm đường vòng bằng lưới A* 20px và kiểm tra va chạm trước từng bước. Nếu xe đang chạy chắn đường, Main tạm dừng và thử tìm đường mới.
- Không bổ sung va chạm giữa xe với xe; xe vẫn xuyên nhau như trước.
- Trong `/view`, người xem chơi Game Simulation với vùng cản đã lưu nhưng không thể sửa cấu hình.

## Định dạng lưu

`Data/Asset_setup.json` bổ sung khóa tùy chọn `contactZones`:

```json
{
  "contactZones": {
    "Deco/_flat/15.decor/Level_1": { "enabled": true, "x": 0.2, "y": 0.75, "w": 0.6, "h": 0.2 },
    "House/house_01": { "enabled": true, "x": 0.15, "y": 0.82, "w": 0.7, "h": 0.16 },
    "Vehicles/Cars/1.xe/right": { "enabled": true, "x": 0.1, "y": 0.62, "w": 0.8, "h": 0.3 }
  }
}
```

Các trường `x`, `y`, `w`, `h` tính theo tỷ lệ 0–1 của PNG (từ trái sang phải, trên xuống dưới). Những asset chưa bật hoặc chưa setting không tự sinh vùng cản. Không sửa cấu trúc thư mục hay các setting hiện có.

## Cập nhật

Dùng bản vá v50 → v51, giải nén vào thư mục WebBuildMap hiện tại. Chỉ ghi đè code, không xóa Asset/ hoặc Data/. Khởi động START_EDITOR_WINDOWS.bat và Ctrl+F5.
