from typing import Any, Protocol
from time import time


class RateLimiter(Protocol):

    def checkAndRecord(self, request: dict) -> bool:
        ...


class DummyRateLimiter:

    def __init__(self, externalCache: Any = None):
        self.__cache: dict = externalCache if externalCache is not None else {}

    def checkAndRecord(self, request: dict) -> bool:
        partner_id = str(request.get("partner_id", "default"))
        now = time()
        window_sec = 1.0
        max_per_window = 10

        entry = self.__cache.get(partner_id)
        if entry is None or now - entry["window_start"] >= window_sec:
            self.__cache[partner_id] = {"window_start": now, "count": 1}
            return True
        if entry["count"] >= max_per_window:
            return False
        entry["count"] += 1
        return True


def getRateLimiter() -> RateLimiter:
    return DummyRateLimiter()


rateLimiter = getRateLimiter()
