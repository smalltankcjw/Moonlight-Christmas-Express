# Moonlight Christmas Express

위로 열리는 크리스마스 카드입니다. 달 밝은 마을 위를 나는 산타와 루돌프가 새해 인사를 전합니다.

## 실행 방법

Python 3.10 이상과 Baskerville 및 Georgia 글꼴이 설치된 Windows에서 실행합니다. 배경 이미지, 썰매 이미지, 영어 인사 음성은 `assets/`에 들어 있습니다.

```powershell
python -m pip install -r requirements.txt
python render.py
```

`outputs/`에 말풍선이 나오는 반복 GIF와 영어 인사 음성이 포함된 AVI가 생성됩니다.

## Next.js 카드 사이트

인터랙티브 웹 버전은 [website](website/)에 있습니다. 실행 방법은 [사이트 README](website/README.md)를 참고하세요.
