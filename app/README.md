# Expo Image Cache-Control Repro
1. Terminal A: cd server && npm install && npm run start
2. Terminal B: cd app && npm install && npm run dev:web
3. Open the Expo web URL shown in Expo CLI.
4. DevTools > Network, disable cache only for one Hard Reload + Empty cache.
5. Re-enable caching and keep Network tab open for Size/Status.
Test plan: MAX-AGE → load, tap Reload (cache-bust OFF), soft refresh; toggle cache-bust for 200. NO-CACHE → switch, expect 304/200; with cache-bust expect 200/full. SHORT → wait >5s then Reload for revalidation.
Expected:
Tryb | Kolejny render | Status | Size w Network | Oczekiwanie
--- | --- | --- | --- | ---
MAX-AGE | w czasie ważności | from cache/200 | minimalny | Cache hit
MAX-AGE | z ?v=timestamp | 200 | pełny | Wymuszone pobranie
NO-CACHE | bez cache-bust | 304/200 | mały/pełny | Re-validacja/pobranie
SHORT | >5 s | 304/200 | mały/pełny | TTL wygasł

