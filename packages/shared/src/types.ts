export interface Problem {
  id: string;
  title: string;
  description: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  category: string;
  timeLimit: number;
  memoryLimit: number;
  testCases: TestCase[];
}

export interface TestCase {
  id: string;
  input: string;
  output: string;
  isHidden: boolean;
}

export interface CodeSubmission {
  id: string;
  code: string;
  language: string;
  status: SubmissionStatus;
  score?: number;
  runtime?: number;
  memory?: number;
  testResults: TestResult[];
}

export interface TestResult {
  id: string;
  input: string;
  output?: string;
  expected: string;
  status: TestResultStatus;
  runtime?: number;
  memory?: number;
}

export interface ChatMessage {
  id: string;
  content: string;
  role: "USER" | "ASSISTANT" | "SYSTEM";
  createdAt: Date;
}

export interface ChatSession {
  id: string;
  title?: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export type SubmissionStatus =
  | "PENDING"
  | "RUNNING"
  | "ACCEPTED"
  | "WRONG_ANSWER"
  | "TIME_LIMIT_EXCEEDED"
  | "MEMORY_LIMIT_EXCEEDED"
  | "RUNTIME_ERROR"
  | "COMPILATION_ERROR";

export type TestResultStatus = "PASSED" | "FAILED" | "ERROR";

export interface ExecutionResult {
  output: string;
  error?: string;
  runtime: number;
  memory: number;
  status: TestResultStatus;
}

export interface CodeExecutionRequest {
  code: string;
  input: string;
  language: string;
  timeLimit: number;
  memoryLimit: number;
}

export interface WebSocketMessage {
  type: "chat" | "submission" | "execution" | "error";
  payload: any;
  timestamp: Date;
}
