export interface RpgSystem {
  id: number;
  slug: string;
  name: string;
  language: string;
  response_language: string;
}

export interface ConversationSummary {
  id: number;
  system_slug: string;
  title: string | null;
  created_at: string;
}

export interface SourceCitation {
  book: string;
  filename: string;
  excerpt: string;
  file_id: string;
}

export interface ChatMessage {
  id: number;
  role: "user" | "assistant" | string;
  content: string;
  response_id: string | null;
  citations: SourceCitation[];
  created_at: string;
}

export interface ConversationDetail extends ConversationSummary {
  messages: ChatMessage[];
}

export interface AnswerResponse {
  message_id: number;
  answer: string;
  sources: SourceCitation[];
  response_id: string;
}
