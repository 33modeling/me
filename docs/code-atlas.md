# me · Code and operations

[README](../README.md) · [SVG](./code-atlas.svg) · [Git `742db1d162`](https://github.com/33modeling/me/tree/742db1d1622ecd8a5ae48d5e3e40370163b226ae)

Selected 8 of 8 candidate files. Links open that exact revision. This is a static analysis.

![me · Maintenance review](./code-atlas.svg)

## 01 · Data flow

Each site is independent. Follow the calls to check whether they share the same data.

- **Input** · `addEventListener` [`theme.js:7`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/theme.js#L7) · `addEventListener` [`script.js:64`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/script.js#L64)
- **Process** · `normalize` [`script.js:25`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/script.js#L25) · `update` [`desktop.js:131`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js#L131)
- **Storage** · `localStorage` [`theme.js:5`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/theme.js#L5) · `localStorage` [`meeting.js:240`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L240)
- **Output** · `rendering` [`index.html:779`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/index.html#L779) · `render` [`theme.js:10`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/theme.js#L10)

## 02 · Call sequence

[`meeting.js:249`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L249) · `build` · Call sites

1. [`setAttribute:252`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L252)
2. [`replaceChildren:254`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L254)
3. [`icon:257`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L257)
4. [`addEventListener:270`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L270)
5. [`field:296`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L296)
6. [`meetMark:313`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L313)

Listed in source order. Branches, nesting and asynchronous calls can change runtime order.

## 03 · Change impact

Inspect direct dependents and reachable tests before editing. Totals include transitive dependents.

- **[`theme.js`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/theme.js)** · Dependents 3 · [`english.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/english.html), [`index.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/index.html), [`ko.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/ko.html)
- **[`script.js`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/script.js)** · Dependents 3 · [`english.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/english.html), [`index.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/index.html), [`ko.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/ko.html)
- **[`desktop.js`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js)** · Dependents 3 · [`english.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/english.html), [`index.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/index.html), [`ko.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/ko.html)
- **[`meeting.js`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js)** · Dependents 3 · [`english.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/english.html), [`index.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/index.html), [`ko.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/ko.html)
- **[`responsive.js`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/responsive.js)** · Dependents 3 · [`english.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/english.html), [`index.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/index.html), [`ko.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/ko.html)

## 04 · Architecture

The [structure map](./code-structure.svg) locates modules and declarations.

- **UI** · `body` [`index.html:42`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/index.html#L42) · `document.querySelector` [`theme.js:8`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/theme.js#L8)
- **Network** · `fetch` [`meeting.js:339`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L339)
- **Persistence** · `localStorage` [`theme.js:5`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/theme.js#L5) · `localStorage` [`meeting.js:240`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L240)

- [`index.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/index.html) → loads [`script.js`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/script.js) · loads [`meeting.js`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js) · loads [`desktop.js`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js)
- [`ko.html`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/ko.html) → styles with [`tokens.css`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/tokens.css) · styles with [`responsive.css`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/responsive.css) · loads [`responsive.js`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/responsive.js)
- [`build:249`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L249) → calls [`icon:228`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L228) · calls [`field:286`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L286) · calls [`meetMark:331`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L331)
- [`attachPlayer:7`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js#L7) → calls [`describeFrame:38`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js#L38) · calls [`reflectPlayback:16`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js#L16) · calls [`syncPlayback:22`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js#L22)

## 05 · Repository references

No displayable direct references in sampled code, configuration or README.

## 06 · Storage and schema

No CREATE TABLE declarations found in scope. An ORM or external database may still exist.

- **Persistence** · `localStorage` [`theme.js:5`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/theme.js#L5) · `localStorage` [`meeting.js:240`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L240)
- **Storage** · `localStorage` [`theme.js:5`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/theme.js#L5) · `localStorage` [`meeting.js:240`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L240)

## 07 · Build and release

No recognized build or release configuration. See the [README](../README.md) for manual steps.

## 08 · Keeping this map current

The owner’s local updater checks new default branch commits and refreshes diagrams when inputs change. Manual edits to managed sections or a branch change stop automatic publication.

## 09 · Test evidence

0 candidate test files · 0 files directly referenced from tests. Static references do not measure execution or coverage.

Line coverage unknown. No usable coverage-summary.json at the root or in coverage/.

## 10 · Maintenance review

0 reference cycles (strongly connected groups) · 0 byte-identical file groups of at least 1 KiB.

Of 111 named Python and JS/TS functions, 1 exceed 80 lines and 2 score above 15. The heuristic adds conditionals, loops, exception branches and logical expressions to a starting value of one.

- Length · [`attachPlayer:7`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/desktop.js#L7) (90) · [`renderDay:499`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L499) (60) · [`onSubmit:823`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L823) (49)
- Branch score · [`renderDay:499`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L499) (44) · [`onSubmit:823`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/meeting.js#L823) (24) · [`refreshNav:6`](https://github.com/33modeling/me/blob/742db1d1622ecd8a5ae48d5e3e40370163b226ae/responsive.js#L6) (14)
