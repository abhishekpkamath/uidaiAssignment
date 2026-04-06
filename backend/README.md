# Backend Architecture

This service is a **FastAPI** application that accepts client-encrypted identity payloads, decrypts them server-side, and forwards the decrypted event to a message bus (Kafka-shaped; see below). It also exposes the **RSA public key** so clients can encrypt data with the matching private key held by the server.

## Stack

| Piece | Role |
|--------|------|
| **FastAPI** | HTTP API and routing |
| **Uvicorn** | ASGI server |
| **PyCryptodome** | RSA-OAEP (SHA-256) decryption |
| **Docker** | Container image (`Dockerfile`); orchestrated with the repo root `docker-compose.yml` |

## High-level layout

```mermaid
flowchart LR
  subgraph client [Client]
    FE[Frontend]
  end
  subgraph backend [Backend]
    API[FastAPI / routes]
    RL[Rate limiter]
    CV[Key vault]
    CR[Crypto service]
    KF[Kafka client]
    API --> RL
    API --> CV
    API --> CR
    API --> KF
  end
  FE -->|GET public key| API
  FE -->|POST encrypted payload| API
```

- **CORS** is enabled in `main.py` for browser clients (configurable origins).
- **Routers** live in `routes.py` and are mounted on the root app in `main.py`.

## Request flow: secure payload

1. **Rate limiting** — `POST /api/v1/sandbox/secure-payload` is gated by `rateLimiter.checkAndRecord(request_body)`. The default implementation caps **10 requests per partner per 1 second window** (`partner_id` in the JSON body; falls back to `"default"`). Over limit → **429**.
2. **Validate input** — Expects JSON with `encryptedData` (base64 RSA-OAEP ciphertext). Missing field → **400**.
3. **Decrypt** — `cryptoService.decrypt_and_verify` decodes base64, decrypts with `private.pem`, parses JSON, and maps to `DecryptedPayload` (`name`, `aadharNumber`, `deviceID`). Bad crypto or malformed JSON → **400**.
4. **Enrich & publish** — Plaintext fields are merged into the request object; `encryptedData` is removed. The record is sent to the Kafka layer on topic `Secure_Payload_Received`. Publish failure → **500**.
5. **Response** — **200** with `{ "received": <payload>, "status": "success" }`.

## Request flow: public key

- **GET `/api/v1/keys/public`** returns `{ "public_key": "<PEM>" }` from `keyVault`, so clients can encrypt payloads the server can decrypt with `private.pem`.

## Modules and design patterns

| Module | Responsibility |
|--------|----------------|
| `main.py` | App factory: CORS, router include, Uvicorn entry when run as `__main__`. |
| `routes.py` | HTTP handlers; orchestrates limiter, crypto, Kafka, key vault. |
| `rateLimiter.py` | **Protocol** `RateLimiter` + factory `getRateLimiter()`; default `DummyRateLimiter` is an in-memory sliding-window per `partner_id`. |
| `cryptoService.py` | **Protocol** `CryptoLogic` + `DummyCryptoLogic` using PKCS#1 OAEP + SHA-256 and `private.pem`. |
| `keyVault.py` | **Protocol** `KeyVault` + `DummyKeyVault` loading `public.pem`. |
| `kafkaClient.py` | **Protocol** `KafkaClient` + `DummyKafkaClient` that logs to stdout (placeholder for a real producer). |

Each integration point uses a **small factory** (`getRateLimiter`, `getCryptoLogic`, etc.) that returns a **protocol-backed** implementation. That keeps routes thin and makes it straightforward to swap dummy/in-memory code for production (real cache, HSM/KMS-backed keys, real Kafka).

## API summary

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/v1/keys/public` | PEM public key for client-side encryption. |
| `POST` | `/api/v1/sandbox/secure-payload` | Accept `encryptedData`, decrypt, emit event, return merged payload. |

## Running locally

- **Docker (recommended):** from repo root, `docker compose up --build` — backend listens on **8000** with `./backend/src` mounted for dev.
- **Direct:** install `requirements.txt`, `cd src`, run `uvicorn main:app --host 0.0.0.0 --port 8000` (or `python main.py` for reload during development).

Keys are expected alongside the app as `src/public.pem` and `src/private.pem`. For anything beyond local/sandbox use, prefer injecting keys from a real vault or KMS rather than committing or baking PEM files into images.

## Security notes (sandbox vs production)

- Default **Kafka** and **rate limit** implementations are placeholders; tune limits and wire a real broker and distributed limiter for production.
- **CORS** is currently permissive (`allow_origins=["*"]`); tighten to your frontend origin when deployed.
- Decrypted fields are **never** written to logs in `routes.py`; avoid logging full request bodies in middleware if you add it.
