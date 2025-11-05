export interface Message {
  role: "user" | "assistant";
  content: string;
  ts: number;
}

export interface Thread {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
}

const STORAGE_KEY = "mini-chat:threads";

export const storage = {
  getThreads(): Thread[] {
    if (typeof window === "undefined") return [];
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveThreads(threads: Thread[]): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
    } catch (e) {
      console.error("Failed to save threads:", e);
    }
  },

  getThread(id: string): Thread | undefined {
    return this.getThreads().find((t) => t.id === id);
  },

  createThread(): Thread {
    const thread: Thread = {
      id: Date.now().toString(),
      title: "New Chat",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
    };
    const threads = this.getThreads();
    threads.unshift(thread);
    this.saveThreads(threads);
    return thread;
  },

  updateThread(id: string, updates: Partial<Thread>): void {
    const threads = this.getThreads();
    const index = threads.findIndex((t) => t.id === id);
    if (index !== -1) {
      threads[index] = { ...threads[index], ...updates, updatedAt: Date.now() };
      this.saveThreads(threads);
    }
  },

  deleteThread(id: string): void {
    const threads = this.getThreads().filter((t) => t.id !== id);
    this.saveThreads(threads);
  },

  addMessage(threadId: string, message: Message): void {
    const threads = this.getThreads();
    const thread = threads.find((t) => t.id === threadId);
    if (thread) {
      thread.messages.push(message);
      thread.updatedAt = Date.now();
      if (thread.title === "New Chat" && message.role === "user") {
        thread.title = message.content.slice(0, 60).replace(/\n/g, " ");
      }
      this.saveThreads(threads);
    }
  },
};
