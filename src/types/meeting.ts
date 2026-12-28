export type Lang = "en" | "ar";

export interface LocalizedText {
  en: string;
  ar: string;
}

// ================================
// EPIC 02: Users, Roles & Access
// ================================
export type UserRole = "admin" | "presenter" | "participant";

export interface VisitSession {
  sessionId: string;
  visitVersion: number;
  joinedAt: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  initials: string;
  avatarColor: string;
  passwordHash?: string; // never sent to client
  visitCount?: number;
  visitSessions?: VisitSession[];
  currentVisit?: VisitSession;
  createdAt: string;
  updatedAt: string;
}

export type PublicUser = Omit<User, "passwordHash">;

export type AttendanceStatus = "invited" | "joined" | "online" | "absent";

export interface MeetingParticipant {
  id: string;
  meetingId: string;
  userId: string;
  roleInMeeting: "host" | "participant";
  attendanceStatus: AttendanceStatus;
  invitedAt: string;
  joinedAt?: string;
  lastSeenAt?: string;
  // Populated for UI convenience
  user?: PublicUser;
}

// ================================
// EPIC 01: Meeting Lifecycle
// ================================
export type MeetingStatus =
  | "draft"
  | "scheduled"
  | "in_progress"
  | "paused"
  | "completed"
  | "archived";

// ================================
// EPIC 06: Discussion vs Decisions
// ================================
export type DiscussionStatus =
  | "not_started"
  | "in_progress"
  | "discussed"
  | "skipped";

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
  | "flows"
  | "notes"
  | "decisions"
  | "summary"
  | "library"
  | "builder";

// ================================
// EPIC 05: Enhanced Workflows
// ================================
export interface WorkflowStep {
  id: string;
  actor: string;
  system: string;
  title: LocalizedText;
  description: LocalizedText;
  badge?: LocalizedText;
  /** Optional parallel lane identifier (steps sharing the same parallelGroup render side-by-side) */
  parallelGroup?: string;
  /** Optional decision branch note (e.g. "If Returned → Revision", "If Value > 100K → L5") */
  branchLabel?: LocalizedText;
  /** Optional synchronized visual target in the annotated screen gallery. */
  linkedScreenId?: string;
  /** Optional synchronized callout target inside linkedScreenId. */
  linkedCalloutId?: string;
  /** Presenter-facing note shown beside the linked screen. */
  screenNote?: LocalizedText;
}

/** Exact step material supplied by the current presentation package. */
export interface PresentationWorkflowStep extends WorkflowStep {
  sourceShot?: string;
  sourceResult?: LocalizedText;
}

export interface BeforeAfterItem {
  id: string;
  before: LocalizedText;
  after: LocalizedText;
}

export interface ScreenCallout {
  id: string;
  /** Horizontal position in percent (0..100) */
  x: number;
  /** Vertical position in percent (0..100) */
  y: number;
  title: LocalizedText;
  detail: LocalizedText;
  tone?: "blue" | "gold" | "emerald" | "rose";
}

export interface ScreenAttachment {
  id: string;
  imageUrl: string;
  kind?: "screen" | "input" | "deck";
  title: LocalizedText;
  caption: LocalizedText;
  portal: string;
  liveUrl?: string;
  badge?: LocalizedText;
  callouts?: ScreenCallout[];
}

export interface StoryTestCase {
  id: string;
  title: string;
  type: string;
  precondition?: string;
  steps?: string;
  expected?: string;
}

// ================================
// EPIC 01 & 06: Master Library Entities
// ================================
export interface MasterModule {
  id: string;
  code: string; // e.g. "M01", "M02"
  title: LocalizedText;
  description: LocalizedText;
  icon: string;
  order: number;
  version: number;
  updatedAt: string;
}

export interface MasterTopic {
  id: string;
  moduleId: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  moduleTag: string;
  icon: string;
  accent: "blue" | "cyan" | "gold" | "emerald" | "indigo" | "amber";
  order: number;
  version: number;
  updatedAt: string;
}

export interface MasterRequirement {
  id: string;
  code: string; // e.g. "REQ-01"
  moduleId: string;
  topicId: string;
  version: number;
  title: LocalizedText;
  /** Never invent requester: use "Not Specified" when unknown */
  requestedBy: LocalizedText;
  source: string;
  /** Supports multiple source documents */
  sources: string[];
  sourceRef: string;
  relatedUserStoryIds: string[];
  relatedBusinessRules: string[];
  affectedModules: string[];
  requirementType: string;
  currentState: LocalizedText;
  requestedState: LocalizedText;
  proposedImplementation: LocalizedText;
  impactAnalysis: LocalizedText;
  dependencies: LocalizedText[];
  acceptanceCriteria: LocalizedText[];
  decisionQuestions: LocalizedText[];
  showBeforeAfter: boolean;
  beforeAfter: BeforeAfterItem[];
  showWorkflow: boolean;
  workflowTitle?: LocalizedText;
  workflow: WorkflowStep[];
  /** Optional rich User Story / Live Portal metadata (for generated meeting packages & live demos) */
  personaId?: string;
  personaName?: LocalizedText;
  portal?: string;
  epicTitle?: string;
  featureTitle?: string;
  inScope?: string[];
  outScope?: string[];
  validations?: string[];
  testCases?: StoryTestCase[];
  screenshots?: ScreenAttachment[];
  liveUrl?: string;
  storyOrigin?: "master" | "excel_updated" | "live_discovery";
  updatedAt: string;
}

// ================================
// EPIC 01: Meeting-Specific Agenda
// ================================
export interface MeetingAgendaItem {
  id: string;
  meetingId: string;
  order: number;
  itemType: "library_topic" | "custom";
  /** True when generated specifically for this isolated meeting package (not pulled from Master Library) */
  isMeetingScoped?: boolean;
  moduleId?: string;
  topicId?: string;
  selectedRequirementIds: string[];
  estimatedMinutes?: number;
  customTitle?: LocalizedText;
  customDescription?: LocalizedText;
  discussionStatus: DiscussionStatus;
  completed: boolean;
  /** Snapshot preserves historical meeting view even if Master content changes later */
  topicSnapshot?: MasterTopic;
  requirementSnapshots?: MasterRequirement[];
  updatedAt: string;
}

// ================================
// EPIC 03 & 04: Contextual Notes
// ================================
export type NoteTargetType =
  | "agenda_item"
  | "module"
  | "topic"
  | "requirement"
  | "current_state"
  | "requested_change"
  | "proposed_implementation"
  | "impact_analysis"
  | "business_rule"
  | "decision_question"
  | "workflow_step"
  | "before_after"
  | "diagram"
  | "decision";

export type NoteCategory =
  | "general"
  | "question"
  | "feedback"
  | "change_request"
  | "concern"
  | "action_item";

export type NoteVisibility = "personal" | "host_shared" | "all_participants";

export interface NoteRevision {
  version: number;
  content: string;
  editedAt: string;
  visitVersion?: number;
}

export interface ContextualNote {
  id: string;
  meetingId: string;
  authorUserId: string;
  authorName: string;
  authorInitials: string;
  authorRole: UserRole;
  /** Participant visit session tracking so returning participants create distinct versions (v1, v2, v3...) */
  visitSessionId?: string;
  visitVersion?: number;
  visitStartedAt?: string;
  /** Edit revision version of this individual note */
  noteVersion?: number;
  revisions?: NoteRevision[];
  moduleId?: string;
  topicId?: string;
  requirementId?: string;
  targetSection?: WorkspaceSection;
  selectedSnippet?: string;
  targetElementType: NoteTargetType;
  targetElementId: string;
  targetElementTitle: LocalizedText;
  /** Preserved breadcrumb trail even if element is removed/changed */
  contextTrail: LocalizedText;
  contentVersion: number;
  content: string;
  category: NoteCategory;
  visibility: NoteVisibility;
  resolved: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

// ================================
// EPIC 06: Decisions & History
// ================================
export interface DecisionHistoryEntry {
  id: string;
  previousDecision: DecisionStatus;
  newDecision: DecisionStatus;
  decidedByUserId: string;
  decidedByName: string;
  decidedAt: string;
  targetPhase: string;
  decisionOwner: string;
  supportingNotes: string;
}

export interface MeetingDecision {
  id: string;
  meetingId: string;
  requirementId: string;
  requirementCode: string;
  requirementTitle: LocalizedText;
  topicId?: string;
  discussionStatus: DiscussionStatus;
  decision: DecisionStatus;
  decisionOwner: string;
  decidedByUserId?: string;
  decidedByName?: string;
  decidedAt?: string;
  targetPhase: string;
  supportingNotes: string;
  history: DecisionHistoryEntry[];
  updatedAt: string;
}

// ================================
// EPIC 06: Action Items
// ================================
export interface NextAction {
  id: string;
  meetingId: string;
  title: LocalizedText;
  description?: LocalizedText;
  owner: string;
  dueDate: string;
  priority: "high" | "medium" | "low";
  status: "open" | "in_progress" | "done";
  relatedReqId?: string;
  relatedReqCode?: string;
  relatedNoteId?: string;
  createdByUserId?: string;
  createdAt: string;
  updatedAt: string;
}

// ================================
// EPIC 05: Live Presentation Sync
// ================================
export interface PresentationSession {
  meetingId: string;
  activeTopicId: string;
  activeRequirementId: string;
  activeStep: number; // 0..4
  expandAll: boolean;
  activeWorkflowStep: number;
  updatedByUserId: string;
  updatedByName: string;
  updatedAt: string;
}

// ================================
// EPIC 10: Activity History
// ================================
export interface ActivityHistoryEntry {
  id: string;
  meetingId?: string;
  actorUserId: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

// ================================
// Meeting Header & Overview Config
// ================================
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

export interface ConfigLists {
  sources: string[];
  requirementTypes: string[];
  modules: string[];
  actors: string[];
  phases: string[];
}

export interface MeetingRecord {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  objective: LocalizedText;
  description: LocalizedText;
  eyebrow: LocalizedText;
  clientName: LocalizedText;
  meetingDate: string;
  facilitator: string;
  status: MeetingStatus;
  /** Published meetings are eligible to appear to participants during their live window. */
  isPublished?: boolean;
  /** ISO timestamps used to decide when a scheduled meeting is visible to participants. */
  scheduledStartAt?: string;
  scheduledEndAt?: string;
  publishedAt?: string;
  inviteToken: string;
  hostUserId: string;
  overviewSummary: LocalizedText;
  overviewKpis: OverviewKpi[];
  coverageStats: CoverageStat;
  configLists: ConfigLists;
  nextMeetingRecommendations: LocalizedText;
  createdAt: string;
  updatedAt: string;
}

// ================================
// Resolved Meeting View (API Payload — Strictly Filtered to Meeting Agenda!)
// ================================
export interface ResolvedRequirement extends MasterRequirement {
  discussionStatus: DiscussionStatus;
  decision: DecisionStatus;
  targetPhase: string;
  decisionOwner: string;
  decidedByName?: string;
  decidedAt?: string;
  supportingNotes: string;
  decisionHistory: DecisionHistoryEntry[];
  /** True if the requirement was removed from Master Library after being snapshotted */
  isArchivedSnapshot?: boolean;
}

export interface ResolvedAgendaTopic {
  agendaItemId: string;
  itemType: "library_topic" | "custom";
  order: number;
  estimatedMinutes?: number;
  discussionStatus: DiscussionStatus;
  completed: boolean;
  moduleId?: string;
  moduleCode?: string;
  moduleTitle?: LocalizedText;
  topicId: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  moduleTag: string;
  icon: string;
  accent: "blue" | "cyan" | "gold" | "emerald" | "indigo" | "amber";
  requirements: ResolvedRequirement[];
}

export interface MeetingWorkspacePayload {
  meeting: MeetingRecord;
  agenda: ResolvedAgendaTopic[];
  participants: MeetingParticipant[];
  presentation: PresentationSession;
  notes: ContextualNote[];
  decisions: MeetingDecision[];
  actions: NextAction[];
  activity: ActivityHistoryEntry[];
  canManageMeeting: boolean;
  canControlPresentation: boolean;
  isReadOnly: boolean;
}

export interface StorageHealth {
  mode: "mongodb" | "local-json";
  connected: boolean;
  dbName?: string;
  message?: string;
}

// Legacy V1 compatibility aliases (kept so migration code stays strongly typed)
export interface Requirement {
  id: string;
  code: string;
  moduleId?: string;
  topicId?: string;
  version?: number;
  title: LocalizedText;
  requestedBy: LocalizedText;
  source: string;
  sources?: string[];
  sourceRef?: string;
  relatedUserStoryIds?: string[];
  relatedBusinessRules?: string[];
  affectedModules: string[];
  requirementType: string;
  currentState: LocalizedText;
  requestedState: LocalizedText;
  proposedImplementation: LocalizedText;
  impactAnalysis: LocalizedText;
  dependencies?: LocalizedText[];
  acceptanceCriteria?: LocalizedText[];
  decisionQuestions: LocalizedText[];
  showBeforeAfter: boolean;
  beforeAfter: BeforeAfterItem[];
  showWorkflow: boolean;
  workflowTitle?: LocalizedText;
  workflow: WorkflowStep[];
  personaId?: string;
  personaName?: LocalizedText;
  portal?: string;
  epicTitle?: string;
  featureTitle?: string;
  inScope?: string[];
  outScope?: string[];
  validations?: string[];
  testCases?: StoryTestCase[];
  screenshots?: ScreenAttachment[];
  liveUrl?: string;
  storyOrigin?: "master" | "excel_updated" | "live_discovery";
  decision: DecisionStatus;
  targetPhase: string;
  decisionOwner: string;
  notes: string;
  discussed?: boolean;
  updatedAt: string;
}

export interface Topic {
  id: string;
  moduleId?: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  moduleTag: string;
  icon: string;
  accent: "blue" | "cyan" | "gold" | "emerald" | "indigo" | "amber";
  order?: number;
  version?: number;
  completed: boolean;
  requirements: Requirement[];
  updatedAt?: string;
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
  nextActions: Array<{
    id: string;
    title: LocalizedText;
    owner: string;
    dueDate: string;
    priority: "high" | "medium" | "low";
    status: "open" | "in_progress" | "done";
    relatedReqCode?: string;
  }>;
  configLists: ConfigLists;
  createdAt: string;
  updatedAt: string;
}
