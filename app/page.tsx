"use client";

import { useEffect, useState, useRef } from "react";
import { storage, Thread, Message } from "@/lib/storage";
import { Sidebar } from "@/components/Sidebar";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";

export default function Home() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState("");
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadedThreads = storage.getThreads();
    setThreads(loadedThreads);
    if (loadedThreads.length > 0) {
      setCurrentThreadId(loadedThreads[0].id);
      setMessages(loadedThreads[0].messages);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingMessage]);

  const handleNewThread = () => {
    const newThread = storage.createThread();
    setThreads(storage.getThreads());
    setCurrentThreadId(newThread.id);
    setMessages([]);
  };

  const handleSelectThread = (id: string) => {
    const thread = storage.getThread(id);
    if (thread) {
      setCurrentThreadId(id);
      setMessages(thread.messages);
    }
  };

  const handleRenameThread = (id: string, title: string) => {
    storage.updateThread(id, { title });
    setThreads(storage.getThreads());
  };

  const handleDeleteThread = (id: string) => {
    storage.deleteThread(id);
    const updatedThreads = storage.getThreads();
    setThreads(updatedThreads);
    if (currentThreadId === id) {
      if (updatedThreads.length > 0) {
        setCurrentThreadId(updatedThreads[0].id);
        setMessages(updatedThreads[0].messages);
      } else {
        setCurrentThreadId(null);
        setMessages([]);
      }
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!currentThreadId) {
      const newThread = storage.createThread();
      setThreads(storage.getThreads());
      setCurrentThreadId(newThread.id);
    }

    const threadId = currentThreadId || storage.getThreads()[0].id;
    const userMessage: Message = { role: "user", content, ts: Date.now() };

    storage.addMessage(threadId, userMessage);
    const updatedThread = storage.getThread(threadId);
    if (updatedThread) {
      setMessages(updatedThread.messages);
      setThreads(storage.getThreads());
    }

    setIsStreaming(true);
    setStreamingMessage("");

    try {
      abortControllerRef.current = new AbortController();
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedThread?.messages || [] }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) throw new Error("Failed to fetch");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const text = decoder.decode(value, { stream: true });
          assistantContent += text;
          setStreamingMessage(assistantContent);
        }
      }

      const assistantMessage: Message = {
        role: "assistant",
        content: assistantContent,
        ts: Date.now(),
      };
      storage.addMessage(threadId, assistantMessage);
      const finalThread = storage.getThread(threadId);
      if (finalThread) {
        setMessages(finalThread.messages);
        setThreads(storage.getThreads());
      }
      setStreamingMessage("");
    } catch (error: any) {
      if (error.name !== "AbortError") {
        console.error("Error:", error);
        alert("Failed to send message. Please try again.");
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsStreaming(false);
      setStreamingMessage("");
    }
  };

  return (
    <div className="flex h-screen">
      <Sidebar
        threads={threads}
        currentThreadId={currentThreadId}
        onSelectThread={handleSelectThread}
        onNewThread={handleNewThread}
        onRenameThread={handleRenameThread}
        onDeleteThread={handleDeleteThread}
      />
      <div className="flex-1 flex flex-col">
        {messages.length === 0 && !streamingMessage ? (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <h2 className="text-2xl font-semibold mb-2">Welcome to Mini Chat</h2>
              <p>Start a conversation by typing a message below</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4">
            {messages.map((msg, idx) => (
              <ChatMessage key={idx} message={msg} />
            ))}
            {streamingMessage && (
              <ChatMessage
                message={{ role: "assistant", content: streamingMessage, ts: Date.now() }}
              />
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
        {isStreaming && (
          <div className="px-4 pb-2">
            <button
              onClick={handleStop}
              className="px-4 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
            >
              Stop
            </button>
          </div>
        )}
        <ChatInput onSend={handleSendMessage} disabled={isStreaming} />
      </div>
    </div>
  );
}
