# me · Code and operations

[README](../README.md) · [SVG](./code-atlas.svg) · [Git `174fa4e64f`](https://github.com/33modeling/me/tree/174fa4e64f8049c9bbd8d828d758825b2da8f72e)

Selected 10 of 10 candidate files. Links open that exact revision. This is a static analysis.

![me · Source evidence](./code-atlas.svg)

## 01 · Data flow

Each site is independent. Follow the calls to check whether they share the same data.

- **Input** · `input` [`index.html:201`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/index.html#L201) · `addEventListener` [`status/index.html:161`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/status/index.html#L161)
- **Process** · `JSON.parse` [`status/index.html:55`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/status/index.html#L55) · `JSON.parse` [`theme.js:56`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/theme.js#L56)
- **Storage** · `localStorage` [`status/index.html:55`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/status/index.html#L55) · `localStorage` [`theme.js:5`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/theme.js#L5)
- **Output** · `rendering` [`index.html:865`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/index.html#L865) · `renderColors` [`status/index.html:128`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/status/index.html#L128)

## 02 · Call sequence

[`script.js:524`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/script.js#L524) · `build` · Call sites

1. [`label:528`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/script.js#L528)
2. [`find:545`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/script.js#L545)
3. [`atob:551`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/script.js#L551)
4. [`getContext:554`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/script.js#L554)
5. [`fillRect:556`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/script.js#L556)
6. [`charCodeAt:559`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/script.js#L559)

Listed in source order. Branches, nesting and asynchronous calls can change runtime order.

## 03 · Change impact

Inspect direct dependents and reachable tests before editing. Totals include transitive dependents.

- **[`theme.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/theme.js)** · Dependents 3 · [`english.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/english.html), [`index.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/index.html), [`ko.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/ko.html)
- **[`script.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/script.js)** · Dependents 3 · [`english.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/english.html), [`index.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/index.html), [`ko.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/ko.html)
- **[`desktop.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/desktop.js)** · Dependents 3 · [`english.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/english.html), [`index.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/index.html), [`ko.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/ko.html)
- **[`meeting.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js)** · Dependents 3 · [`english.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/english.html), [`index.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/index.html), [`ko.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/ko.html)
- **[`responsive.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/responsive.js)** · Dependents 3 · [`english.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/english.html), [`index.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/index.html), [`ko.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/ko.html)

## 04 · Architecture

The [structure map](./code-structure.svg) locates modules and declarations.

- **UI** · `body` [`index.html:45`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/index.html#L45) · `body` [`status/index.html:16`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/status/index.html#L16)
- **Network** · `fetch` [`status/index.html:183`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/status/index.html#L183) · `fetch` [`script.js:1048`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/script.js#L1048)
- **Persistence** · `localStorage` [`status/index.html:55`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/status/index.html#L55) · `localStorage` [`theme.js:5`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/theme.js#L5)

- [`index.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/index.html) → loads [`script.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/script.js) · loads [`meeting.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js) · loads [`desktop.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/desktop.js)
- [`ko.html`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/ko.html) → styles with [`tokens.css`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/tokens.css) · loads [`profile-chat.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js) · loads [`responsive.js`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/responsive.js)
- [`build:249`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js#L249) → calls [`icon:228`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js#L228) · calls [`field:286`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js#L286) · calls [`meetMark:331`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js#L331)
- [`ask:151`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js#L151) → calls [`tokenize:31`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js#L31) · calls [`result:104`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js#L104) · calls [`byId:4`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js#L4)

## 05 · Repository references

No displayable direct references in sampled code, configuration or README.

## 06 · Storage and schema

No CREATE TABLE declarations found in scope. An ORM or external database may still exist.

- **Persistence** · `localStorage` [`status/index.html:55`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/status/index.html#L55) · `localStorage` [`theme.js:5`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/theme.js#L5)
- **Storage** · `localStorage` [`status/index.html:55`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/status/index.html#L55) · `localStorage` [`theme.js:5`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/theme.js#L5)

## 07 · Build and release

No recognized build or release configuration. See the [README](../README.md) for manual steps.

## 08 · Keeping this map current

The owner’s local updater checks new default branch commits and refreshes diagrams when inputs change. Manual edits to managed sections or a branch change stop automatic publication.

## 09 · Test evidence

0 candidate test files · 0 files directly referenced from tests. Static references do not measure execution or coverage.

Line coverage unknown. No usable coverage-summary.json at the root or in coverage/.

## 10 · Maintenance review

0 reference cycles (strongly connected groups) · 0 byte-identical file groups of at least 1 KiB.

Of 196 named Python and JS/TS functions, 5 exceed 80 lines and 6 score above 15. The heuristic adds conditionals, loops, exception branches and logical expressions to a starting value of one.

- Length · [`indexProfile:66`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js#L66) (172) · [`installResearchMap:339`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/script.js#L339) (166) · [`installHighlights:139`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/script.js#L139) (128)
- Branch score · [`ask:151`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/profile-chat.js#L151) (48) · [`renderDay:499`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js#L499) (44) · [`onSubmit:823`](https://github.com/33modeling/me/blob/174fa4e64f8049c9bbd8d828d758825b2da8f72e/meeting.js#L823) (24)
