/** Optional StoryScene payload; progression remains owned by StoryChapterPlayer. */
export interface ChronicleFragment { id: string; label: string; detail: string; sourceId: string }
export interface ChronicleRegion { id: string; label: string; path: string; x: number; y: number }
export interface ChronicleMapLayer {
  id: string; label: string; caption: string;
  regions: ChronicleRegion[];
  centers?: { label: string; x: number; y: number }[];
  routes?: { path: string; label: string }[];
}
export interface ChronicleInteraction {
  kind: 'date' | 'timeline' | 'links' | 'map' | 'anachronism';
  prompt: string;
  evidence: ChronicleFragment[];
  items: { id: string; label: string }[];
  slots: string[];
  answer: string[];
  hints: [string, string, string, string];
  inconsistency: string;
  conclusion: string;
  layers?: ChronicleMapLayer[];
}
