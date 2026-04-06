# Assignment for UIDAI technical lead role.

## End-to-End Encrypted (E2EE) Payload simulator

## System architecture

The app is a small **encrypt-in-browser / decrypt-on-server** pipeline: the React client loads the backend’s RSA public key, encrypts a JSON payload with **Web Crypto** (RSA-OAEP, SHA-256), and posts only the base64 ciphertext. The **FastAPI** service decrypts with its private key, validates structure, rate-limits by `partner_id`, and publishes a **Secure_Payload_Received**-style event to a Kafka-shaped client (placeholder implementation logs to stdout).

### Frontend

- **Stack:** React 18 via Create React App (`react-scripts`), React Router v6, entry at `frontend/src/index.js`, primary UI on `/` as `SecureForm`.
- **Layers:** `App.jsx` handles routing only; `components/` hold form UI and local state; `hooks/` (e.g. `useSecureSubmit`) orchestrate async flow and reducer-driven status; `services/apiService.js` calls the API (same host, port **8000**); `services/cryptoService.js` imports PEM SPKI and encrypts via `crypto.subtle`.
- **Submit flow:** Fetch **GET `/api/v1/keys/public`** → import key → encrypt `{ name, aadharNumber, deviceID }` (form field `aadhaar` maps to backend spelling) → **POST `/api/v1/sandbox/secure-payload`** with `{ encryptedData }`.
- **Constraints:** Web Crypto needs a **secure context**; `index.js` can redirect off `0.0.0.0` to `localhost` for local dev. Styling is centralized in `App.css`.

### Backend

- **Stack:** FastAPI, Uvicorn, PyCryptodome for RSA-OAEP (SHA-256), optional **Docker** / root `docker-compose.yml`. CORS is configured in `main.py` for browser access.
- **Layout:** `routes.py` defines HTTP handlers; `rateLimiter.py`, `cryptoService.py`, `keyVault.py`, and `kafkaClient.py` expose small **Protocol**-based abstractions with **factory** functions (`getRateLimiter`, etc.) so routes stay thin and implementations can be swapped (dummy in-memory limiter and Kafka logger vs production Redis and broker).
- **GET `/api/v1/keys/public`:** Returns PEM from the key vault (`public.pem`) for client encryption.
- **POST `/api/v1/sandbox/secure-payload`:** Rate limit (default **10 req/s per `partner_id`**, else **429**) → validate `encryptedData` → decrypt with `private.pem`, parse JSON into `DecryptedPayload` → merge into response payload and publish to topic **`Secure_Payload_Received`**; publish failures become **500**. Success returns merged `received` payload and `status: success`.

More detail lives in `frontend/README.md` and `backend/README.md`.

## Backend:
1. api: /api/v1/sandbox/secure-payload,
/api/v1/keys/public.
2. Logic: recieve {'encypted_data': <encrypted_data>, 'partner_id': <patner_id>}
3. cryptography: Implement the logic to decrypt the encrypted_data using an asymmetric private key.
4. processing: : Once decrypted, parse the mock identity JSON, attach a transaction_id, and publish the verified payload as a Secure_Payload_Received event to a Kafka topic.

## Frontend:
1. The UI: Build a simple form capturing mock data (Name, Mock Aadhaar Number, Device ID).
2. The logic: When the user clicks "Submit", the component must fetch a public key from a mock endpoint (GET /api/v1/keys/public), encrypt the form data using that public key (using the Web Crypto API or a standard library), and send the encrypted string to your POST endpoint.

# Distributed Rate Limiter (Advanced Coding):
1. The logic: : Implement a Token Bucket or Sliding Window algorithm from scratch.
2. The Implementation: * The middleware should intercept incoming requests and check the partner_id.
- Allow a maximum of 10 requests per second per partner_id.
- If the limit is exceeded, immediately reject the request with a 429 Too Many Requests HTTP status without reaching the decryption logic.
- Assume this runs in a distributed Kubernetes environment. Write your code to interact with a mock distributed cache (e.g., write a dummy RedisCache interface with get, set, and increment methods) rather than just using local server memory.
