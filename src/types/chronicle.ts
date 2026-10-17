export interface ChronicleFragment {
  id: string;
  label: string;
  detail: string;
  sourceId: string;
}

export interface ChronicleRegion {
  id: string;
  label: string;
  path: string;
  x: number;
  y: number;
}

export interface ChronicleCenter {
  label: string;
  x: number;
  y: number;
}

export interface ChronicleMapLayer {
  id: string;
  label: string;
  caption?: string;
  regions: ChronicleRegion[];
  centers?: ChronicleCenter[];
}

export interface ChronicleItem {
  id: string;
  label: string;
}

export interface ChronicleInteraction {
  kind: 'date' | 'links' | 'map';
  prompt: string;
  evidence: ChronicleFragment[];
  items: ChronicleItem[];
  slots: string[];
  answer: string[];
  hints: string[];
  inconsistency: string;
  conclusion: string;
  layers?: ChronicleMapLayer[];
}
