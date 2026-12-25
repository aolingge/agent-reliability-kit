import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it, vi } from "vitest";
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

it("preserves each history snapshot when audits share a millisecond and output directory", ({ onTestFinished }) => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "ark-history-collision-"));
  onTestFinished(() => fs.rmSync(temp, { recursive: true, force: true }));
  vi.useFakeTimers({ toFake: ["Date"] });
  onTestFinished(() => vi.useRealTimers());
  vi.setSystemTime(new Date("2025-01-02T03:04:05.006Z"));

  const outDir = path.join(temp, "audit");
  const historyDir = path.join(outDir, "history");
  const roots = ["first", "second", "third"].map((name) => path.join(temp, name));
  for (const root of roots) fs.mkdirSync(root);

  runTeamAudit({ root: roots[0], outDir });
  const firstPath = path.join(historyDir, "2025-01-02T03-04-05-006Z.json");
  const firstBytes = fs.readFileSync(firstPath);
  runTeamAudit({ root: roots[1], outDir });
  const last = runTeamAudit({ root: roots[2], outDir });

  const files = fs.readdirSync(historyDir).filter((file) => file.endsWith(".json"));
  expect(files).toHaveLength(3);
  expect(fs.readFileSync(firstPath)).toEqual(firstBytes);
  expect(files.map((file) => JSON.parse(fs.readFileSync(path.join(historyDir, file), "utf8")).root).sort())
    .toEqual([...roots].sort());
  expect(last.history).toHaveLength(3);
});
