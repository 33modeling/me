# Minsoo Kim · Portfolio

> **Coding agents** · Read [AGENTS.md](./AGENTS.md) before making changes. Check for more specific guidance in the directories you will edit. If your tool skips project instructions, start with `Read AGENTS.md at the repository root and any applicable subdirectory guides before editing.`

Minsoo Kim의 공개 포트폴리오 사이트입니다. 경력, 수상, 특허, 논문, 발표를 소개합니다.

- 사이트: https://33modeling.github.io/me/
- 빌드가 없는 정적 사이트이며 GitHub Pages가 `main`의 맨 위 폴더를 게시합니다. 로컬에서는 `python3 -m http.server 8000`을 실행하고 `http://localhost:8000/`을 엽니다.
- 화면 파일은 다른 저장소에서 자동으로 맞춥니다. 고치기 전에 [AGENTS.md](AGENTS.md)를 읽으세요.

<!-- code-structure:begin -->
## Code structure

[**Data flow, change impact, tests and maintenance →**](./docs/code-atlas.md)

![me · Code structure](./docs/code-structure.svg)

[Full-size SVG](./docs/code-structure.svg) · [Source tree `fdb59fbb87`](https://github.com/33modeling/me/tree/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8)

<details>
<summary>Source paths and references</summary>

- [`index.html`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/index.html)
  - [L30](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/index.html#L30) loads → [`script.js`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/script.js)
  - [L33](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/index.html#L33) loads → [`meeting.js`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/meeting.js)
  - [L40](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/index.html#L40) loads → [`desktop.js`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/desktop.js)
- [`ko.html`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/ko.html)
  - [L28](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/ko.html#L28) styles with → [`tokens.css`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/tokens.css)
  - [L31](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/ko.html#L31) styles with → [`responsive.css`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/responsive.css)
  - [L782](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/ko.html#L782) loads → [`responsive.js`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/responsive.js)
- [`meeting.js:249`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/meeting.js#L249) · [`build`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/meeting.js#L249)
  - [L257](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/meeting.js#L257) calls → [`icon`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/meeting.js#L228)
  - [L296](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/meeting.js#L296) calls → [`field`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/meeting.js#L286)
  - [L313](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/meeting.js#L313) calls → [`meetMark`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/meeting.js#L331)
- [`desktop.js:7`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/desktop.js#L7) · [`attachPlayer`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/desktop.js#L7)
  - [L47](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/desktop.js#L47) calls → [`describeFrame`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/desktop.js#L38)
  - [L85](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/desktop.js#L85) calls → [`reflectPlayback`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/desktop.js#L16)
  - [L94](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/desktop.js#L94) calls → [`syncPlayback`](https://github.com/33modeling/me/blob/fdb59fbb87bfcb3fede9549fc164fe3c03293ee8/desktop.js#L22)

[AGENTS.md](./AGENTS.md)

The map shows selected references at this revision. Follow the linked lines for execution order and branches.

</details>
<!-- code-structure:end -->
