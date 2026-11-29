# Contributing to Railroad Studio

Thanks for your interest in improving Railroad Studio! Bug fixes, editor
improvements, new frame and industry data, and documentation are all welcome.
Please read this page before opening a pull request.

## Before you start

- Small bug fixes can go straight to a pull request.
- For new features or larger changes, open an issue first and wait until we
  agree on the approach. A proposal covering several features is fine as one
  issue, but each feature gets its own pull request that references the issue.
- Search the existing issues and pull requests before starting, in case someone
  is already working on it.

## Development setup

You need Node.js 24 and npm, the same versions CI uses.

| Command          | What it does                                                   |
| ---------------- | -------------------------------------------------------------- |
| `npm install`    | Install the build dependencies                                 |
| `npm start`      | Run the dev server on [localhost:8080](http://localhost:8080/) |
| `npm run check`  | Run Prettier and ESLint, as CI does                            |
| `npm run format` | Fix formatting and auto-fixable lint errors                    |
| `npm run build`  | Build `railroad.studio/studio.js`, including type checks       |

The [README](README.md) explains how a save is parsed, edited and exported, and
describes the main types.

## Pull request requirements

- Target the `mainline` branch. Pull requests are squashed when merged, and
  every merge to `mainline` is deployed to [railroad.studio](https://railroad.studio/)
  straight away.
- Keep each pull request to one feature or fix. Pull requests over one thousand
  lines of code that weren't agreed in an issue first will be asked to split up.
- Leave out unrelated refactors, renames, reformatting and dependency updates.
  Dependabot handles dependencies.
- Don't add runtime dependencies or frameworks without discussing it first. The
  interface uses plain DOM code, Bootstrap 5.3 and Bootstrap Icons.
- `npm run check` and `npm run build` must pass.
- Test with a real save. Railroad Studio has no automated tests, so your testing
  is what keeps people's saves safe.
    - For any change that edits or writes save data: open a save, make the change,
      download the result, open the download in Railroad Studio again, and load it
      in Railroads Online. Say which save game version you used.
    - Changes to the parser, importer or exporter must keep older save formats
      working. Test more than one save game version if you can.
    - Opening a save and downloading it without edits must produce a file that is
      byte-for-byte identical to the original.
- Interface changes need screenshots, showing before and after when an existing
  screen changes. Check both the light and dark themes.
- Interface changes should fit the design of the rest of the app. If they
  change it, explain why.
- Frame and industry shapes drawn on the map must match the game.
- Say what you did not test.
- Update the README when you change behaviour it describes.
- Write all text in English.

## Generative AI usage

You're welcome to use AI tools, including large language models (LLMs). You are
responsible for everything you submit. **By opening a pull request, you confirm
that:**

- If your changes could affect exported save files (the parser, importer and
  exporter, or any code that changes `studio.railroad`), you have said so in the
  description and tested them with a real save as described above. Reviewers
  will look at those parts closely and may ask you to explain them. A bad export
  can corrupt someone's save game.
- You have tested every change yourself, including edge cases.
- You own the rights to everything you submit, or its license and attribution are
  included.

When you use AI for any part of a pull request:

- Disclose AI use in the pull request description, using the checkbox in the
  template, and say which parts it was used for.
- In commit messages, name the AI model in a `Co-Authored-By:` trailer, such as
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, not just `Claude`.
  Don't include links to AI sessions or chats, or tool-generated footers such as
  "Generated with…". CI checks commit messages for both.
- AI tools must not open issues or pull requests, or post comments, by
  themselves. A human reads everything before it is posted and stands behind it.
- You may use AI to review pull requests, but only post findings you have checked
  and agree with. Don't reply to AI review comments with more AI output.

Instructions for AI coding agents are in [AGENTS.md](AGENTS.md).

## License

By contributing, you agree that your contributions are licensed under the
[MIT License](LICENSE).
