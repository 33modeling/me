> **이 저장소의 화면 파일은 직접 고치지 않는다.** `33modeling/33modeling-site`의 `minsookim/`에서 자동으로 만든 사본이다. 내용은 그곳에서 고치고 `main`에 push하면 여기도 같게 올라온다. 만드는 방법은 그 저장소의 `scripts/public-portfolio/sync.py`에 있다. 여기서 직접 고친 파일이 있으면 자동 맞춤이 멈춘다. 이 저장소에서 고치는 것은 `*.md`, `docs/`, `assets/qr/`뿐이며, 아래 안내에서 직접 고치라는 부분보다 이 규칙이 먼저다.

<!-- repo-navigation:begin -->
# me 작업 지침

Minsoo Kim · Portfolio. 빌드 단계가 없는 정적 사이트이며 GitHub Pages가 `main`의 루트를 게시한다. `main`에 push하면 공개 사이트가 바뀐다.

먼저 `README.md`를 읽는다. 더 필요하면 `docs/code-atlas.md`(데이터 흐름과 바꿀 때 영향받는 곳)를 본다. 고칠 파일이 있는 폴더에 `AGENTS.md`가 따로 있으면 그 규칙을 먼저 따른다.

## 고치는 곳

- `index.html`: 화면과 스타일
- `desktop.css`: 넓은 화면
- `compact.css`: 작은 화면과 터치
- `reel.css`: 소개 영상
- `editorial.css`: 공통 화면 스타일
- `styles.css`: 화면과 스타일
- `theme.js`
- `script.js`: 주요 함수 `parseDateKey`, `sync`, `normalize`
- `meeting.js`
- `responsive.js`: 주요 함수 `step`, `update`, `expand`

## 일하는 규칙

이 문서의 다른 절이나 하위 폴더의 규칙이 아래와 다르면 그 규칙을 따른다.

- 질문에는 답만 한다. 고치라는 말이 있을 때 고치고, 시킨 범위만 바꾼다.
- 시작할 때 `git status --short`를 본다. 내가 바꾸지 않은 변경은 그대로 두고, 내 파일만 골라 커밋한다.
- 파일 이름, 명령, 숫자는 기억이 아니라 파일을 열어 확인하고 쓴다. 확인하지 못한 것은 확인하지 못했다고 적는다.
- 비밀번호, 토큰, 개인 자료는 커밋과 출력에 넣지 않는다. 커밋 문구와 파일에 AI 도구 이름이나 서명을 넣지 않는다.

## 끝내는 기준

1. 바꾼 파일을 다시 열어 내용을 확인했고, 실행할 수 있는 파일은 직접 실행해 결과를 봤다.
2. 커밋하고 push한 뒤 `git ls-remote origin HEAD`가 내 커밋과 같은지 확인했다.
3. 보고에 바뀐 점, 실행한 명령과 결과, 하지 못한 확인을 적었다.
<!-- repo-navigation:end -->
