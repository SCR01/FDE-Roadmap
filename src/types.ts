export type AppPage = "landing" | "unlock" | "roadmap";

export interface ResourceItem {
  id: string;
  title: string;
  source: string;
  type: "Guide" | "Docs" | "Essay" | "Paper" | "Spec" | "Repository";
  url: string;
  note: string;
}

export interface Checkpoint {
  id: string;
  label: string;
}

export interface BuildAssignment {
  title: string;
  summary: string;
  deliverables: string[];
  stack: string;
  estimatedTime: string;
}

export interface Chapter {
  id: string;
  number: string;
  shortTitle: string;
  title: string;
  timeline: string;
  focusArea: string;
  objective: string;
  introParagraph: string;
  fieldNote: string;
  resources: ResourceItem[];
  build: BuildAssignment;
  checkpoints: [Checkpoint, Checkpoint, Checkpoint];
}

export interface RoadmapProgress {
  completedCheckpointIds: string[];
  activeChapterId: string;
  completedAt: string | null;
  celebrationDismissed: boolean;
}

export interface UnlockState {
  isUnlocked: boolean;
  postUrl: string;
  unlockedAt: string | null;
}
