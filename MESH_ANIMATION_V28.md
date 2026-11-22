# Thất Nghiệp Về Quê – 2D Mesh Animation v28

## Chạy

```bash
python scan_assets.py
python build_standalone.py
python -m http.server 8000
```

Mở `http://localhost:8000/` hoặc mở `standalone.html` offline.

## Chỉnh Mesh cho Deco

1. Chuyển **Asset → Deco**.
2. Nhấn **⚙ Settings** dưới sprite → **〰 Mesh Animation**.
3. Click lên ảnh để thêm **Control Point** hoặc kéo điểm đã có để đặt vị trí.
4. Mỗi điểm có 4 tham số: bán kính dao động, bán kính ảnh hưởng, tốc độ, random mượt. Chọn mật độ lưới 3×3 đến 7×7. Bật Preview để xem trực tiếp.
5. Nhấn **Lưu Mesh cho asset**. Cấu hình dùng chung mọi bản sao của sprite đó.
6. Để giữ source, **Xuất deco_mesh.json**, chép vào `Asset/Sprites/deco_mesh.json`, rồi chạy lại hai lệnh build.

### Tọa độ và công thức

- `x,y`: 0..1, tọa độ control point từ góc trên bên trái sprite.
- `radius`: số pixel nguồn tối đa điểm đi được quanh tâm ban đầu. Tọa độ random luôn nằm trong đĩa bán kính này.
- `influence`: vùng bán kính tác động lên các đỉnh lưới, tính bằng pixel nguồn.
- `speed`: hệ số tốc độ 0.1..4.
- `randomness`: 0..1. 0 là dao động tuần hoàn; 1 là random target + nội suy mượt; giá trị ở giữa kết hợp.
- Mỗi object có seed dựa trên ID của chính nó, giúp các cây cùng loại không lắc đồng bộ.
- Trọng số ảnh hưởng giảm theo khoảng cách; gần 22% đáy sprite triệt tiêu dịch chuyển để giữ chân vật thể.
- Giới hạn lệch đỉnh theo kích thước ô lưới để hạn chế tự giao tam giác.

### Phạm vi hoạt động và hiệu năng

- Chỉ các Deco thuộc ô `center ± 1` theo mỗi trục mới chuyển động, tổng cộng 9 ô. Trong Builder, `center = cam`. Khi nối game, gọi `window.tnvqPlayerWorldPosition = {x, y}` để đi theo tọa độ người chơi.
- Giới hạn 20 Deco có mesh được dựng mỗi khung hình; object vượt giới hạn vẽ ảnh bình thường. Có thể giảm `DECO_MESH_BUDGET` nếu thiết bị yếu.
- Mesh tính ở 24fps, rasterize bằng các tam giác Canvas 2D vào offscreen canvas có bộ nhớ đệm tối đa 32 đối tượng. Bản đồ có thể redraw 60fps nhưng dùng lại texture mesh ở các frame trung gian.
- Từ lưới 5×5: 36 đỉnh và 50 tam giác/sprite. Đây là **Canvas 2D** không phải **GPU vertex shader**. Nếu sau này số cây động quá lớn, nên chuyển mesh renderer sang WebGL.
- Không phát sinh ảnh spritesheet bổ sung. Độ phân giải nguồn vẫn quyết định độ sắc nét tối đa.

### Tương thích v27

- Không thay đổi file `decorations.json`, `houses.json`, `asset_sort_y.json` hoặc `deco_lights.json`.
- Mesh không di chuyển gốc object, chỉ kéo các điểm texture. Y-sort, lighting placement và các thiết lập bóng hoạt động như cũ. Bóng hiện là bóng silhouette từ sprite gốc, chưa deform theo mesh.

### Kiểm tra nhanh

- `tree_01` đã có sẵn 3 điểm ở tán. Trên bản đồ tạo 1 ô 305 và đặt `tree_01`, xem animation ngay khi ô ở gần tâm camera.
- Chỉnh radius về `0`: mesh phải đứng yên.
- Chuyển camera ra xa hơn 1 ô: mesh dừng, ảnh bình thường vẫn hiển thị.
- Tắt `Bật Mesh Animation`: sprite trở về nguyên trạng.
- Test max radius của một điểm: mọi chuyển động trong vòng tròn giới hạn.
