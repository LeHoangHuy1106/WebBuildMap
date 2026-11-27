# World Map Builder v53 — Tùy chỉnh kích thước nhân vật trên mặt đường

## Thay đổi từ v52

- Thay tỷ lệ cố định 95% bằng thanh trượt **👣 Kích thước khi xuống mặt đường** trong **⚙ Điều khiển mô phỏng → 🚶 Người đi bộ**.
- Có thể chỉnh từ **50% đến 100%**, bước 1%; mặc định **85%** để thấy rõ việc bước xuống mặt đường.
- Điểm chạm chân nằm trong dải **biên/vỉa hè 20px** của cạnh có mã `0`: giữ nguyên **100%**.
- Trên mặt đường lưu thông: sử dụng tỷ lệ đặt bằng thanh trượt. Nhận diện đúng biên sau khi xoay tile.
- Main Character và NPC đi bộ dùng chung tỷ lệ; hình ảnh và bóng đổ vẫn neo chân, chuyển mượt.
- Xe máy, ô tô, Deco, Buildings, đường đi và vùng tiếp xúc không bị thay đổi.

## Dữ liệu

- Lưu tỷ lệ trong `Map_setup.json` tại `maps[mapId].simulation.roadCharacterScale` (giá trị nguyên phần trăm, ví dụ `85`).
- LocalStorage/Map export-import cũng sử dụng `simulation.roadCharacterScale`.
- Map cũ không có thuộc tính này được mặc định **85%**, không cần migration JSON.
- Người xem trên `/view` cũng có thanh trượt, thao tác chỉ ảnh hưởng chế độ xem của họ, không được phép ghi vào file JSON trên server.

## Cài đặt

Giải nén patch v52→v53 vào thư mục `WebBuildMap` đang chạy và ghi đè code, **không xóa hoặc thay `Asset/`, `Data/`**. Mở bằng `START_EDITOR_WINDOWS.bat`, sau đó Ctrl+F5.

## Kiểm thử

Chạy `node test_v53.cjs` để kiểm thử helper nhận diện lề, các mức scale, góc xoay, nội dung UI, lưu/nạp và `/view`.
