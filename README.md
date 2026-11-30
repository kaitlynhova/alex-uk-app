# Alexandra’s Role Radar

Role Radar lets Alexandra browse UK marketing roles by workplace, salary, visa sponsorship and employer sponsor licence. The supplied HTML edition includes the app, fonts, icons and role snapshot in `index.html`.

Open `index.html` directly in a browser, or run `npm start` with Node.js 22 or later and visit [the local app](http://127.0.0.1:3000). Set `PORT` to use another port.

Search, filters and saved roles work offline. The shortlist is stored in the browser for the copy you use. **Find new roles** checks employer boards over the internet. For verification against a newer sponsor-register edition, use **Open live website** in the app.

## Checks

Run `npm test` to check the HTTP entry points. The browser checks exercise offline search, saved roles and mobile filters in Chromium.

```sh
npm ci
npx playwright install chromium
npm run test:browser
```
