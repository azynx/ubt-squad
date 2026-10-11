import { existsSync, readFileSync, mkdirSync, writeFileSync, renameSync } from "node:fs";
import { resolve } from "node:path";
import { BATCH_CATALOG } from "./batchCatalog.generated";
import pilot from "./data/pilot-drafts.json";
import { mergeUnits } from "./workflow";
import { releasedUnits } from "../courseRelease";
import type { FactoryStore } from "./store";
import type { FactoryUnit } from "./types";

/** Repository drafts + local workspace overlays; no database content reads or writes.
 * Production authoring requires an explicitly configured persistent workspace.
 * Git files and course:publish remain the publication source of truth. */
export class RepositoryFactoryStore implements FactoryStore {
  private pending: Promise<unknown> = Promise.resolve();
  constructor(private directory = process.env.CONTENT_FACTORY_WORKSPACE) {}
  async read() {
    const base = [...pilot, ...BATCH_CATALOG.flatMap(b => b.seeds)] as unknown as FactoryUnit[];
    const path = this.directory && resolve(this.directory, "units.json");
    return path && existsSync(path) ? mergeUnits(base, JSON.parse(readFileSync(path, "utf8"))) : base;
  }
  async readPublished(subjectId: string, language: "kk" | "ru") {
    // This store's student API uses releasedUnits directly; legacy injected stores keep their contract.
    return (await this.read()).filter(u => u.subjectId === subjectId && u.language === language && u.status === "published");
  }
  mutate(operation: (units: FactoryUnit[]) => FactoryUnit[]): Promise<FactoryUnit[]> {
    const task = this.pending.then(async () => {
      if (!this.directory) throw Error("Repository authoring workspace is not configured; use Git and course:publish");
      const updates = operation(await this.read());
      const path = resolve(this.directory, "units.json");
      const overlay = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
      mkdirSync(this.directory, { recursive: true });
      const temporary = `${path}.${process.pid}.tmp`;
      writeFileSync(temporary, JSON.stringify(mergeUnits(overlay, updates), null, 2)); renameSync(temporary, path);
      return updates;
    });
    this.pending = task.catch(() => {}); return task;
  }
  async saveReview(receipt: { userId: string; sessionId: string }) {
    if (!this.directory) throw Error("Repository authoring workspace is not configured");
    const name = Buffer.from(`${receipt.userId}/${receipt.sessionId}`).toString("hex");
    const directory = resolve(this.directory, "reviews"); mkdirSync(directory, { recursive: true });
    writeFileSync(resolve(directory, `${name}.json`), JSON.stringify(receipt, null, 2), { flag: "wx" });
  }
}
