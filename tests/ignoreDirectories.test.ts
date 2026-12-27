import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it, onTestFinished } from "vitest";
import { scanRepository } from "../src/core/scan.js";

it.each(["docs/examples/**", "docs\\examples\\**"])(
  "ignores only descendants of the directory in %s",
  (pattern) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "ark-ignore-"));
    onTestFinished(() => fs.rmSync(root, { recursive: true, force: true }));
    for (const dir of ["docs/examples/nested", "docs/examples-extra", "docs/examples2"]) {
      fs.mkdirSync(path.join(root, dir), { recursive: true });
      fs.writeFileSync(path.join(root, dir, "rules.md"), "Writing rules for this directory.\n");
    }
    fs.writeFileSync(path.join(root, "agent-reliability.config.json"), JSON.stringify({ ignore: [pattern] }));

    const report = scanRepository(root);
    expect((report.facts.memoryRuleFiles as string[]).slice().sort()).toEqual(["docs/examples-extra/rules.md", "docs/examples2/rules.md"]);
  }
);
