export interface ChatMessage {
  id: string
  type: "ai" | "user" | "help-prompts" | "prompt" | "confirm" | "suggestions"
  content: string
  timestamp: Date
  helpPrompts?: string[]
  // Optional metadata for confirmation bubbles
  title?: string
  icon?: string
  // Optional suggestion list for username step
  suggestions?: string[]
}

export type RegistrationStep =
  | "email-phone"
  | "name"
  | "age"
  | "username"
  | "confirmation"
  | "completion"

export const HELP_PROMPTS = [
  "Where can I find my phone number?",
  "Where can I find my email?",
  "What is my email supposed to look like?",
  "What is my phone number supposed to look like?",
  "Why do you need my phone number?",
  "Why do you need my email address?",
]
