# BẢN VÁ v50 → v51

Bản vá gồm `index.html`, `view/index.html`, `asset_settings.js`, `game_sim.js`, `contact_zones.js`, `editor_server.py`, README. **Không chứa Asset/ và Data/**.

- Giữ nguyên các JSON gốc và toàn bộ PNG.
- Vùng tiếp xúc lưu tại `Asset_setup.json.contactZones`, tách biệt các cài đặt đang có.
- Server public `/view` được cho phép tải `contact_zones.js` nhưng vẫn chặn POST /api/save-json và sửa editor.
