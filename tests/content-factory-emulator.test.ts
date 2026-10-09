import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { initializeApp, deleteApp } from "firebase/app";
import {
  initializeApp as adminApp,
  deleteApp as deleteAdminApp,
} from "firebase-admin/app";
import { getFirestore as adminFirestore } from "firebase-admin/firestore";
import {
  getFirestore,
  connectFirestoreEmulator,
  doc,
  getDoc,
  setDoc,
  terminate,
} from "firebase/firestore";
import { FirestoreFactoryStore } from "../server/contentFactory/store";
import { pilotDrafts } from "../server/contentFactory/pilotDrafts";
import { transition } from "../server/contentFactory/workflow";
import { validateUnit } from "../server/contentFactory/validation";

test(
  "real emulator denies all direct clients and atomically persists reviewed version replacement",
  { skip: !process.env.FIRESTORE_EMULATOR_HOST },
  async () => {
    const host = process.env.FIRESTORE_EMULATOR_HOST!;
    assert.match(host, /^(127\.0\.0\.1|localhost):\d+$/);
    const project = "demo-ubt-factory";
    assert.equal(process.env.FIREBASE_PROJECT_ID, project);
    const response = await fetch(
      "http://" + host + "/emulator/v1/projects/" + project + ":securityRules",
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rules: {
            files: [
              {
                name: "firestore.rules",
                content: readFileSync("firestore.rules", "utf8"),
              },
            ],
          },
        }),
      },
    );
    assert.equal(response.status, 200, await response.text());
    const suffix = Date.now(),
      seedApp = adminApp({ projectId: project }, "factory-seed-" + suffix),
      db = adminFirestore(seedApp),
      unit = pilotDrafts()[2];
    unit.logicalId = "cf_emulator_" + suffix;
    unit.id = unit.logicalId + "_v1";
    const store = new FirestoreFactoryStore(db, [unit]),
      at = new Date().toISOString(),
      actor = { id: "founder-fixture", kind: "founder" as const };
    const clients: ReturnType<typeof initializeApp>[] = [],
      dbs: ReturnType<typeof getFirestore>[] = [];
    const [hostname, port] = host.split(":");
    try {
      for (const token of [
        undefined,
        { sub: "student" },
        { sub: "other" },
        {
          sub: "founder",
          email: "dalelhanali517@gmail.com",
          email_verified: true,
        },
      ]) {
        const app = initializeApp(
          { projectId: project },
          "factory-client-" + suffix + "-" + clients.length,
        );
        clients.push(app);
        const client = getFirestore(app);
        dbs.push(client);
        connectFirestoreEmulator(
          client,
          hostname,
          Number(port),
          token ? { mockUserToken: token } : undefined,
        );
        for (const path of [
          "contentFactoryUnits/" + unit.id,
          "contentFactoryControl/catalog",
        ]) {
          await assert.rejects(
            getDoc(doc(client, path)),
            (e: any) => e.code === "permission-denied",
          );
          await assert.rejects(
            setDoc(doc(client, path), {
              status: "published",
              ...(token ? { userId: token.sub } : {}),
            }),
            (e: any) => e.code === "permission-denied",
          );
        }
      }
      const act = async (
        id: string,
        operation: "approve" | "publish" | "edit",
        extra: object = {},
      ) =>
        store.mutate((all) => {
          const u = all.find((x) => x.id === id)!;
          return transition(
            all,
            id,
            {
              operation,
              expectedRevision: u.revision,
              note: "Emulator fixture editorial decision; not a pilot review.",
              acknowledgedWarnings: validateUnit(u, all, at).warnings,
              ...extra,
            },
            actor,
            at,
          );
        });
      await act(unit.id, "approve");
      assert.equal(
        (await store.readPublished("math", "kk")).some((u) => u.id === unit.id),
        false,
      );
      await act(unit.id, "publish");
      assert.equal(
        (await store.readPublished("math", "kk")).some((u) => u.id === unit.id),
        true,
      );
      const payload = {
        ...unit.payload,
        body: unit.payload.body + " Тексеру: квадраттау.",
      };
      const [v2] = await act(unit.id, "edit", {
        payload,
        answerModel: unit.answerModel,
      });
      assert.equal(v2.status, "needs_review");
      assert.equal(
        (await db.doc("contentFactoryUnits/" + unit.id).get()).data()?.status,
        "published",
      );
      await act(v2.id, "approve");
      await act(v2.id, "publish");
      assert.equal(
        (await db.doc("contentFactoryUnits/" + unit.id).get()).data()?.status,
        "archived",
      );
      assert.equal(
        (await store.readPublished("math", "kk")).some((u) => u.id === v2.id),
        true,
      );
    } finally {
      await Promise.all(dbs.map((d) => terminate(d)));
      await Promise.all(clients.map((a) => deleteApp(a)));
      await db.doc("contentFactoryUnits/" + unit.id).delete();
      await db.doc("contentFactoryUnits/" + unit.logicalId + "_v2").delete();
      await deleteAdminApp(seedApp);
    }
  },
);
