---
course: practical-api-testing-python
order: 2
title: Your first API test
youtubeId: PLACEHOLDR1  # replace with a real YouTube video id
---

PLACEHOLDER lesson with a video.

```python
import httpx

def test_health():
    r = httpx.get("https://api.example.com/health")
    assert r.status_code == 200
```
