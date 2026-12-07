import type {
  AnswerResponse,
  ConversationDetail,
  ConversationSummary,
  RpgSystem,
} from "./types";

import { CHAT_ENDPOINTS, get, post } from "@/lib/api";

const CHAT_MESSAGE_TIMEOUT_MS = 70000;

export async function listSystems(): Promise<RpgSystem[]> {
  const response = await get<RpgSystem[]>(CHAT_ENDPOINTS.systems);

  return response.data;
}

export async function listConversations(): Promise<ConversationSummary[]> {
  const response = await get<ConversationSummary[]>(
    CHAT_ENDPOINTS.conversations,
  );

  return response.data;
}

export async function createConversation(
  systemSlug: string,
): Promise<ConversationSummary> {
  const response = await post<ConversationSummary>(
    CHAT_ENDPOINTS.conversations,
    {
      system_slug: systemSlug,
    },
  );

  return response.data;
}

export async function getConversation(
  conversationId: number,
): Promise<ConversationDetail> {
  const response = await get<ConversationDetail>(
    CHAT_ENDPOINTS.conversationDetail(conversationId),
  );

  return response.data;
}

export async function sendConversationMessage(
  conversationId: number,
  content: string,
): Promise<AnswerResponse> {
  const response = await post<AnswerResponse>(
    CHAT_ENDPOINTS.conversationMessages(conversationId),
    { content },
    { timeout: CHAT_MESSAGE_TIMEOUT_MS },
  );

  return response.data;
}
