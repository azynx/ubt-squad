import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import express from "express";
import { initializeApp, deleteApp } from "firebase/app";
import {
  getFirestore,
  connectFirestoreEmulator,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  terminate,
} from "firebase/firestore";
import { serverDb } from "../server/firebaseServer";
import { registerTrustedMutations } from "../server/trustedMutations";
import { selectedStudySubjects } from "../src/services/studyPlanEngine";
import { studySubject } from "../src/data/study/subjectCatalog";
import type { StudyProfile } from "../src/types/study";

test(
  "private study profile rules and generic daily reward use real per-subject evidence",
  { skip: !process.env.FIRESTORE_EMULATOR_HOST },
  async () => {
    assert.equal(process.env.FIREBASE_PROJECT_ID, "demo-ubt-study");
    assert.equal(process.env.FIRESTORE_DATABASE_ID, "(default)");
    const host = process.env.FIRESTORE_EMULATOR_HOST!;
    assert.match(host, /^(127\.0\.0\.1|localhost):/);
    const rules = await fetch(
      `http://${host}/emulator/v1/projects/demo-ubt-study:securityRules`,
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
    assert.equal(rules.status, 200, await rules.text());
    const uid = "study-" + Date.now(),
      owner = initializeApp({ projectId: "demo-ubt-study" }, uid),
      other = initializeApp({ projectId: "demo-ubt-study" }, uid + "-other"),
      guest = initializeApp({ projectId: "demo-ubt-study" }, uid + "-guest");
    const ownerDb = getFirestore(owner),
      otherDb = getFirestore(other), guestDb = getFirestore(guest);
    const [hostname, port] = host.split(":");
    connectFirestoreEmulator(ownerDb, hostname, Number(port), {
      mockUserToken: { sub: uid, email: uid + "@example.com" },
    });
    connectFirestoreEmulator(otherDb, hostname, Number(port), {
      mockUserToken: { sub: uid + "-other", email: "other@example.com" },
    });
    connectFirestoreEmulator(guestDb, hostname, Number(port));
    const profile: StudyProfile = {
      version: 1,
      userId: uid,
      language: "kk",
      configurationId: "standard",
      targetScore: 120,
      examDate: "2028-06-01",
      studyDaysPerWeek: 7,
      availableMinutesPerDay: 5,
      profileSubjectIds: ["math", "cs"],
      selfAssessedLevels: {},
      updatedAt: new Date().toISOString(),
    };
    const privatePath = `users/${uid}/studyProfiles/current`;
    const deny = (promise: Promise<unknown>) =>
      assert.rejects(promise, (e: any) => e.code === "permission-denied");
    const api = express();
    api.use(express.json());
    api.use((req: any, _res, next) => {
      req.firebaseUser = { uid };
      next();
    });
    registerTrustedMutations(api);
    const server = api.listen(0, "127.0.0.1");
    await new Promise<void>((r) => server.once("listening", r));
    const call = async (body: any) => {
      const res = await fetch(
        `http://127.0.0.1:${(server.address() as any).port}/api/learning/reward`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      return { status: res.status, body: await res.json() };
    };
    try {
      // Seed an existing legacy account with historical fields, no study profile.
      await serverDb.doc(`users/${uid}`).set({
        createdAt: "2020-01-01",
        legacyField: "old-schema",
        id: uid,
        email: uid + "@example.com",
        name: "Student",
        role: "member",
        xp: 150,
        weeklyXp: 150,
        streak: 1,
        questionsToday: 0,
        totalQuestions: 0,
        correctQuestions: 0,
        accuracy: 0,
        studyMinutes: 0,
      });
      await setDoc(doc(ownerDb, privatePath), profile);
      await updateDoc(doc(ownerDb, "users", uid), {
        selectedSubjects: selectedStudySubjects(profile).map(id=>studySubject(id)!.name.kk),
      });
      assert.equal((await getDoc(doc(ownerDb,"users",uid))).data()!.createdAt,"2020-01-01");
      assert.equal(
        (await getDoc(doc(ownerDb, privatePath))).data()!.targetScore,
        120,
      );
      await deny(getDoc(doc(otherDb, privatePath)));
      await deny(getDoc(doc(guestDb, privatePath)));
      await deny(setDoc(doc(guestDb, privatePath), profile));
      await deny(setDoc(doc(otherDb, privatePath), profile));
      await deny(
        setDoc(doc(ownerDb, privatePath), {
          ...profile,
          availableMinutesPerDay: 0,
        }),
      );
      await deny(
        setDoc(doc(ownerDb, privatePath), { ...profile, userId: "victim" }),
      );
      await deny(setDoc(doc(ownerDb, privatePath), { ...profile, xp: 999 }));
      assert.equal(
        (await call({ kind: "daily", tasks: [{ completed: true }], xp: 99999 }))
          .status,
        400,
      );
      await serverDb
        .doc(`studySessions/${uid}-unselected`)
        .set({
          userId: uid,
          subjectId: "physics",
          durationMinutes: 120,
          timestamp: new Date().toISOString(),
        });
      assert.equal((await call({ kind: "daily" })).status, 400);
      for (const subjectId of selectedStudySubjects(profile))
        await setDoc(doc(ownerDb, "studySessions", uid + "-" + subjectId), {
          userId: uid,
          subjectId,
          durationMinutes: 1,
          timestamp: new Date().toISOString(),
        });
      const results = await Promise.all(
        Array.from({ length: 4 }, () =>
          call({ kind: "daily", xp: 99999, userId: "victim" }),
        ),
      );
      assert.ok(results.every((r) => r.status === 200));
      assert.equal(
        results.reduce((n, r) => n + r.body.xpAwarded, 0),
        300,
      );
      assert.equal((await getDoc(doc(ownerDb, "users", uid))).data()!.xp, 450);
    } finally {
      await new Promise<void>((r) => server.close(() => r()));
      await terminate(ownerDb);
      await terminate(otherDb);
      await terminate(guestDb);
      await deleteApp(owner);
      await deleteApp(other);
      await deleteApp(guest);
      await serverDb.terminate();
    }
  },
);
