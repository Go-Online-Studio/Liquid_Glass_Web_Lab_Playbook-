export type LessonStatus = "active" | "learning" | "upcoming";

export type LessonTier = "Tier 1 · CSS + Masks" | "Tier 2 · SVG + Spring" | "Tier 2 · WebGL 2" | "Tier 3 · WebGPU + TSL";

export type ExerciseKind = "challenge" | "quiz" | "audit";

export interface LessonLevelExplanation {
  level: 1 | 2 | 3;
  badge: string;
  title: string;
  summary: string;
  bullets?: string[];
  codeTitle?: string;
  codeSnippet?: string;
}

export interface LessonExercise {
  id: string;
  lessonId: string;
  kind: ExerciseKind;
  title: string;
  difficulty: "Starter" | "Intermediate" | "Deep Dive";
  prompt: string;
  hint: string;
  targetFile?: string;
  /** For interactive MCQ / conceptual checks */
  question?: string;
  options?: {
    id: string;
    label: string;
    isCorrect: boolean;
    explanation: string;
  }[];
  /** For hands-on code modification challenges */
  starterSnippet?: string;
  solutionSnippet?: string;
  checklistSteps?: string[];
}

export interface LessonResource {
  label: string;
  url: string;
  tag: string;
}

export interface LessonDefinition {
  id: string;
  number: number;
  shortTitle: string;
  title: string;
  subtitle: string;
  weekLabel: string;
  hoursLabel: string;
  status: LessonStatus;
  tier: LessonTier;
  folderPath: string;
  codeReady: boolean;
  tags: string[];
  learningGoals: string[];
  levels: LessonLevelExplanation[];
  exercises: LessonExercise[];
  resources: LessonResource[];
}
