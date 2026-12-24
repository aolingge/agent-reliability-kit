import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { runTeamAudit } from "../src/team/teamAudit.js";

it("keeps usable history when earlier reports have missing or invalid fields", ({ onTestFinished }) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ark-history-"));
  onTestFinished(() => fs.rmSync(root, { recursive: true, force: true }));
  const outDir = ".agent-reliability/team";
  const historyDir = path.join(root, outDir, "history");
  fs.mkdirSync(historyDir, { recursive: true });
  const first = { generatedAt: "2000-01-01T00:00:00.000Z", score: 90, summary: { critical: 0, high: 1 } };
  const last = { ...first, generatedAt: "2001-01-01T00:00:00.000Z", score: 100 };
  const snapshots = {
    "a-newer": last,
    "b-older": first,
    "c-missing-date": { score: 98, summary: first.summary },
    "d-invalid-date": { ...first, generatedAt: "not a date" },
    "e-invalid-score": { ...first, score: "90" },
    "f-invalid-count": { ...first, summary: { critical: 0, high: null } }
  };
  for (const [name, data] of Object.entries(snapshots)) {
    fs.writeFileSync(path.join(historyDir, `${name}.json`), JSON.stringify(data));
  }

  const audit = runTeamAudit({ root, outDir });
  expect(audit.history).toEqual([
    { generatedAt: first.generatedAt, score: 90, critical: 0, high: 1 },
    { generatedAt: last.generatedAt, score: 100, critical: 0, high: 1 },
    audit.current
  ]);
  expect(fs.existsSync(path.join(historyDir, "c-missing-date.json"))).toBe(true);
});
