# Settle

See which GST input credit you can claim this month, and what to fix.

**[Open Settle V2](https://settle-shreeraj-narwade.vercel.app/)**

Choose **Open dashboard** to review September, or switch to **CA view** for all nine business and month combinations.

## Use offline

[Download settle.html](https://raw.githubusercontent.com/shreeraj301/settle/main/settle.html) and open the saved file in a browser. It is the same app as the hosted version, with no dependencies or network connection required.

Settle uses fictional records in its demo. Decisions are saved in the current browser. The hosted and offline copies do not share local storage; keep the offline file in the same location and browser profile to revisit your work. Export approved statements before clearing browser data.

## Build

Run `npm run build` to publish the V2 site to `dist-v2/`. The build needs Node.js but does not install dependencies. The deployed homepage uses `settle.html` unchanged. Old `/app/*` links lead to V2; the older React source is retained here for reference and is not deployed.

## License

[MIT](LICENSE)
