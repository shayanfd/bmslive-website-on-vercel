# bmslive-website-on-vercel

Source of [BMS Live](https://bmslive.vercel.app), an interactive EV battery management simulator built with React, TypeScript and Vite.

## Run locally

```sh
npm ci
npm run dev
```

`npm run build` type-checks and builds the site into `dist/`.

## Saving Challenge results

1. Put your own spreadsheet ID in `google-apps-script/sheets-webhook.gs` and deploy it as a Google Apps Script web app.
2. Set `VITE_SHEETS_WEBHOOK_URL` to the web app's address in the Vercel project settings, then redeploy.

Without that variable the site works, but Challenge results are not saved.
