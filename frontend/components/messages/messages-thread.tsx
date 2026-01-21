"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type MessageItem = {
  id?: { uuid?: string } | string;
  type?: string;
  attributes?: {
    content?: string;
    createdAt?: string;
  };
  relationships?: {
    sender?: {
      data?: { id?: { uuid?: string } | string };
    };
  };
};

type MessagesThreadProps = {
  messages: MessageItem[];
  currentUserId: string | null;
  messageText: string;
  onMessageChange: (value: string) => void;
  onSend: () => void;
  isSending?: boolean;
  placeholder?: string;
  emptyText?: string;
};

const formatMessageTime = (date: Date) =>
  date.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

export function MessagesThread({
  messages,
  currentUserId,
  messageText,
  onMessageChange,
  onSend,
  isSending = false,
  placeholder = "Send a message...",
  emptyText = "No messages yet.",
}: MessagesThreadProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">Messages</h2>
      <div className="space-y-3">
        {messages.length === 0 ? (
          <p className="text-sm text-gray-600">{emptyText}</p>
        ) : (
          messages.map((message) => {
            // @ts-ignore
            const senderId = message.relationships?.sender?.data?.id?.uuid || message.relationships?.sender?.data?.id || "";
            const isMe = Boolean(currentUserId && senderId === currentUserId);
            const createdAt = message.attributes?.createdAt
              ? new Date(message.attributes.createdAt)
              : null;
            return (
              <div
                key={message.id && typeof message.id === "object" ? message.id.uuid : message.id}
                className={`flex w-full ${isMe ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-2 text-sm ${
                    isMe
                      ? "bg-primary text-white rounded-br-sm"
                      : "bg-gray-200 text-gray-800 rounded-bl-sm"
                  }`}
                >
                  <p>{message.attributes?.content}</p>
                  {createdAt && (
                    <span className="mt-1 block text-[10px] opacity-70">
                      {formatMessageTime(createdAt)}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="space-y-3">
        <Textarea
          value={messageText}
          onChange={(event) => onMessageChange(event.target.value)}
          placeholder={placeholder}
          className="min-h-[120px]"
        />
        <Button
          type="button"
          variant="secondary-primary-outline"
          onClick={onSend}
          disabled={isSending || !messageText.trim()}
        >
          {isSending ? "Sending..." : "Send message"}
        </Button>
      </div>
    </div>
  );
}
