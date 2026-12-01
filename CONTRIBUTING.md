# Contributing

Start a focused branch from main. Reproduce the behavior with a fictional ticket before editing. Keep validation on the server, preserve existing migrations and add a regression case for changes to authorization, grouping or resolution. Run npm ci, npm run build, npm test and the disposable PostgreSQL integration suite. For UI changes, run the Playwright workflow and keyboard checks. In a pull request describe the user-visible effect, actual test results and any deployment implications. Never commit session data, database URLs or provider secrets.
