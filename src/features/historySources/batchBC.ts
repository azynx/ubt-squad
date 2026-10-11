import diagrams from "./batchBCDiagrams.json";
import sources from "./batchBCSources.json";
export interface HistoryEvidenceDiagram {
  kind: "history_evidence";
  panels: { label: string; detail: string }[];
  sequence: string[];
  causal: string[];
  limit: string;
  requestedVisuals: string[];
}
export const batchBCDiagrams = diagrams as Record<string, HistoryEvidenceDiagram>;
export const batchBCSources = sources as Record<string, {title:string;url:string;retrievedAt:string;mediaReuse:string;sha256:string;pages:string;scope:string;supportingSources?:{title:string;url:string;locator:string;sha256:string;retrievedAt:string}[]}>;
