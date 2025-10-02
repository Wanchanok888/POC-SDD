export type ChatRole = "user" | "assistant";
export type ChatStatus = "sending" | "sent" | "received" | "error";
export type QuestionCategory = "summary" | "analysis" | "details" | "related";

export interface ChatMessage {
  id: string;
  record_id: string;
  role: ChatRole;
  content: string;
  timestamp: Date;

  // Question suggestion metadata
  is_suggested_question?: boolean;
  question_category?: QuestionCategory;
  suggestion_order?: number;

  // AI response metadata
  model_used?: string;
  token_usage?: number;
  response_time?: number;

  // Audio input metadata
  audio_input?: boolean;
  original_audio_url?: string;
  speech_confidence?: number;

  // Processing status
  status: ChatStatus;
  error_message?: string;

  created_at?: Date;
  updated_at?: Date;
}

export interface ChatSession {
  id: string;
  record_id: string;
  started_at: Date;
  last_activity: Date;
  message_count: number;
  total_tokens_used: number;

  // Session metadata
  context_summary?: string;
  session_title?: string;
  is_active: boolean;

  created_at?: Date;
  updated_at?: Date;
}

export interface CreateChatMessageData {
  record_id: string;
  role: ChatRole;
  content: string;
  is_suggested_question?: boolean;
  question_category?: QuestionCategory;
  suggestion_order?: number;
  audio_input?: boolean;
  original_audio_url?: string;
  speech_confidence?: number;
}

export interface SuggestedQuestion {
  question: string;
  category: QuestionCategory;
  order: number;
  icon?: string;
  description?: string;
}

export interface InitialSummaryResponse {
  summary: string;
  suggested_questions: SuggestedQuestion[];
}

export interface ChatAPIRequest {
  messages: ChatMessage[];
  record_context: string;
  model?: string;
  max_tokens?: number;
  temperature?: number;
  stream?: boolean;
}

export interface ChatAPIResponse {
  content: string;
  model_used: string;
  token_usage: number;
  response_time: number;
  finish_reason: string;
}

export interface VoiceInputState {
  isRecording: boolean;
  isProcessing: boolean;
  audioLevel: number;
  duration: number;
  error?: string;
}

export interface ChatSettings {
  model: "gpt-4o-mini";
  temperature: number;
  maxTokens: number;
  enableVoiceInput: boolean;
  autoScroll: boolean;
}
