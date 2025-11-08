# expo-cache-test

Minimal reproduction setup to test if expo-image respects HTTP Cache-Control headers (max-age vs no-cache) on web.

## Setup

```bash
# Terminal 1 - Server
cd server
npm install
npm start

# Terminal 2 - App
cd app
npm install
npm run dev:web
```

Open http://localhost:8081 in browser.

## Test Plan

1. Open DevTools → Network tab
2. Disable cache only for initial Hard Reload, then keep it OFF
3. Test MAX-AGE: click button, reload image (cache-bust OFF) → expect "(disk cache)" in Size column
4. Test NO-CACHE: click button, reload image → expect full transfer (0.7 kB), not "(disk cache)"
5. Test cache-bust ON: each reload forces fresh download with ?v=timestamp

## Results

**YES - expo-image/browser respects Cache-Control headers:**

- `Cache-Control: public, max-age=3600` → browser caches image (disk cache)
- `Cache-Control: no-cache` → browser always fetches (full transfer)

See app/README.md for detailed test scenarios.
