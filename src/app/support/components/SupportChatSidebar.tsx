import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

export interface UserChat {
  id: string;
  name: string | null;
  phone: string;
  playerId: string;
  lastMessage?: string;
  lastMessageTime?: string | Date;
}

interface SupportChatSidebarProps {
  users: UserChat[];
  selectedUser: UserChat | null;
  searchQuery: string;
  isLoadingUsers: boolean;
  onSearchChange: (q: string) => void;
  onSelectUser: (u: UserChat) => void;
}

export function SupportChatSidebar({
  users,
  selectedUser,
  searchQuery,
  isLoadingUsers,
  onSearchChange,
  onSelectUser,
}: SupportChatSidebarProps) {
  return (
    <div className="w-1/3 md:w-1/4 border-r flex flex-col bg-gray-50/50">
      <div className="p-4 border-b bg-white">
        <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
          <i className="fas fa-comments text-blue-500"></i> Support Chats
        </h2>
        <div className="relative">
          <Input
            placeholder="Search user ID or phone..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-8"
          />
          <i className="fas fa-search absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs"></i>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {users.map((u) => {
            const isSelected = selectedUser?.id === u.id;
            return (
              <div
                key={u.id}
                onClick={() => onSelectUser(u)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                  isSelected
                    ? "bg-blue-50 text-blue-900 border-l-4 border-blue-500"
                    : "hover:bg-gray-100"
                }`}
              >
                <Avatar className="w-10 h-10 border shadow-sm">
                  <AvatarImage
                    src={`https://api.dicebear.com/7.x/bottts/svg?seed=${u.playerId}`}
                  />
                  <AvatarFallback>{u.name ? u.name[0] : "P"}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <p className="font-semibold text-sm text-gray-900 truncate">
                      {u.name || `User ${u.playerId}`}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500 truncate mb-1">
                    ID: <span className="font-mono">{u.playerId}</span>
                  </p>
                  {u.lastMessage && (
                    <p className="text-xs text-gray-400 truncate italic">
                      {u.lastMessage}
                    </p>
                  )}
                </div>
              </div>
            );
          })}

          {users.length === 0 && !isLoadingUsers && (
            <div className="p-8 text-center text-gray-400">
              <i className="fas fa-user-slash text-2xl mb-2 block"></i>
              No active chat users found
            </div>
          )}
          {isLoadingUsers && users.length === 0 && (
            <div className="p-8 text-center text-gray-400">
              <i className="fas fa-spinner animate-spin text-xl mr-2"></i>
              Loading...
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
