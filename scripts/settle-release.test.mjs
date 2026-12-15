import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../settle.html", import.meta.url), "utf8");
const source = html.slice(html.lastIndexOf("<script>") + 8, html.lastIndexOf("</script>"));
const key = "settle:v4:sgt:2026-09";

// Run the shipped calculations and template functions with isolated browser storage.
// The separate Chromium suite exercises actual DOM events and layout.
function setup(memory = new Map()) {
  const storage = {
    getItem: k => memory.get(k) ?? null,
    setItem(k, v) {
      if (this.full) throw Error("Quota exceeded");
      memory.set(k, v);
    },
  };
  const document = {
    body: { clientWidth: 1366 },
    documentElement: { classList: { toggle() {} } },
    getElementById: () => ({}),
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  const core = source.slice(0, source.indexOf("const motionMedia"));
  const create = new Function("localStorage", "document", "navigator", core + `
    return {
      spaces, w: spaces[home], bridge, record, run, derive, transition, report, sheets, xlsx, tax,
      use(w, index) {
        W=w; D=derive(w); V=view(w); detail=''; reportIndex=index;
      },
      pages() {
        return [overview, review, matched, bank, vendors, followUps, approve, reports,
          sources, activity, matching, help, settings, allClients].map(fn => {
          page=fn.name;
          return shell(fn());
        });
      }
    }
  `);
  const app = create(storage, document, { platform: "Win32" });
  app.use(app.w);
  return { ...app, storage, memory };
}

function excludeBlockers(a) {
  const ids = a.derive(a.w).blockers.map(f => f.id);
  const next = a.transition(a.w.s.dec, ids, "ignore", { reason: "Under investigation" });
  a.record(a.w, "Exclude", ids, next, "Under investigation", "ignore");
}

test("the shipped script parses and all nine ledgers retain their opening figures", () => {
  assert.doesNotThrow(() => new Function(source));
  const a = setup();
  const figures = Object.values(a.spaces).map(w => {
    a.use(w);
    const d = a.derive(w);
    for (const page of a.pages()) assert.match(page, /<main id="main"/);
    assert.equal(new Set(d.matches.map(m => m.twoBId)).size, d.matches.length);
    assert.equal(d.totals.matched, d.matched.reduce((n, b) => n + a.tax(b), 0));
    const bridge = a.bridge(d);
    assert.equal(bridge.rows.reduce((n, r) => n + r.gap, 0), bridge.gap);
    return [d.matched.length, d.open.length, d.blockers.length, d.totals.matched, d.totals.risk];
  });
  assert.deepEqual(figures, [
 [12,0,0,1084806,0],[16,10,6,7415182,1274900],[14,0,0,1981862,0],
 [14,0,0,2477541,0],[15,2,2,2560555,103136],[17,0,0,3246708,0],
 [18,0,0,2334197,0],[18,0,0,2440084,0],[18,2,1,3158138,441936]
  ]);
});

test("equal total tax cannot conceal a CGST/SGST versus IGST split", () => {
  const { run, w } = setup();
  const g = w.src.twoB[0];
  const twoB = [{ ...g, cgst: 0, sgst: 0, igst: g.cgst + g.sgst }];
  const result = run({ invoices: [w.src.invoices[0]], twoB, bank: [], vendors: w.src.vendors }, w.p);
  assert.equal(result.matches.length, 0);
});

test("September reconciles to the invoice and correction requires evidence", () => {
  const { w, transition, derive, bridge, record } = setup();
  const d = derive(w);
  const { gap, rows, book, tracked } = bridge(d);
  assert.deepEqual([book, tracked, gap, rows.length], [9297582, 8690082, 607500, 4]);
  const ids = [d.flags.find(f => f.x.invoiceNo === "BPG-238").id];
  const correct = fields => record(w, "Correct", ids, transition(w.s.dec, ids, "adjust", fields), fields.reason, "adjust");
  assert.throws(() => correct({}), /dated source/);
  correct({ evidenceDate: "2026-10-15", reason: "Invoice copy BPG-238" });
  assert.equal(derive(w).totals.matched, d.totals.matched + 235000);
  assert.equal(bridge(derive(w)).book, book - 135000);
  assert.equal(bridge(derive(w)).gap, rows.filter(r => r.invoice !== "BPG-238").reduce((n,r) => n + r.gap, 0));
});

test("a draft and supplier contact remain blocking until a complete deferral", () => {
  const a = setup();
  const { w, record, transition, derive } = a;
  const ids = [derive(w).flags.find(f => f.x.invoiceNo === "BPG-238").id];
  const change = (op, fields) => record(w, op, ids, transition(w.s.dec, ids, op, fields), "", op);
  change("follow", { message: "Please check BPG-238" });
  excludeBlockers(a);
  assert.equal(derive(w).holds.length, 1);
  change("contact", { contact: "2026-10-15" });
  assert.equal(derive(w).ready, false);
  assert.throws(() => record(w, "Approve", [], w.s.dec, "Reviewed", "approve"));
  assert.throws(() => change("defer", { deferred: true, reviewOn: "2099-01-01" }));
  change("defer", { deferred: true, assigned: "Accounts", reviewOn: "2099-01-01", deferReason: "Awaiting invoice" });
  assert.equal(derive(w).ready, true);
  assert.throws(() => record(w, "Approve", [], w.s.dec, "", "approve"));
  record(w, "Approve", [], w.s.dec, "Acknowledged", "approve");
  const first = a.report();
  assert.throws(() => record(w, "Edit", [], {}), /Reopen/);
  record(w, "Reopen", [], w.s.dec, "New invoice", "reopen");
  change("reopenFlag", {});
  a.use(w, 0);
  assert.deepEqual(a.report(), first);
  const loaded = setup(a.memory);
  loaded.use(loaded.w, 0);
  assert.deepEqual(loaded.report(), first);
});

test("quota failure leaves the approved state unchanged", () => {
  const a = setup();
  excludeBlockers(a);
  const before = a.memory.get(key);
  a.storage.full = true;
  assert.throws(() => a.record(a.w, "Approve", [], a.w.s.dec, "Checked", "approve"), /Storage/);
  assert.equal(a.w.s.locked, false);
  assert.equal(a.memory.get(key), before);
});

test("stale tabs cannot overwrite a more recent decision", () => {
  const a = setup();
  const b = setup(a.memory);
  excludeBlockers(a);
  assert.throws(() => excludeBlockers(b), /Reload/);
});

test("unreadable local records survive startup", () => {
  const a = setup(new Map([[key, "broken"]]));
  assert.equal(a.memory.get(key), "broken");
  assert.throws(() => excludeBlockers(a));
});

test("legacy approvals migrate once and zero-flag exports have rectangular rows", () => {
  const period = "sgt:2026-08";
  const old = setup().spaces[period].s;
  delete old.versions[0].snapshot;
  const raw = JSON.stringify(old);
  const a = setup(new Map([["settle:v2:" + period, raw]]));
  assert.equal(a.memory.get("settle:v2:" + period), raw);
  assert.ok(JSON.parse(a.memory.get("settle:v3:" + period)).versions[0].snapshot);
  a.use(a.spaces[period]);
  const sheets = a.sheets(a.report());
  assert.equal(sheets.Flags.length, 2);
  for (const sheet of Object.values(sheets)) {
    for (const row of sheet) assert.equal(row.length, sheet[0].length);
  }
  assert.ok(a.xlsx(sheets).length > 1000);
});
