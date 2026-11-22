# PATCH World Map Builder v45 → v46

Giải nén ZIP ngay tại thư mục `WebBuildMap` hiện hành và chọn ghi đè code.

Patch chứa các file cập nhật:
- `index.html`, `view/index.html`, `game_sim.js`, `deco_editor.js`
- `scan_assets.py`, `editor_server.py`, `build_standalone.py`
- `asset_manifest.js`, `asset_manifest.json` (manifest tham chiếu theo source gốc; server tự scan mỗi lần mở)
- `Asset/Sprites/MainCharacters/main/*.png` (21 PNG người dùng gửi)
- `README_V46.md`, `README_PATCH_V46.md`

**Không xóa/ghi đè `Data/`, không chạm 3 JSON gốc, không thay đổi ảnh Deco, House, Door, xe và NPC.**

Chạy `START_EDITOR_WINDOWS.bat`, không nhấp đúp `index.html` nếu muốn auto-scan folder assets.
