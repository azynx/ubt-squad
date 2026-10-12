import { HISTORY_PILOT_UNITS } from "./historyPilot";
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
import { loadReviewedContent } from "./reviewedContent";
import { SEED_LEARNING_UNITS } from "./seedContent";
import type { LearningUnit } from "./types";
import { loadHistoryReview, saveHistoryReview, type HistoryReviewPreview } from "./historyReviewClient";

export function SubjectHubMain({ subjectId }: { subjectId: string }) {
  const app = useApp(),
    uid = app.firebaseUser?.uid;
  const authorised =
    !!uid && app.isAuthenticated && auth.currentUser?.uid === uid;
  const [language, setLanguage] = useState<HubLanguage>(() => {
    try {
      const requested = new URLSearchParams(window.location.search).get("language");
      if (requested === "kk" || requested === "ru") return requested;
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
  const [content, setContent] = useState<{
    key: string;
    status: "loading" | "ready" | "error";
    units: LearningUnit[];
  }>({ key: "", status: "loading", units: [] });
  const contentKey = `${uid ?? "guest"}/${subjectId}/${language}`;
  const reviewRequested = subjectId === "history" && language === "kk" && new URLSearchParams(window.location.search).get("factoryPreview") === "history_batch_a";
  const [review,setReview] = useState<{key:string;data:HistoryReviewPreview}|null>(null);
  const [reviewError,setReviewError] = useState(false);
  const reviewKey=contentKey+"/"+revision;
  useEffect(()=>{
    const controller=new AbortController();
    setReview(null);setReviewError(false);
    if (authorised && reviewRequested) void loadHistoryReview(controller.signal).then(data=>{if(!controller.signal.aborted)setReview({key:reviewKey,data});}).catch(()=>{if(!controller.signal.aborted)setReviewError(true);});
    return ()=>controller.abort();
  },[reviewKey,authorised,reviewRequested]);
  const reviewMode=authorised && reviewRequested && review?.key===reviewKey;
  useEffect(() => {
    const controller = new AbortController();
    let disposed = false,
      busy = false;
    setContent({ key: contentKey, status: "loading", units: [] });
    if (!subject) return () => controller.abort();
    const refresh = async () => {
      if (busy) return;
      busy = true;
      try {
        const units = await loadReviewedContent(
          subjectId,
          language,
          controller.signal,
        );
        if (!disposed)
          setContent({ key: contentKey, status: "ready", units });
      } catch {
        if (!disposed)
          setContent({ key: contentKey, status: "error", units: [] });
      } finally {
        busy = false;
      }
    };
    void refresh();
    const timer = setInterval(refresh, 30000);
    return () => {
      disposed = true;
      controller.abort();
      clearInterval(timer);
    };
  }, [uid, authorised, subjectId, language, revision]);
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
    () =>
      subjectHubModel(subjectId, asOf, language, evidence, [
        ...SEED_LEARNING_UNITS,
        ...(subjectId === "history" ? HISTORY_PILOT_UNITS : []),
        ...(reviewMode ? review!.data.units : []),
        ...(content.key === contentKey && content.status === "ready"
          ? content.units
          : []),
      ]),
    [subjectId, asOf, language, evidence, content, contentKey, review, reviewMode],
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
      reviewMode={reviewMode}
      reviewError={reviewRequested && reviewError}
      language={language}
      onLanguage={setLanguage}
      onSubject={(id) => navigateToSubject(id, app.setActiveTab)}
      onBack={back}
      onRetry={() => setRevision((r) => r + 1)}
      contentStatus={
        authorised
          ? content.key === contentKey
            ? content.status
            : "loading"
          : undefined
      }
      publishedContentCount={
        authorised && content.key === contentKey && content.status === "ready"
          ? content.units.length +
            (subjectId === "history"
              ? HISTORY_PILOT_UNITS.filter((u) => u.language === language)
                  .length
              : 0)
          : undefined
      }
      onSave={async (result, units) => {
        if (!uid || !authorised) throw new Error("Authentication required");
        if (reviewMode && units.some(u=>u.status==="needs_review")) {
          await saveHistoryReview(uid,result,review!.data.digests);
          return;
        }
        await saveHubSession(uid, result, units);
        setAsOf(new Date().toISOString());
      }}
    />
  );
}
