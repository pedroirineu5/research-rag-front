import type {
  AnswerResponse,
  ChatMessage,
  ConversationDetail,
  ConversationSummary,
} from "../types";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createConversation,
  getConversation,
  listConversations,
  listSystems,
  sendConversationMessage,
} from "../api";

export const chatQueryKeys = {
  systems: ["rpg-systems"] as const,
  conversations: ["conversations"] as const,
  conversation: (id: number) => ["conversation", id] as const,
};

export function useSystemsQuery() {
  return useQuery({
    queryKey: chatQueryKeys.systems,
    queryFn: listSystems,
    staleTime: 1000 * 60 * 10,
  });
}

export function useConversationsQuery() {
  return useQuery({
    queryKey: chatQueryKeys.conversations,
    queryFn: listConversations,
    staleTime: 1000 * 30,
  });
}

export function useConversationDetailQuery(conversationId: number | null) {
  return useQuery({
    queryKey:
      conversationId !== null
        ? chatQueryKeys.conversation(conversationId)
        : ["conversation", "none"],
    queryFn: () => getConversation(conversationId as number),
    enabled: conversationId !== null,
    staleTime: 1000 * 30,
  });
}

export function useCreateConversationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (systemSlug: string) => createConversation(systemSlug),
    onSuccess: (created) => {
      queryClient.setQueryData<ConversationSummary[]>(
        chatQueryKeys.conversations,
        (old) => [
          created,
          ...(old ?? []).filter((item) => item.id !== created.id),
        ],
      );

      queryClient.setQueryData<ConversationDetail>(
        chatQueryKeys.conversation(created.id),
        {
          ...created,
          messages: [],
        },
      );
    },
  });
}

interface SendMessageParams {
  conversationId: number;
  content: string;
}

export function useSendMessageMutation() {
  const queryClient = useQueryClient();

  return useMutation<AnswerResponse, unknown, SendMessageParams>({
    mutationFn: ({ conversationId, content }) =>
      sendConversationMessage(conversationId, content),
    onSuccess: (answer, { conversationId, content }) => {
      const nowIso = new Date().toISOString();

      queryClient.setQueryData<ConversationDetail>(
        chatQueryKeys.conversation(conversationId),
        (prev) => {
          const userMsg: ChatMessage = {
            id: -Date.now(),
            role: "user",
            content,
            response_id: null,
            citations: [],
            created_at: nowIso,
          };

          const assistantMsg: ChatMessage = {
            id: answer.message_id,
            role: "assistant",
            content: answer.answer,
            response_id: answer.response_id,
            citations: answer.sources ?? [],
            created_at: nowIso,
          };

          if (!prev) {
            return {
              id: conversationId,
              system_slug: "",
              title: content.slice(0, 80),
              created_at: nowIso,
              messages: [userMsg, assistantMsg],
            };
          }

          return {
            ...prev,
            title: prev.title ?? content.slice(0, 80),
            messages: [...prev.messages, userMsg, assistantMsg],
          };
        },
      );

      queryClient.setQueryData<ConversationSummary[]>(
        chatQueryKeys.conversations,
        (old) =>
          (old ?? []).map((conv) =>
            conv.id === conversationId && !conv.title
              ? { ...conv, title: content.slice(0, 80) }
              : conv,
          ),
      );

      void queryClient.invalidateQueries({
        queryKey: chatQueryKeys.conversation(conversationId),
      });
      void queryClient.invalidateQueries({
        queryKey: chatQueryKeys.conversations,
      });
    },
  });
}
