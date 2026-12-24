# Minsoo Kim · Portfolio

> **Coding agents** · Read [AGENTS.md](./AGENTS.md) before making changes. Check for more specific guidance in the directories you will edit. If your tool skips project instructions, start with `Read AGENTS.md at the repository root and any applicable subdirectory guides before editing.`

<!-- code-structure:begin -->
## Code structure

[**Data flow, change impact, tests and maintenance →**](./docs/code-atlas.md)

![me · Code structure](./docs/code-structure.svg)

[Full-size SVG](./docs/code-structure.svg) · [Source tree `742db1d162`](https://github.com/33modeling/me/tree/742db1d1622ecd8a5ae48d5e3e40370163b226ae)

<details>
<summary>Source paths and references</summary>

- [`index.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/index.html)
  - [L30](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/index.html#L30) loads → [`script.js`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/script.js)
  - [L33](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/index.html#L33) loads → [`meeting.js`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js)
  - [L40](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/index.html#L40) loads → [`desktop.js`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js)
- [`ko.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/ko.html)
  - [L28](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/ko.html#L28) styles with → [`tokens.css`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/tokens.css)
  - [L31](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/ko.html#L31) styles with → [`responsive.css`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/responsive.css)
  - [L781](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/ko.html#L781) loads → [`responsive.js`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/responsive.js)
- [`meeting.js:249`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L249) · [`build`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L249)
  - [L257](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L257) calls → [`icon`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L228)
  - [L296](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L296) calls → [`field`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L286)
  - [L313](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L313) calls → [`meetMark`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L331)
- [`desktop.js:7`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js#L7) · [`attachPlayer`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js#L7)
  - [L47](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js#L47) calls → [`describeFrame`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js#L38)
  - [L85](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js#L85) calls → [`reflectPlayback`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js#L16)
  - [L94](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js#L94) calls → [`syncPlayback`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js#L22)

[AGENTS.md](./AGENTS.md)

The map shows selected references at this revision. Follow the linked lines for execution order and branches.

</details>
<!-- code-structure:end -->
