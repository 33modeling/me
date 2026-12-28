> **Before editing** · Read this guide and the [project overview](./README.md). Follow any more specific instructions along the path to each target file. Check the working tree for existing edits and identify the relevant tests before making changes.

> **이 저장소의 화면 파일은 직접 고치지 않는다.** `33modeling/33modeling-site`의 `minsookim/`에서 자동으로 만든 사본이다. 내용은 그곳에서 고치고 `main`에 push하면 여기도 같게 올라온다. 만드는 방법은 그 저장소의 `scripts/public-portfolio/sync.py`에 있다. 여기서 직접 고친 파일이 있으면 자동 맞춤이 멈춘다. 이 저장소에서 고치는 것은 `*.md`, `docs/`, `assets/qr/`뿐이며, 아래 안내에서 직접 고치라는 부분보다 이 규칙이 먼저다.

<!-- repo-navigation:begin -->
# 에이전트 작업 가이드 · me

Minsoo Kim · Portfolio. 빌드 단계가 없는 정적 사이트이며 GitHub Pages가 `main`의 루트를 게시한다. `main`에 push하면 공개 사이트가 바뀐다.

- 공개 포트폴리오 범위를 유지한다. 첫 방문의 다크 기본값, 명시적 테마 변경 후 새로고침, 저장소 접근이 차단된 경우를 비교한다. 하위 URL에서 상대 경로, 모바일 메뉴, 긴 프로젝트 제목과 키보드 포커스를 확인한다.

## 언어별 페이지와 정적 파일

- `index.html`(한국어 첫 화면), `ko.html`(같은 한국어 내용), `english.html`은 모두 직접 고치는 완성본이다. `index.html`과 `ko.html`은 `<html>`의 `data-33-interface` 값만 다르므로 그 밖의 내용은 똑같이 고친다. 영어판에도 같은 사실·날짜·링크·개수를 반영한다.
- 항목을 추가하면 절 머리의 합계와 정렬 날짜도 맞춘다. 특허는 발명 단위의 묶음, 국가별 등록 수와 상단 등록·출원 수를 함께 대조한다.
- CSS·JS를 고치면 세 HTML에서 해당 파일의 `?v=` 값을 새 값으로 함께 바꾼다. 바꾸지 않으면 이전 파일이 캐시에서 보일 수 있다. 영상과 포스터를 같은 이름으로 교체할 때도 같다.
- `<meta name="robots">`의 `noindex, nofollow`와 기존 `data-portfolio-*` 속성은 요청 없이 지우지 않는다.

## 변경 지점 찾기

- 화면 구성 — `index.html` · `samsung-kr-infinite-ai-wine`, `content`, `introduction`, `overview-title`
- `theme.js` · `render` · `localStorage`
- `script.js` · `parseDateKey`, `sync`, `normalize`
- `meeting.js` · `loadConfig`, `loadBusy`, `renderDay`, `renderSide` · `localStorage`, `requestAnimationFrame`, `fetch`
- `responsive.js` · `step`, `update`, `expand`, `refreshNav` · `requestAnimationFrame`
- `ko.html` · `samsung-kr-infinite-ai-wine`, `content`, `introduction`, `overview-title`
- 넓은 화면 — `desktop.css`. 너비 1024px 이상이고 정밀 포인터인 화면에만 적용된다. 배경 그림은 `trefoil.webp`.
- 작은 화면과 터치 — `compact.css`. 1024px 미만이거나 터치·포인터 없는 화면에 적용된다. 같은 요소를 고칠 때 `desktop.css`와 함께 확인한다.
- `desktop.js` · `attachPlayer`, `mount`, `update`. 이름과 달리 영상 재생은 모든 화면에서 동작하고 `mount`의 스크롤 효과만 넓은 화면용이다.
- 소개 영상 — `reel.css`, `vision-loop.mp4`, `vision-cover.webp`(`.showreel`), `prototype.mp4`, `prototype.webp`(`.prototype-film`)
- 공통 화면 스타일 — `editorial.css`, `responsive.css`. 예약 화면 — `meeting.css`
- 화면 구성 — `styles.css` · `skip-link`, `nav-mast`, `page-shell`, `foot-dense`
- `tokens.css`

## 함께 추적할 참조

- `index.html`에서 참조하는 경로 · `tokens.css`, `styles.css`, `script.js`, `responsive.css`, `editorial.css`, `compact.css`, `reel.css`, `desktop.css`, `desktop.js`.
- `meeting.js`에서 참조하는 경로 · `meeting-config.json`.
- `ko.html`과 `english.html`도 같은 파일을 참조한다. CSS는 뒤에 불러오는 파일이 앞의 규칙을 덮으므로 불러오는 순서를 유지한다.
- 이름이나 형식을 바꾸기 전에 참조 측의 기본값과 경로 해석을 확인한다. 직접 적힌 참조만으로 동적 로딩이나 모든 호출 관계가 드러나지는 않는다.
- 작성 당시 변경 이력에서 함께 살펴볼 파일 · `editorial.css`, `english.html`, `index.html`. 작업 시점에는 `git log -5 --oneline -- .`에서 범위를 다시 확인한다.

## 작업 순서와 회귀 기준

- `meeting.js` · `onSubmit` 정의 부근의 `fieldError`, `showFormError`, `loadConfig`, `mailtoHref` 호출을 대조한다. 입력 가공과 결과 반영 중 어느 단계에서 값이 달라지는지 나눠 본다.
- `meeting.js` · `click`, `keydown`, `pointerdown`, `pointermove`, `pointerup`, `pointercancel` 이벤트 등록 지점을 찾는다. 동일 동작에서 핸들러가 두 번 불리거나 화면 전환 후 남는지 확인한다.
- 대표 입력 한 건으로 변경 전 결과를 남긴다. 정상 입력과 빈 값, 경계값을 비교한다. 성공 후 같은 동작을 다시 수행했을 때 이전 결과와 상태가 섞이지 않는지 확인한다.
- 모바일 세로 화면과 넓은 화면에서 긴 제목, 키보드 포커스, 뒤로 이동과 다시 열기를 확인한다. 표시만 바꾼 경우 저장 형식과 원본 값이 유지되는지 대조한다.
- `desktop.js` · 영상은 화면 밖이나 숨은 탭에서 멈추고, 동작 줄이기 설정에서는 자동 재생하지 않는다. `.prototype-film` 설명은 `video.currentTime < 2.75`를 기준으로 바뀌므로 `prototype.mp4`를 교체하면 이 시각과 `data-action` 문구를 다시 맞춘다.
- `theme.js` · 빈 저장소와 이전 버전 데이터로 각각 시작한다. 읽기 실패가 정상 데이터 덮어쓰기로 이어지지 않는지 확인한다.
- `meeting.js` · 중지와 재진입에서 예약된 콜백이 누적되지 않는지 확인한다. 탭 복귀 직후의 시간 차도 검사한다.
- `meeting.js` · 느린 응답, 실패 응답, 이전 요청이 나중에 도착한 경우를 대역으로 확인한다. 외부 연결 없이 재현 가능하게 한다.

## 검증과 인계

- 자동 테스트는 없다. `diff index.html ko.html`로 차이가 첫 `<html>` 줄 하나뿐인지 확인하고, 세 페이지를 1024px 전후 너비와 두 테마에서 본다. 예약 화면은 외부 API를 호출하므로 점검 중 실제 신청을 보내지 않는다.
- 변경 전후의 같은 입력으로 결과를 비교한다. 자동 검사가 확인되지 않은 동작은 재현 순서·기대값·실제값을 기록한다.
- 작업 전후 `git status --short`로 기존 변경을 구분한다. `git diff --cached --check`와 `git diff --cached --stat`으로 커밋 범위를 확인한다. 실행한 검사와 미실행 사유를 구분하고 인증값과 개인 자료는 제외한다.
<!-- repo-navigation:end -->
