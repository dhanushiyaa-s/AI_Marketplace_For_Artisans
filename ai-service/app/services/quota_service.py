import time
import datetime
from typing import Dict, Any, List

class QuotaService:
    def __init__(self, daily_cap: int = 150):
        self.daily_cap = daily_cap
        self._current_date = datetime.date.today().isoformat()
        self._call_count = 0
        self._history: List[Dict[str, Any]] = []

    def _reset_if_new_day(self):
        today = datetime.date.today().isoformat()
        if today != self._current_date:
            self._current_date = today
            self._call_count = 0

    def check_cap(self, cap: int = None) -> bool:
        """Returns True if within cap, False if exceeded."""
        self._reset_if_new_day()
        effective_cap = cap if cap is not None else self.daily_cap
        return self._call_count < effective_cap

    def record_call(self, endpoint: str, model: str, cache_hit: bool = False, tokens: int = 0):
        self._reset_if_new_day()
        if not cache_hit:
            self._call_count += 1
        entry = {
            "endpoint": endpoint,
            "model": model,
            "cache_hit": cache_hit,
            "tokens": tokens,
            "timestamp": time.time(),
            "date": self._current_date
        }
        self._history.append(entry)
        if len(self._history) > 1000:
            self._history.pop(0)

    @property
    def daily_call_count(self) -> int:
        self._reset_if_new_day()
        return self._call_count

    def get_stats(self) -> Dict[str, Any]:
        self._reset_if_new_day()
        return {
            "date": self._current_date,
            "daily_call_count": self._call_count,
            "daily_cap": self.daily_cap,
            "remaining": max(0, self.daily_cap - self._call_count),
            "total_recorded": len(self._history)
        }

quota_service = QuotaService(daily_cap=150)

