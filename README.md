# Minsoo Kim · Portfolio

> **Coding agents** · Read [AGENTS.md](./AGENTS.md) before making changes. Check for more specific guidance in the directories you will edit. If your tool skips project instructions, start with `Read AGENTS.md at the repository root and any applicable subdirectory guides before editing.`

<!-- code-structure:begin -->
## Code structure

![me · Code structure](./docs/code-structure.svg)

[Full-size SVG](./docs/code-structure.svg) · [Source tree `060f1bb5b0`](https://github.com/33modeling/me/tree/060f1bb5b0770bc517a76879e1cee1023c0df16f)

<details>
<summary>Source paths and references</summary>

- [`index.html`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/index.html)
  - [L30](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/index.html#L30) loads → [`script.js`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/script.js)
  - [L33](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/index.html#L33) loads → [`meeting.js`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/meeting.js)
  - [L40](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/index.html#L40) loads → [`desktop.js`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/desktop.js)
- [`ko.html`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/ko.html)
  - [L28](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/ko.html#L28) styles with → [`tokens.css`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/tokens.css)
  - [L31](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/ko.html#L31) styles with → [`responsive.css`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/responsive.css)
  - [L781](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/ko.html#L781) loads → [`responsive.js`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/responsive.js)
- [`meeting.js:249`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/meeting.js#L249) · [`build`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/meeting.js#L249)
  - [L257](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/meeting.js#L257) calls → [`icon`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/meeting.js#L228)
  - [L296](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/meeting.js#L296) calls → [`field`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/meeting.js#L286)
  - [L313](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/meeting.js#L313) calls → [`meetMark`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/meeting.js#L331)
- [`desktop.js:7`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/desktop.js#L7) · [`attachPlayer`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/desktop.js#L7)
  - [L47](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/desktop.js#L47) calls → [`describeFrame`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/desktop.js#L38)
  - [L85](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/desktop.js#L85) calls → [`reflectPlayback`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/desktop.js#L16)
  - [L94](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/desktop.js#L94) calls → [`syncPlayback`](https://github.com/33modeling/me/blob/060f1bb5b0770bc517a76879e1cee1023c0df16f/desktop.js#L22)

[AGENTS.md](./AGENTS.md)

The map shows selected references at this revision. Follow the linked lines for execution order and branches.

</details>
<!-- code-structure:end -->
