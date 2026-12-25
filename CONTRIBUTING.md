# Contributing to Vismriti

Bug reports, ideas and pull requests are welcome.

1. Clone the repository, open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and pick the folder.
2. Keep it plain HTML, CSS and JavaScript: no frameworks, no network requests, no new permission without a very good reason.
3. Run `npm test` before a pull request. It needs Node.js, Playwright and Chrome, and uses an empty profile, never yours.
4. If users will notice the change, bump `version` in `manifest.json` and add a line to `CHANGELOG.md`.

Your work is released under the [MIT License](LICENSE.txt). Please follow our [Code of Conduct](CODE_OF_CONDUCT.md).
