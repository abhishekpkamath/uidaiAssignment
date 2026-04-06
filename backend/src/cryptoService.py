from dataclasses import dataclass
from typing import Protocol
import base64
import json

from Crypto.Cipher import PKCS1_OAEP
from Crypto.Hash import SHA256
from Crypto.PublicKey import RSA


@dataclass
class DecryptedPayload:
    name: str
    aadharNumber: str
    deviceID: str


class DecryptionError(Exception):
    pass


class MalformedPayloadError(Exception):
    pass


class CryptoLogic(Protocol):

    def decrypt_and_verify(
            self, 
            ecryptedData: dict,
            publicKey: str
        ) -> DecryptedPayload:
        pass


class DummyCryptoLogic:

    def __init__(self):
        with open("private.pem", "rb") as f:
            private_key = f.read()
        self.cipher_rsa = RSA.import_key(private_key)
        self.cipher = PKCS1_OAEP.new(self.cipher_rsa, hashAlgo=SHA256)

    def decrypt_and_verify(
            self, 
            encyptedString: str, 
        ) -> DecryptedPayload:
        
        try:
            decrypted_data = self.cipher.decrypt(
                base64.b64decode(encyptedString, validate=True)
            ).decode("utf-8")
        except Exception as e:
            raise DecryptionError("Failed to decrypt the payload") from e
        
        try:
            message = json.loads(decrypted_data)
        except json.JSONDecodeError as e:
            raise MalformedPayloadError("Decrypted payload is not valid JSON") from e
        return DecryptedPayload(
            name=message["name"],
            aadharNumber=message["aadharNumber"],
            deviceID=message["deviceID"]
        )


def getCryptoLogic() -> CryptoLogic:
    # In a real implementation, this would return an instance of a class that implements the CryptoLogic protocol
    return DummyCryptoLogic()


cryptoService = getCryptoLogic()