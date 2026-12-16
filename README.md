# 게임알람

하는 게임만 골라두면 업데이트·점검·쿠폰 소식을 3줄 요약으로 알려주는 사이트예요.

- 사이트: https://gamealarm.github.io
- 자세한 공략: https://gamewiki.tistory.com

## 소식 추가하는 법

1. `data/news.json`의 `news`에 항목을 추가해요.
2. `python3 scripts/build.py`를 실행하면 `news/` 상세 페이지와 `sitemap.xml`이 다시 만들어져요.
