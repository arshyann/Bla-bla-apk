# Scrapyard Duel
Upload index.html, styles.css and game.js to the repo root, then enable GitHub Pages (Settings > Pages > Deploy from a branch > main, /root).
Local run: python -m http.server, open http://localhost:8000.
Uses the free PeerJS cloud server. Some mobile or strict networks need a TURN server: pass {config:{iceServers:[...]}} to new Peer().
