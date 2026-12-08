# Railroad Studio

Railroad Studio (https://railroad.studio) is a browser app for editing Railroads
Online save files. It runs entirely in the browser: saves are never uploaded,
and there is no server code.

## Organization

- `ts`: TypeScript sources, bundled by webpack into `railroad.studio/studio.js`
    - `index.ts`: entry point, opening a file, the error screen
    - `parser.ts`: `ArrayBuffer` to `Gvas`
    - `importer.ts`: `Gvas` to `Railroad`
    - `exporter.ts`: `Railroad` to `Gvas` to `Blob`
    - `Gvas.ts`, `Railroad.ts`: the data types
    - `Studio.ts`: the editor interface and its pages
    - `UndoHistory.ts`: the undo and redo stacks behind `studio.recordEdit()`
    - `ui`: the click-to-edit value editors, one file for each kind of input.
      `EditForm.ts` groups the values of one object, such as a frame, under one
      Save and Cancel button, and records each save as one edit for undo
    - `RailroadMap.ts`: the SVG map; `tool-*.ts`, `TreeUtil.ts` and
      `VegetationUtil.ts` are map tools
    - `frames.ts`, `industries.ts`: frame and industry definitions, including
      the SVG shapes drawn on the map
- `railroad.studio`: the static site (`index.html`, `style.css`, map images).
  `studio.js` is generated and not committed.

## Documentation

`README.md` covers users and console recipes, and `ARCHITECTURE.md` covers the
Load → Edit → Export pipeline and the main types. Extend them rather than
repeating them elsewhere. `CONTRIBUTING.md` holds the pull request and AI-usage
rules.

## Commands

- Install: `npm install`
- Dev server: `npm start` (http://localhost:8080/)
- Lint and format check, as CI runs it: `npm run check`
- Fix formatting: `npm run format`
- Build, which also type-checks: `npm run build`

There are no automated tests. CI only lints, builds and checks commit messages,
so test changes by hand in the browser with a real save.

## Code style

- TypeScript is strict, with `exactOptionalPropertyTypes`. Don't use `any` or
  unnecessary type assertions.
- Follow `eslint.config.mjs`: sorted imports and object keys, `type` instead of
  `interface`, 120-column lines, 4-space indent (2 for CSS, HTML and YAML).
- Run `npm run format` instead of formatting by hand, and don't reformat code
  you aren't changing.
- Add JSDoc to new exported functions, like the existing code. Keep code
  comments short; longer explanations go in the pull request description. Don't
  reference issues in code.
- Build the interface with plain DOM APIs, Bootstrap 5.3 and Bootstrap Icons.
  Don't add frameworks or runtime dependencies without prior approval.
- Support both themes: check new styles with `[data-bs-theme='dark']` (see
  `themes.ts`).

## Save file safety

- A save that is opened and downloaded without edits must be byte-for-byte
  identical to the original file.
- Changes to `parser.ts`, `importer.ts` or `exporter.ts` must keep older save
  formats working. Formats differ by `railroad.saveGame.version`; see the
  version constants at the top of `Studio.ts`.
- Values written to a save must fit their GVAS type: `IntProperty` is a signed
  32-bit integer and `FloatProperty` is a 32-bit float.
- After changing `studio.railroad`, call `studio.recordEdit()` with a label for
  the History page and functions that undo and redo the change, or
  `studio.setMapModified()` if it can't be undone, which also clears the undo
  history. Either one updates the Download button and leave-page warning. Pass
  `true` as the last argument to either one if splines changed. Map tools patch
  the SVG instead of redrawing it, in both directions; see `RailroadMap.edit()`.
- Never commit save files.

## Git and pull requests

- The default branch is `mainline`. Branch from it. Every push to `mainline`
  deploys to production.
- Keep each pull request to one feature or fix; pull requests are squashed when
  merged.
- Write commit subjects as short imperative sentences, such as
  `Fix frame type filter for aliased types`.
- Don't update dependencies or `package-lock.json` unless that is the task.
- In the pull request description, say what was not tested and whether the
  change could affect exported save files.
- Don't add AI session links, `Claude-Session:` trailers or "Generated with"
  footers to commit messages; CI rejects them with gitlint.
- End each commit message with a `Co-Authored-By:` line naming the AI model that
  wrote it, such as `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  Name the model, not just `Claude` or `Claude Code`; CI rejects a bare `Claude`
  trailer with gitlint.
- Follow the rules in `CONTRIBUTING.md`. Don't open issues or pull requests, or
  post comments, unless the person you are working with asks you to after
  reviewing the content.
