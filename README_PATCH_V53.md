# PATCH v52 → v53

**Chỉ file code và test**, không chứa `Asset/`, `Data/` hoặc các JSON cấu hình.

Thành phần:
- `index.html` — thanh chỉnh và logic scale cho editor.
- `view/index.html` — cùng thanh chỉnh ở `/view`.
- `v29_data.js` — khôi phục scale riêng khi đổi Map/Level.
- `test_v53.cjs`, `README_V53.md`, `README_PATCH_V53.md`.

Giải nén patch vào thư mục WebBuildMap v52; giữ nguyên toàn bộ ảnh và file JSON đã cấu hình.
