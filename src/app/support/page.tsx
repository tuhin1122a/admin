"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  SupportChatSidebar,
  UserChat,
} from "./components/SupportChatSidebar";
import {
  SupportChatThread,
  SupportMessage,
} from "./components/SupportChatThread";

const SupportPage: React.FC = () => {
  const [users, setUsers] = useState<UserChat[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserChat | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchUsers = async (query = "") => {
    setIsLoadingUsers(true);
    try {
      const url =
        query.trim() !== ""
          ? `/api/chat?search=${encodeURIComponent(query)}`
          : "/api/chat";
      const res = await fetch(url);
      if (res.ok) setUsers(await res.json());
    } catch (err) {
      console.error("Error fetching chat users:", err);
      toast.error("Failed to load chat users");
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const fetchMessages = async () => {
    if (!selectedUser) return;
    try {
      const res = await fetch(`/api/chat?userId=${selectedUser.id}`);
      if (res.ok) setMessages(await res.json());
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    fetchUsers();
    const interval = setInterval(() => {
      if (searchQuery.trim() === "") fetchUsers();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const delayDebounce = setTimeout(() => fetchUsers(searchQuery), 400);
    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (selectedUser) {
      setIsLoadingMessages(true);
      fetchMessages().then(() => setIsLoadingMessages(false));
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
    setMessages([]);
  }, [selectedUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !selectedUser) return;
    const textToSend = inputMessage.trim();
    setInputMessage("");

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        senderId: "support",
        receiverId: selectedUser.id,
        content: textToSend,
        createdAt: new Date().toISOString(),
      },
    ]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverId: selectedUser.id,
          content: textToSend,
        }),
      });
      if (!res.ok) toast.error("Failed to send message");
      else fetchMessages();
    } catch (err) {
      console.error("Error sending message:", err);
      toast.error("Failed to send message");
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] bg-white rounded-lg shadow overflow-hidden border">
      <div className="px-4 py-2.5 bg-gradient-to-r from-emerald-50 to-teal-50 border-b flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-emerald-950">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold">Tawk.to 24/7 Live Chat Active</span>
          <span className="hidden md:inline text-emerald-800/80">
            — Reply to real-time web players from the Tawk.to Agent Console, or
            manage settings in Site Settings.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/site"
            className="text-xs font-medium px-2.5 py-1 rounded border border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50 transition-colors"
          >
            Widget Settings
          </Link>
          <a
            href="https://dashboard.tawk.to"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold px-3 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
          >
            Open Tawk.to Inbox ↗
          </a>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <SupportChatSidebar
          users={users}
          selectedUser={selectedUser}
          searchQuery={searchQuery}
          isLoadingUsers={isLoadingUsers}
          onSearchChange={setSearchQuery}
          onSelectUser={setSelectedUser}
        />
        <SupportChatThread
          selectedUser={selectedUser}
          messages={messages}
          isLoadingMessages={isLoadingMessages}
          inputMessage={inputMessage}
          onInputChange={setInputMessage}
          onSendMessage={handleSendMessage}
          messagesEndRef={messagesEndRef}
        />
      </div>
    </div>
  );
};

export default SupportPage;
