# Danh mục Visual Assets v0.10

## Sprite game (41 PNG ở `assets/`)
- Máy bay người chơi: `plane_airliner`, `plane_prop`, `plane_jet`, `plane_heli`, `plane_biplane`, `plane_shuttle`.
- Vật cản trên trời: `enemy_plane`, `bird`, `balloon`, `cloud_storm`, `lightning`, `warning`.
- Vật phẩm và checkpoint: `star`, `flag_off`, `flag_on`, `cloud`, `deco_cloud`.
- Nhà ga và trạm: `airport_start`, `airport_end`, `launchpad`, `spaceport`.
- Hệ Mặt Trời / Ngân Hà / Vũ trụ: `asteroid`, `ufo`, `satellite`, `ion_cloud`, `laser`, `deco_nebula`, `space_dust`, `comet`, `alien_ship`, `space_probe`, `star_gate`, `black_hole`, `wormhole`.
- Bối cảnh: `bg_1` đến `bg_7` (1920×540).

## Icon giao diện (13 PNG ở `assets/ui/`)
`ui_play`, `ui_pause`, `ui_home`, `ui_settings`, `ui_trophy`, `ui_sound`, `ui_music`, `ui_help`, `ui_close`, `ui_star`, `ui_heart`, `ui_coin`, `ui_shield`.

## Tương thích
Giữ nguyên tên file. `sprites.js` tải sprite từ `assets/`; build script nhúng cả `assets/ui/` vào bản HTML độc lập và chép đầy đủ cấu trúc thư mục vào bản HTML thường.
