> **Before editing** · Read this guide and the [project overview](./README.md). Follow any more specific instructions along the path to each target file. Check the working tree for existing edits and identify the relevant tests before making changes.

<!-- repo-navigation:begin -->
# 에이전트 작업 가이드 · me

Minsoo Kim · Portfolio.

- 공개 포트폴리오 범위를 유지한다. 첫 방문의 다크 기본값, 명시적 테마 변경 후 새로고침, 저장소 접근이 차단된 경우를 비교한다. 하위 URL에서 상대 경로, 모바일 메뉴, 긴 프로젝트 제목과 키보드 포커스를 확인한다.

## 변경 지점 찾기

- 화면 구성 — `index.html` · `samsung-kr-infinite-ai-wine`, `content`, `introduction`, `overview-title`
- `theme.js` · `render` · `localStorage`
- `script.js` · `parseDateKey`, `sync`, `normalize`
- `meeting.js` · `loadConfig`, `loadBusy`, `renderDay`, `renderSide` · `localStorage`, `requestAnimationFrame`, `fetch`
- `responsive.js` · `step`, `update`, `expand`, `refreshNav` · `requestAnimationFrame`
- `ko.html` · `samsung-kr-infinite-ai-wine`, `content`, `introduction`, `overview-title`
- 화면 구성 — `styles.css` · `skip-link`, `nav-mast`, `page-shell`, `foot-dense`
- `tokens.css`

## 함께 추적할 참조

- `index.html`에서 참조하는 경로 · `tokens.css`, `styles.css`, `script.js`, `responsive.css`.
- `meeting.js`에서 참조하는 경로 · `meeting-config.json`.
- `ko.html`에서 참조하는 경로 · `tokens.css`, `styles.css`, `script.js`, `responsive.css`.
- 이름이나 형식을 바꾸기 전에 참조 측의 기본값과 경로 해석을 확인한다. 직접 적힌 참조만으로 동적 로딩이나 모든 호출 관계가 드러나지는 않는다.
- 작성 당시 변경 이력에서 함께 살펴볼 파일 · `editorial.css`, `english.html`, `index.html`. 작업 시점에는 `git log -5 --oneline -- .`에서 범위를 다시 확인한다.

## 작업 순서와 회귀 기준

- `meeting.js` · `onSubmit` 정의 부근의 `fieldError`, `showFormError`, `loadConfig`, `mailtoHref` 호출을 대조한다. 입력 가공과 결과 반영 중 어느 단계에서 값이 달라지는지 나눠 본다.
- `meeting.js` · `click`, `keydown`, `pointerdown`, `pointermove`, `pointerup`, `pointercancel` 이벤트 등록 지점을 찾는다. 동일 동작에서 핸들러가 두 번 불리거나 화면 전환 후 남는지 확인한다.
- 대표 입력 한 건으로 변경 전 결과를 남긴다. 정상 입력과 빈 값, 경계값을 비교한다. 성공 후 같은 동작을 다시 수행했을 때 이전 결과와 상태가 섞이지 않는지 확인한다.
- 모바일 세로 화면과 넓은 화면에서 긴 제목, 키보드 포커스, 뒤로 이동과 다시 열기를 확인한다. 표시만 바꾼 경우 저장 형식과 원본 값이 유지되는지 대조한다.
- `theme.js` · 빈 저장소와 이전 버전 데이터로 각각 시작한다. 읽기 실패가 정상 데이터 덮어쓰기로 이어지지 않는지 확인한다.
- `meeting.js` · 중지와 재진입에서 예약된 콜백이 누적되지 않는지 확인한다. 탭 복귀 직후의 시간 차도 검사한다.
- `meeting.js` · 느린 응답, 실패 응답, 이전 요청이 나중에 도착한 경우를 대역으로 확인한다. 외부 연결 없이 재현 가능하게 한다.

## 검증과 인계

- 변경 전후의 같은 입력으로 결과를 비교한다. 자동 검사가 확인되지 않은 동작은 재현 순서·기대값·실제값을 기록한다.
- 작업 전후 `git status --short`로 기존 변경을 구분한다. `git diff --cached --check`와 `git diff --cached --stat`으로 커밋 범위를 확인한다. 실행한 검사와 미실행 사유를 구분하고 인증값과 개인 자료는 제외한다.
<!-- repo-navigation:end -->
