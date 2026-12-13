# Settle

![Settle homepage for September 2026](docs/demo.gif)

See which GST input credit you can claim this month, and what to fix.

Live demo: https://settle-shreeraj-narwade.vercel.app/

## Standalone edition

[Download settle.html](https://raw.githubusercontent.com/shreeraj301/settle/main/settle.html) and open the saved file in a browser. The V2 standalone edition works offline. Choose **Open dashboard** to review September, or switch to **CA view** for all nine business and month combinations.

The standalone file uses fictional records and stores decisions separately from the web app. Keep the file in the same location and browser profile to revisit your work. Export approved statements before clearing browser data.

## Run the React app

```bash
npm install && npm run dev
```

Then open http://localhost:8080. Choose **Check September bills**, or **Open Shree Ganesh Traders** to skip straight to the matched month. Review a flag, correct a GSTIN, mark a vendor follow-up, approve the period, and export.

The React app is a client-only prototype. Nothing is uploaded to a server, and there is no account, database, or API. The books are for one fictional business, Shree Ganesh Traders of Aurangabad, closing September 2026. The GSTINs, invoice numbers, and amounts are made up. Every mismatch explains itself, with the rows side by side.

## License

[MIT](LICENSE)
