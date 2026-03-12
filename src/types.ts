export type DetailOption = {
  id: string;
  label: string;
};

export type DetailField =
  | {
      id: string;
      label: string;
      kind: "radio";
      options: DetailOption[];
    }
  | {
      id: string;
      label: string;
      kind: "text" | "number";
      placeholder: string;
    };

export type ChecklistItem = {
  id: string;
  label: string;
  details?: DetailField[];
};

export type ChecklistSection = {
  id: string;
  title: string;
  items: ChecklistItem[];
};

export type ScoreRule = {
  id: string;
  item: string;
  rule: string;
};

export type ScoreBand = {
  range: string;
  label: string;
};

export type Tier = {
  id: string;
  title: string;
  summary: string;
  points: string[];
};

export type ChecklistDraft = {
  listingName: string;
  listingAddress: string;
  checks: Record<string, boolean>;
  details: Record<string, Record<string, string>>;
  scores: Record<string, string>;
  media: MediaItem[];
};

export type SavedRecord = {
  id: string;
  createdAt: string;
  updatedAt: string;
  draft: ChecklistDraft;
};

export type MediaItem = {
  id: string;
  type: "image" | "video";
  url: string;
  thumbUrl?: string;
  name: string;
};
