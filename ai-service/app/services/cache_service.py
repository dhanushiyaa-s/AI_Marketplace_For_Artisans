import time
import hashlib
import json
from typing import Any, Optional, Dict

class SimpleTTLCache:
    def __init__(self, ttl_seconds: int = 3600, max_size: int = 1000):
        self.ttl = ttl_seconds
        self.max_size = max_size
        self._cache: Dict[str, Dict[str, Any]] = {}

    @staticmethod
    def create_key(prefix: str, data: Any) -> str:
        serialized = json.dumps(data, sort_keys=True, default=str)
        hashed = hashlib.sha256(serialized.encode('utf-8')).hexdigest()
        return f"{prefix}:{hashed}"

    def get(self, key: str) -> Optional[Any]:
        entry = self._cache.get(key)
        if not entry:
            return None
        if time.time() > entry["expires_at"]:
            del self._cache[key]
            return None
        return entry["value"]

    def set(self, key: str, value: Any) -> None:
        if len(self._cache) >= self.max_size:
            # Evict oldest entry
            oldest_key = min(self._cache.keys(), key=lambda k: self._cache[k]["created_at"])
            del self._cache[oldest_key]

        now = time.time()
        self._cache[key] = {
            "value": value,
            "created_at": now,
            "expires_at": now + self.ttl
        }

    def clear(self) -> None:
        self._cache.clear()

ai_cache = SimpleTTLCache(ttl_seconds=3600, max_size=1000)
