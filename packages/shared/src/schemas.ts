import { z } from "zod";

export const DifficultySchema = z.enum(["EASY", "MEDIUM", "HARD"]);

export const SubmissionStatusSchema = z.enum([
  "PENDING",
  "RUNNING",
  "ACCEPTED",
  "WRONG_ANSWER",
  "TIME_LIMIT_EXCEEDED",
  "MEMORY_LIMIT_EXCEEDED",
  "RUNTIME_ERROR",
  "COMPILATION_ERROR",
]);

export const TestResultStatusSchema = z.enum(["PASSED", "FAILED", "ERROR"]);

export const MessageRoleSchema = z.enum(["USER", "ASSISTANT", "SYSTEM"]);

export const CodeExecutionRequestSchema = z.object({
  code: z.string().min(1),
  input: z.string(),
  language: z.string().default("javascript"),
  timeLimit: z.number().positive().default(5000),
  memoryLimit: z.number().positive().default(256),
});

export const CreateProblemSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  difficulty: DifficultySchema,
  category: z.string().min(1),
  timeLimit: z.number().positive().default(5000),
  memoryLimit: z.number().positive().default(256),
  testCases: z.array(
    z.object({
      input: z.string(),
      output: z.string(),
      isHidden: z.boolean().default(false),
    })
  ),
});

export const SubmitCodeSchema = z.object({
  problemId: z.string().min(1),
  code: z.string().min(1),
  language: z.string().default("javascript"),
});

export const ChatMessageSchema = z.object({
  content: z.string().min(1),
  role: MessageRoleSchema.optional().default("USER"),
  sessionId: z.string().optional(),
});

export const WebSocketMessageSchema = z.object({
  type: z.enum(["chat", "submission", "execution", "error"]),
  payload: z.any(),
  timestamp: z
    .date()
    .optional()
    .default(() => new Date()),
});
