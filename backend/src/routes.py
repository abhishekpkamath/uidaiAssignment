from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

from cryptoService import cryptoService
from kafkaClient import kafkaProducer
from keyVault import keyVault
from rateLimiter import rateLimiter


routes = APIRouter()


@routes.post("/api/v1/sandbox/secure-payload")
async def secure_payload(request: Request):
    data = await request.json()
    if not rateLimiter.checkAndRecord(data):
        return JSONResponse(
            content={"error": "Rate limit exceeded"},
            status_code=429,
        )
    try:
        encodedString = data["encryptedData"]
    except KeyError:
        return JSONResponse(
            content={"error": "Missing 'encryptedData' field"}, 
            status_code=400
        )
    try:
        decryptedData = cryptoService.decrypt_and_verify(encodedString)
    except Exception as e:
        return JSONResponse(
            content={"error": str(e)}, 
            status_code=400
        )
    
    data["name"] = decryptedData.name
    data["aadharNumber"] = decryptedData.aadharNumber
    data["deviceID"] = decryptedData.deviceID
    data.pop("encryptedData", None)  # Remove the encrypted data from the response

    try:
        kafkaProducer.send("Secure_Payload_Received", data)
    except Exception as e:
        return JSONResponse(
            content={"error": "Failed to send data to Kafka"}, 
            status_code=500
        )
    return JSONResponse(content={"received": data, "status": "success"})


@routes.get("/api/v1/keys/public")
async def get_public_key():
    return JSONResponse(
          content={
                "public_key": keyVault.getPublicKey()
            }
        )
