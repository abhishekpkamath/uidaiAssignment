# Frontend

Single-page React app that collects mock Aadhaar-related fields in the browser, encrypts them with the server’s RSA public key using the Web Crypto API, and posts the ciphertext to the backend.

## Architecture

### Stack and bootstrap

- **React 18** with **Create React App** (`react-scripts`): entry at `src/index.js`, root mounted on `#root` with `React.StrictMode`.
- **React Router v6** (`BrowserRouter` in `index.js`, `Routes`/`Route` in `App.jsx`). The app currently exposes one route: `/` → `SecureForm`.

### Layering

The code is organized in thin layers with a clear separation of concerns:

| Layer | Role |
|--------|------|
| **`App.jsx`** | Shell routing only; no business logic. |
| **`components/`** | Presentational UI and local form state (`useState`). Delegates submission to a hook. |
| **`hooks/`** | Orchestration: coordinates API + crypto, maps form fields to the backend’s expected payload shape, and owns async UX state (`loading` / `error` / `success`) via `useReducer`. |
| **`services/apiService.js`** | HTTP: discovers API base URL from `window.location` (same host, port **8000**), `fetch`es `/api/v1/keys/public` and POSTs to `/api/v1/sandbox/secure-payload`. |
| **`services/cryptoService.js`** | Browser-only crypto: PEM → `CryptoKey` (SPKI, RSA-OAEP, SHA-256), JSON stringify → encrypt → base64 ciphertext. Validates `crypto.subtle` (secure context). |

### Secure submission flow

1. User submits the form from **`SecureForm`**, which calls `submit(form)` from **`useSecureSubmit`**.
2. The hook **`fetch`**es the public key, **`importPublicKey`**s it, then **`encryptData`** with a payload whose keys match the backend decrypt schema (`name`, `aadharNumber`, `deviceID` — note the spelling mapping from the form field `aadhaar`).
3. **`submitEncryptedData`** sends `{ encryptedData: <base64> }` to the sandbox endpoint.
4. Reducer transitions: `START` → `SUCCESS` or `ERROR`; the component surfaces messages inline.

### Browser / environment constraints

- **Web Crypto** (`crypto.subtle`) requires a **secure context** (HTTPS, or `http://localhost` / `127.0.0.1`). `0.0.0.0` is not treated as secure; **`index.js`** redirects the page to `localhost` with the same path/query/hash so encryption works during local development.
- **`cryptoService.js`** throws a descriptive error if `subtle` is missing, pointing to the current origin.

### Styling

Global styles live in **`App.css`**; the app container and form use shared class names from there.

### Extending the app

- Add routes in `App.jsx` and new components under `components/`.
- Reuse **`apiService`** / **`cryptoService`** for other endpoints or encrypt-then-send patterns; keep transport and crypto out of presentational components.
- For new submit flows, prefer a dedicated hook (or extending **`useSecureSubmit`**) so components stay mostly declarative.
