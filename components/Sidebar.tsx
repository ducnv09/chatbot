"use client";

import { Thread } from "@/lib/storage";
import { useState } from "react";

interface SidebarProps {
  threads: Thread[];
  currentThreadId: string | null;
  onSelectThread: (id: string) => void;
  onNewThread: () => void;
  onRenameThread: (id: string, title: string) => void;
  onDeleteThread: (id: string) => void;
}

export function Sidebar({
  threads,
  currentThreadId,
  onSelectThread,
  onNewThread,
  onRenameThread,
  onDeleteThread,
}: SidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  const handleRename = (id: string) => {
    if (editTitle.trim()) {
      onRenameThread(id, editTitle.trim());
      setEditingId(null);
      setEditTitle("");
    }
  };

  return (
    <div className="w-64 bg-gray-100 dark:bg-gray-900 border-r border-gray-300 dark:border-gray-700 flex flex-col h-screen">
      <div className="p-4 border-b border-gray-300 dark:border-gray-700">
        <button
          onClick={onNewThread}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          + New Chat
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {threads.map((thread) => (
          <div
            key={thread.id}
            className={`group relative px-4 py-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-800 ${
              currentThreadId === thread.id ? "bg-gray-200 dark:bg-gray-800" : ""
            }`}
          >
            {editingId === thread.id ? (
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onBlur={() => handleRename(thread.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleRename(thread.id);
                  if (e.key === "Escape") setEditingId(null);
                }}
                className="w-full px-2 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                autoFocus
              />
            ) : (
              <div className="flex items-center justify-between">
                <div
                  onClick={() => onSelectThread(thread.id)}
                  className="flex-1 truncate text-sm"
                >
                  {thread.title}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(menuOpen === thread.id ? null : thread.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 ml-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                >
                  ⋮
                </button>
              </div>
            )}
            {menuOpen === thread.id && (
              <div className="absolute right-4 top-10 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded shadow-lg z-10">
                <button
                  onClick={() => {
                    setEditingId(thread.id);
                    setEditTitle(thread.title);
                    setMenuOpen(null);
                  }}
                  className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Rename
                </button>
                <button
                  onClick={() => {
                    onDeleteThread(thread.id);
                    setMenuOpen(null);
                  }}
                  className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
