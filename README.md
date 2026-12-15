# Settle

[Open the dashboard](https://settle-roan.vercel.app/) to reconcile purchase books against GSTR-2B extracts. The first visit opens Shree Ganesh Traders in September 2026. Later visits return to the last client and period. Switch to CA view for all nine workspaces.

## Review a month

1. Open **Book tax** to reconcile the working register with the review totals. All calculations use integer paise.
2. Review flags against the purchase and GSTR-2B entries. BPG-238 demonstrates a mismatch. A correction requires a source reference and check date.
3. Draft supplier messages and record contact separately. A draft never sends a message. To defer a blocking follow-up, record an owner, a reason and a review date.
4. Check the approval list. Approval stores a local statement version. Reopen with a reason to continue work. Earlier approved statements remain available in Reports.

The built-in businesses and transactions are fictional. There is no live GST, accounting, bank or messaging connection. Matched tax is a reconciliation figure. Settle does not determine credit eligibility or file returns.

## Local data and offline use

Download [settle.html](https://raw.githubusercontent.com/shreeraj301/settle/main/settle.html) and open it in a modern browser with JavaScript and local storage enabled. The app embeds its fonts and icons. A downloaded copy and the hosted site use separate browser storage. File storage may vary by browser and path.

Each month can have one local restore point in Settings. A JSON archive is a reference export with no import flow. Export statements before clearing browser data. Earlier settle:v2 records are preserved. New workspaces use settle:v4. Browsers with existing books keep the previous dataset. The app copies valid legacy records into settle:v3 and reconstructs missing snapshots from saved decisions. Existing downloaded statements are unchanged. Owner and CA are views of the same local records.

## Build and verification

Use Node 22. Run these commands in the repository root.

```sh
npm run build
node --test scripts/settle-release.test.mjs
```

The production build copies settle.html unchanged to dist-v2/index.html with the social image, favicon, sitemap and robots file. Vercel serves that directory. Existing /app/* and /settle.html links redirect to the dashboard. The old React implementation and its dev server remain for reference. To preview this release, open dist-v2/index.html.

For browser checks, install dependencies with npm ci and install Chromium with npx playwright install --with-deps chromium. Run node scripts/settle-ui.mjs after building. CI also runs lint and type checking.

## Identity

Open [the usage guide](brand/Guidelines.html) locally. The Relay logo and monogram, outlined IBM Plex Sans Bold wordmark, Proof colours, Manrope type guidance and font licences are in brand/.

## License

[MIT](LICENSE)
