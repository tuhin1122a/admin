import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { UserChat } from "./SupportChatSidebar";

export interface SupportMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
}

interface SupportChatThreadProps {
  selectedUser: UserChat | null;
  messages: SupportMessage[];
  isLoadingMessages: boolean;
  inputMessage: string;
  onInputChange: (v: string) => void;
  onSendMessage: () => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

export function SupportChatThread({
  selectedUser,
  messages,
  isLoadingMessages,
  inputMessage,
  onInputChange,
  onSendMessage,
  messagesEndRef,
}: SupportChatThreadProps) {
  if (!selectedUser) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-gray-400 bg-gray-50/20">
        <i className="far fa-comments text-5xl mb-3 text-gray-300"></i>
        <p className="text-base font-semibold text-gray-600">
          No Chat Selected
        </p>
        <p className="text-xs text-gray-400 mt-1 max-w-xs text-center">
          Choose a user from the sidebar list, or search for a player ID to
          begin a live conversation.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white">
      <div className="p-4 border-b flex items-center justify-between bg-white shadow-sm">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10 border shadow-sm">
            <AvatarImage
              src={`https://api.dicebear.com/7.x/bottts/svg?seed=${selectedUser.playerId}`}
            />
            <AvatarFallback>
              {selectedUser.name ? selectedUser.name[0] : "P"}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-bold text-gray-800 text-sm md:text-base">
              {selectedUser.name || `User ${selectedUser.playerId}`}
            </p>
            <p className="text-xs text-gray-500 font-mono">
              Player ID: {selectedUser.playerId} | Phone: {selectedUser.phone}
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className="bg-green-50 text-green-700 border-green-200"
        >
          Active Session
        </Badge>
      </div>

      <ScrollArea className="flex-1 p-4 bg-gray-50/50">
        {isLoadingMessages && messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-gray-400">
            <i className="fas fa-spinner animate-spin text-xl mr-2"></i> Loading
            messages...
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {messages.map((msg, index) => {
              const isAgent = msg.senderId !== selectedUser.id;
              return (
                <div
                  key={msg.id || index}
                  className={`flex items-end gap-2 ${
                    isAgent ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isAgent && (
                    <Avatar className="w-6 h-6 border">
                      <AvatarImage
                        src={`https://api.dicebear.com/7.x/bottts/svg?seed=${selectedUser.playerId}`}
                      />
                      <AvatarFallback>U</AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`max-w-[70%] p-3 rounded-xl shadow-sm text-sm ${
                      isAgent
                        ? "bg-blue-600 text-white rounded-br-none"
                        : "bg-white text-gray-800 border rounded-bl-none"
                    }`}
                  >
                    <p className="break-words whitespace-pre-wrap">
                      {msg.content}
                    </p>
                    <span
                      className={`text-[9px] block mt-1 text-right leading-none ${
                        isAgent ? "text-blue-200" : "text-gray-400"
                      }`}
                    >
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  {isAgent && (
                    <Avatar className="w-6 h-6 border">
                      <AvatarImage src="https://api.dicebear.com/7.x/bottts/svg?seed=support" />
                      <AvatarFallback>SA</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </ScrollArea>

      <div className="p-4 border-t bg-white">
        <div className="relative flex gap-2">
          <Input
            placeholder="Type a message..."
            value={inputMessage}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSendMessage();
            }}
            className="flex-1 pr-16"
          />
          <Button
            onClick={onSendMessage}
            className="bg-blue-600 hover:bg-blue-700 text-white cursor-pointer px-5"
          >
            Send <i className="fas fa-paper-plane ml-1 text-xs"></i>
          </Button>
        </div>
      </div>
    </div>
  );
}
