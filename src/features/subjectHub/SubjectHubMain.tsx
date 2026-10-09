import { useEffect, useMemo, useState } from "react";
import { useApp } from "../../context/AppContext";
import { auth } from "../../lib/firebase";
import { curriculumSubject } from "../../curriculum/registry";
import { subjectHubModel, type HubEvidence } from "./model";
import { watchHubEvidence, saveHubSession } from "./service";
import { SubjectLearningHub } from "./SubjectLearningHub";
import { navigateToSubject } from "./routing";
import { tr } from "./copy";
import type { HubLanguage } from "./types";
import "./subjectHub.css";

export function SubjectHubMain({ subjectId }: { subjectId: string }) {
  const app = useApp(),
    uid = app.firebaseUser?.uid;
  const authorised =
    !!uid && app.isAuthenticated && auth.currentUser?.uid === uid;
  const [language, setLanguage] = useState<HubLanguage>(() => {
    try {
      return (
        app.studyProfile?.language ??
        (localStorage.getItem("ubt_landing_language") === "ru" ? "ru" : "kk")
      );
    } catch {
      return "kk";
    }
  });
  const [revision, setRevision] = useState(0),
    [asOf, setAsOf] = useState(() => new Date().toISOString());
  const [feed, setFeed] = useState<HubEvidence>({
    status: "loading",
    events: [],
    questions: [],
    partial: false,
  });
  const subject = curriculumSubject(subjectId);
  useEffect(() => {
    setFeed({
      status: authorised ? "loading" : "signed_out",
      userId: uid,
      events: [],
      questions: [],
      partial: false,
    });
    if (!authorised || !subject || !uid) return;
    let disposed = false;
    const stop = watchHubEvidence(
      uid,
      subject.questionBankAvailable,
      (value) => {
        if (!disposed) setFeed(value);
      },
      () => {
        if (!disposed)
          setFeed({
            status: "error",
            userId: uid,
            events: [],
            questions: [],
            partial: false,
          });
      },
    );
    return () => {
      disposed = true;
      stop();
    };
  }, [uid, authorised, subjectId, revision]);
  useEffect(() => {
    const timer = setInterval(() => setAsOf(new Date().toISOString()), 30000);
    return () => clearInterval(timer);
  }, []);
  const evidence: HubEvidence =
    authorised && feed.userId === uid
      ? feed
      : {
          status: authorised ? "loading" : "signed_out",
          events: [],
          questions: [],
          partial: false,
        };
  const model = useMemo(
    () => subjectHubModel(subjectId, asOf, language, evidence),
    [subjectId, asOf, language, evidence],
  );
  const back = () => {
    window.history.pushState({}, "", "/");
    app.setActiveTab("dashboard");
  };
  if (!model)
    return (
      <div className="sh-page sh-panel">
        <span className="sh-kicker">UBT SQUAD / LEARN</span>
        <h1>{tr(language, "Пән табылмады", "Предмет не найден")}</h1>
        <p>
          {tr(
            language,
            "Бұл пәннің ағымдағы оқу құрылымы қолжетімсіз.",
            "Текущая учебная структура этого предмета недоступна.",
          )}
        </p>
        <button className="sh-button" onClick={back}>
          {tr(language, "Басты бетке", "На главную")}
        </button>
      </div>
    );
  return (
    <SubjectLearningHub
      key={`${subjectId}/${uid ?? "guest"}/${language}`}
      model={model}
      language={language}
      onLanguage={setLanguage}
      onSubject={(id) => navigateToSubject(id, app.setActiveTab)}
      onBack={back}
      onRetry={() => setRevision((r) => r + 1)}
      onSave={async (result, units) => {
        if (!uid || !authorised) throw new Error("Authentication required");
        await saveHubSession(uid, result, units);
        setAsOf(new Date().toISOString());
      }}
    />
  );
}
