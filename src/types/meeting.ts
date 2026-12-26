export type Lang = "en" | "ar";

export interface LocalizedText {
  en: string;
  ar: string;
}

export type DecisionStatus =
  | "pending"
  | "approved"
  | "needs_clarification"
  | "deferred"
  | "rejected";

export type WorkspaceSection =
  | "overview"
  | "agenda"
  | "requirements"
  | "workflows"
  | "decisions"
  | "summary";

export interface WorkflowStep {
  id: string;
  actor: string; // e.g. "Partner", "KAM", "Finance", "Legal", "Management", "Elsa", "UAE PASS"
  system: string; // e.g. "Partners Portal", "Fazaa Unified", "Website", "Firebase"
  title: LocalizedText;
  description: LocalizedText;
  badge?: LocalizedText; // e.g. "Parallel", "Automated", "New Step"
}

export interface BeforeAfterItem {
  id: string;
  before: LocalizedText;
  after: LocalizedText;
}

export interface Requirement {
  id: string;
  code: string; // e.g. "REQ-01"
  title: LocalizedText;
  requestedBy: LocalizedText; // strictly documented or "Not specified in source"
  source: string; // matches ConfigLists.sources
  requirementType: string; // "New" | "Change" | "Existing Gap" | custom
  affectedModules: string[];
  currentState: LocalizedText;
  requestedState: LocalizedText;
  proposedImplementation: LocalizedText; // always shown with PROPOSAL badge
  impactAnalysis: LocalizedText;
  decisionQuestions: LocalizedText[];
  showBeforeAfter: boolean;
  beforeAfter: BeforeAfterItem[];
  showWorkflow: boolean;
  workflowTitle?: LocalizedText;
  workflow: WorkflowStep[];
  decision: DecisionStatus;
  targetPhase: string; // e.g. "Phase 1", "Phase 2", "Backlog", ""
  decisionOwner: string; // e.g. "Fazaa", "Tatweer", "Joint"
  notes: string;
  discussed: boolean;
  updatedAt: string;
}

export interface Topic {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  moduleTag: string; // e.g. "M01 · Memberships"
  icon: string; // lucide icon key
  accent: "blue" | "cyan" | "gold" | "emerald" | "indigo" | "amber";
  completed: boolean;
  requirements: Requirement[];
}

export interface OverviewKpi {
  id: string;
  label: LocalizedText;
  value: string;
  sublabel: LocalizedText;
  tone: "navy" | "blue" | "emerald" | "gold" | "amber";
}

export interface CoverageStat {
  covered: number;
  partlyCovered: number;
  notCovered: number;
  total: number;
}

export interface NextAction {
  id: string;
  title: LocalizedText;
  owner: string;
  dueDate: string;
  priority: "high" | "medium" | "low";
  status: "open" | "in_progress" | "done";
  relatedReqCode?: string;
}

export interface ConfigLists {
  sources: string[];
  requirementTypes: string[];
  modules: string[];
  actors: string[];
  phases: string[];
}

export interface Meeting {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  eyebrow: LocalizedText;
  clientName: LocalizedText;
  meetingDate: string;
  facilitator: string;
  overviewSummary: LocalizedText;
  overviewKpis: OverviewKpi[];
  coverageStats: CoverageStat;
  topics: Topic[];
  nextActions: NextAction[];
  configLists: ConfigLists;
  createdAt: string;
  updatedAt: string;
}

export interface StorageHealth {
  mode: "mongodb" | "local-json";
  connected: boolean;
  dbName?: string;
  message?: string;
}
