import { serverDb } from "../firebaseServer";
import type { Firestore } from "firebase-admin/firestore";
import type { FactoryUnit } from "./types";
import { mergeUnits } from "./workflow";
import pilot from "./data/pilot-drafts.json";
import historyBatchA from "./data/history-batch-a.json";
import mathBatchA from "./data/math-batch-a-drafts.json";
import mathBatchB from "./data/math-batch-b-drafts.json";
import mathBatchC from "./data/math-batch-c-drafts.json";

export interface FactoryStore {
  read(): Promise<FactoryUnit[]>;
  readPublished?(
    subjectId: string,
    language: "kk" | "ru",
  ): Promise<FactoryUnit[]>;
  mutate(
    operation: (units: FactoryUnit[]) => FactoryUnit[],
  ): Promise<FactoryUnit[]>;
}
const MAX_RECORDS = 5000;
/** Pilot is a private draft queue. Firestore overlays replace exact IDs,
 * including archives/rejections. Storage failures are reported, never hidden by fallback. */
export class FirestoreFactoryStore implements FactoryStore {
  constructor(
    private db: Firestore = serverDb,
    private base: readonly FactoryUnit[] = [
      ...pilot,
      ...mathBatchA,
      ...mathBatchB,
      ...mathBatchC,
      ...historyBatchA,
    ] as unknown as FactoryUnit[],
  ) {}
  async readPublished(subjectId: string, language: "kk" | "ru") {
    const snapshot = await this.db
      .collection("contentFactoryUnits")
      .where("subjectId", "==", subjectId)
      .where("language", "==", language)
      .where("status", "==", "published")
      .limit(MAX_RECORDS + 1)
      .get();
    if (snapshot.size > MAX_RECORDS)
      throw new Error("Published catalog exceeds v1 limit");
    return snapshot.docs.map((d) => d.data() as FactoryUnit);
  }
  async read() {
    const snapshot = await this.db
      .collection("contentFactoryUnits")
      .limit(MAX_RECORDS + 1)
      .get();
    if (snapshot.size > MAX_RECORDS)
      throw new Error(
        "Factory v1 catalog limit reached; partition before further generation",
      );
    return mergeUnits(
      this.base,
      snapshot.docs.map((d) => d.data() as FactoryUnit),
    );
  }
  async mutate(operation: (units: FactoryUnit[]) => FactoryUnit[]) {
    return this.db.runTransaction(async (tx) => {
      // Shared revision lock makes concurrent duplicate/version decisions serializable.
      const control = this.db.doc("contentFactoryControl/catalog");
      const lock = await tx.get(control);
      const snapshot = await tx.get(
        this.db.collection("contentFactoryUnits").limit(MAX_RECORDS + 1),
      );
      if (snapshot.size > MAX_RECORDS)
        throw new Error("Factory v1 catalog limit reached");
      const all = mergeUnits(
          this.base,
          snapshot.docs.map((d) => d.data() as FactoryUnit),
        ),
        updates = operation(all);
      if (mergeUnits(all, updates).length > MAX_RECORDS)
        throw new Error("Factory v1 catalog limit reached");
      if (updates.length > 100) throw new Error("Mutation limit exceeded");
      for (const u of updates)
        tx.set(
          this.db.doc(`contentFactoryUnits/${u.id}`),
          JSON.parse(JSON.stringify(u)),
        );
      tx.set(control, { revision: (lock.data()?.revision ?? 0) + 1 });
      return updates;
    });
  }
}
