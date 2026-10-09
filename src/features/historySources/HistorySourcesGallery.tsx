import "./historySources.css";
import "../subjectHub/subjectHub.css";
import "../../components/story/chronicle/chronicle.css";
import { useState } from "react";
import {
  HistoricalVisual,
  HistorySourceInfo,
  HistoryTopicSources,
} from "./HistorySources";
import {
  ChronicleMap,
  ChronicleLandscape,
} from "../../components/story/chronicle/ChroniclePrimitives";
import { CHRONICLE_LAYERS } from "../../data/story/chronicle/courseDefinition";
import { SubjectMotif } from "../subjectHub/StudioPresentation";
import type { HistoryLanguage } from "./types";
export function HistorySourcesGallery() {
  const [language, setLanguage] = useState<HistoryLanguage>("kk"),
    [selected, setSelected] = useState<string>();
  return (
    <main
      style={{
        maxWidth: 960,
        margin: "auto",
        padding: 20,
        background: "#0b1220",
        color: "#f8fafc",
        minHeight: "100vh",
        fontFamily: "Manrope,system-ui",
      }}
    >
      <h1>History sources / authenticity</h1>
      <button
        type="button"
        onClick={() => setLanguage(language === "kk" ? "ru" : "kk")}
      >
        {language === "kk" ? "RU" : "KAZ"}
      </button>
      <h2>Foundation</h2>
      <HistoryTopicSources topicId="khanate_foundation" language={language} />
      <h2>Chronicle</h2>
      <ChronicleLandscape />
      <ChronicleMap
        layers={CHRONICLE_LAYERS}
        selected={selected}
        disabled={false}
        onSelect={setSelected}
      />
      <output id="selection">{selected ?? "none"}</output>
      <h2>Rights review · blocked image</h2>
      <HistoricalVisual assetId="legacy-history-cover" language={language} />
      <HistorySourceInfo assetId="commons-khanate-16c" language={language} />
      <h2>Studio · symbolic scene</h2>
      <div style={{ position: "relative", height: 300 }}>
        <SubjectMotif subjectId="history" language={language} />
      </div>
    </main>
  );
}
