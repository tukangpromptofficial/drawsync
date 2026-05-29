# Project #010 — DrawSync (Realtime Collab Canvas)

## Hook (3s)
"Chatbot lain cuma bisa kasih kode collab whiteboard. OPENCLAW langsung deploy server + buka di browser, real-time sync."

## Beat-by-beat (TikTok 30-45s)
1. **Face camera (3s)** — "Whiteboard kayak Figma / Jamboard, bayar bulanan? Bikin sendiri pake OPENCLAW."
2. **Flip ke layar (5s)** — Tunjuk satu prompt singkat: "Bikin collab drawing board real-time, Node.js + WebSocket." OPENCLAW generate + jalanin server.
3. **Demo split-screen (10s)** — Buka 2 browser window side-by-side via Tailscale link. Gambar di window 1, line muncul live di window 2. Ganti warna, gambar lagi.
4. **Show peer counter (3s)** — Header nunjukin `peers: 2`. Buka tab ke-3 di HP → `peers: 3`. Semua sync.
5. **Clear test (3s)** — Pencet Clear di satu device, canvas kosong di semua device.
6. **Outro (5s)** — "Zero hosting cost. Share Tailscale link, kerja bareng. Code di repo, link di bio."

## Caption (Indo + EN mix, no "AI" word)
> Bikin Figma whiteboard sendiri pake OPENCLAW.
> Real-time collab canvas — Node.js + WebSocket — di-deploy live di Mac mini, share via Tailscale.
> Chatbot lain cuma kasih kode. OPENCLAW jalanin, demo, share link — semua otomatis.
> Repo + Tailscale link di komen. #openclaw #buildinpublic #nodejs

## Tech specs
- **Stack:** Node.js 22 + `ws` 8.x (zero other deps)
- **Single file backend:** `server.js` — HTTP serves `index.html`, WebSocket broadcasts strokes + replay buffer
- **Frontend:** vanilla HTML5 canvas, touch + mouse, color palette + brush size, DPR-aware rendering
- **Sync:** strokes throttled to 50ms while drawing, final flush on pointer-up. Replay buffer (5k strokes) sent to new joiners.
- **Run:** `npm install && npm start` -> `http://kokos-mac-mini:4010` (Tailscale)

## Why this beats chatbots
- Chatbot lain: ngasih kode dengan disclaimer "you need to host this somewhere"
- OPENCLAW: file dibuat, npm install, server jalan, link Tailscale siap dibagi — semua 1 turn.

## Files
- `server.js` — HTTP + WebSocket server, ~80 lines
- `index.html` — full client (UI + canvas + ws logic), single file
- `package.json` — one dep: `ws`
