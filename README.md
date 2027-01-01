# Minsoo Kim · Portfolio

> **Coding agents** · Read [AGENTS.md](./AGENTS.md) before making changes. Check for more specific guidance in the directories you will edit. If your tool skips project instructions, start with `Read AGENTS.md at the repository root and any applicable subdirectory guides before editing.`

Minsoo Kim의 공개 포트폴리오 사이트입니다. 경력, 수상, 특허, 논문, 발표를 소개합니다.

- 사이트: https://33modeling.github.io/me/
- 빌드가 없는 정적 사이트이며 GitHub Pages가 `main`의 맨 위 폴더를 게시합니다. 로컬에서는 `python3 -m http.server 8000`을 실행하고 `http://localhost:8000/`을 엽니다.
- 화면 파일은 다른 저장소에서 자동으로 맞춥니다. 고치기 전에 [AGENTS.md](AGENTS.md)를 읽으세요.

<!-- code-structure:begin -->
## Architecture

[**Data flow, change impact, tests and maintenance →**](./docs/code-atlas.md)

![me · Architecture](./docs/code-structure.svg)

[Full-size SVG](./docs/code-structure.svg) · [Source tree `174fa4e64f`](https://github.com/33modeling/me/tree/174fa4e64f8049c9bbd8d828d758825b2da8f72e)

<details>
<summary>Source paths and references</summary>

- [`index.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/index.html)
  - [L30](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/index.html#L30) loads → [`script.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/script.js)
  - [L33](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/index.html#L33) loads → [`meeting.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js)
  - [L40](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/index.html#L40) loads → [`desktop.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/desktop.js)
- [`ko.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/ko.html)
  - [L28](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/ko.html#L28) styles with → [`tokens.css`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/tokens.css)
  - [L42](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/ko.html#L42) loads → [`profile-chat.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js)
  - [L866](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/ko.html#L866) loads → [`responsive.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/responsive.js)
- [`meeting.js:249`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js#L249) · [`build`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js#L249)
  - [L257](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js#L257) calls → [`icon`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js#L228)
  - [L296](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js#L296) calls → [`field`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js#L286)
  - [L313](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js#L313) calls → [`meetMark`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js#L331)
- [`profile-chat.js:151`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js#L151) · [`ask`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js#L151)
  - [L152](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js#L152) calls → [`tokenize`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js#L31)
  - [L161](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js#L161) calls → [`result`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js#L104)
  - [L161](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js#L161) calls → [`byId`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js#L4)

[AGENTS.md](./AGENTS.md)

The map shows selected references at this revision. Follow the linked lines for execution order and branches.

</details>
<!-- code-structure:end -->
