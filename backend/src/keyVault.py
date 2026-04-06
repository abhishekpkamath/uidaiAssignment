from typing import Protocol


class KeyVault(Protocol):

    def getPublicKey(self) -> str:
        pass


class DummyKeyVault():

    def __init__(self):
        with open("public.pem", "r") as f:
            self.publicKey = f.read()

    def getPublicKey(self) -> str:
        return self.publicKey
    

def getKeyVault() -> KeyVault:
    # In a real implementation, this would return an instance of a class that implements the KeyVault protocol
    return DummyKeyVault()


keyVault = getKeyVault()
