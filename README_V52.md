# WORLD MAP BUILDER v52 — Hiệu ứng bước xuống mặt đường

## Quy tắc mới
- Mỗi tile đường rộng **120 đơn vị world (px)**, chia bốn cạnh N/E/S/W có bit `0` hoặc `1` trong sơ đồ kết nối đường.
- Mỗi **cạnh bit 0** có dải vỉa hè/biên rộng **20 world px** phía trong tile. Có thể có 1, 2 hoặc 3 cạnh bit 0.
- Điểm **tiếp xúc chân** của Main Character hoặc NPC đi bộ nằm trên dải biên 20px thì kích thước **100%**.
- Điểm chân ở phần đường lưu thông thì nhân vật hiển thị **95%**.
- Khi chuyển vùng, scale đổi mượt, không giật hình; vẽ nhân vật neo ở chân và cập nhật bóng/Sort Y tương ứng.
- Cạnh bit 0 được tính **sau rotation 0/90/180/270°** bằng `baseDirs(tile)`, không phụ thuộc vào tên file ảnh.
- Trên các tile vỉa hè thông thường/đất/cầu, nhân vật **100%**. Các tile đường 4 cạnh `1` không có lề nên toàn bộ mặt đường là **95%**.
- Chỉ **Main Character và bot đi bộ (Pedestrians)** áp dụng. Không co ô tô, xe máy, công trình, Deco.
- Không thay đổi pathfinding, cách người đi bộ băng đường, tốc độ chạy/đi bộ, logic va chạm hay bất kỳ asset nào.

## Triển khai
- Thuộc tính `groundScale` của mỗi bot/Main được khởi tạo theo vị trí chân và cập nhật trong mỗi tick mô phỏng.
- Core hàm `wm52RoadSurfaceScaleAt(worldX,worldY)` tính vùng đứng từ tile và cạnh 0/1, `wm52ApproachGroundScale` làm mượt chuyển động.
- Game Simulation và traffic sim chia sẻ cùng logic trong cả editor và `/view`.
- Hiệu ứng chỉ là **visual scale**, không phải thay đổi kích thước vùng cản tiếp xúc (collision zone) đã vẽ ở v51.

## Bảo toàn dữ liệu
Bản vá chỉ có code + README. **Không ghi đè** `Asset/`, `Data/`, hoặc `Asset_setup.json`, `Map_setup.json`, `House_setup.json`.

## Cài đặt
Giải nén `World_Map_Builder_v51_to_v52_Patch.zip` vào thư mục `WebBuildMap`, ghi đè code rồi chạy `START_EDITOR_WINDOWS.bat` và `Ctrl+F5`.
