'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { getSocket } from '@/lib/socket';
import { parseMarkdown } from '@/lib/markdown';

interface TextEditorProps {
  documentId: string;
  initialContent: string;
  userId: string;
  userName: string;
  documentTitle?: string;
}

interface ChatMessage {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  timestamp: string;
}

export default function TextEditor({
  documentId,
  initialContent,
  userId,
  userName,
  documentTitle = 'Document',
}: TextEditorProps) {
  const [content, setContent] = useState(initialContent);
  const [activeUsers, setActiveUsers] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  
  // New feature states
  const [mode, setMode] = useState<'edit' | 'split' | 'preview'>('edit');
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [showExportMenu, setShowExportMenu] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const socketRef = useRef(getSocket());
  const debounceTimerRef = useRef<NodeJS.Timeout>();
  const saveTimerRef = useRef<NodeJS.Timeout>();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const socket = socketRef.current;

    // Join document room
    socket.emit('join-document', {
      documentId,
      userId,
      userName,
    });

    // Listen for updates from other users
    socket.on('receive-update', ({ content: newContent }: { content: string; userId: string }) => {
      setContent(newContent);
    });

    // Listen for active users list
    socket.on('active-users', (users: string[]) => {
      setActiveUsers(users);
    });

    // Listen for user joined event
    socket.on('user-joined', ({ userId: newUserId, userName: newUserName }: { userId: string; userName: string }) => {
      console.log(`${newUserName} joined the document`);
      setActiveUsers((prev) => [...new Set([...prev, newUserId])]);
    });

    // Listen for user left event
    socket.on('user-left', ({ userId: leftUserId }: { userId: string }) => {
      setActiveUsers((prev) => prev.filter((id) => id !== leftUserId));
    });

    // Listen for chat messages
    socket.on('receive-chat-message', (message: ChatMessage) => {
      setChatMessages((prev) => [...prev, message]);
    });

    return () => {
      // Leave document room on unmount
      socket.emit('leave-document', {
        documentId,
        userId,
      });

      socket.off('receive-update');
      socket.off('active-users');
      socket.off('user-joined');
      socket.off('user-left');
      socket.off('receive-chat-message');
    };
  }, [documentId, userId, userName]);

  // Scroll to bottom of chat when new message arrives
  useEffect(() => {
    if (showChat) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, showChat]);

  const handleContentChange = useCallback(
    (newContent: string) => {
      setContent(newContent);

      // Clear existing debounce timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Debounce socket emit
      debounceTimerRef.current = setTimeout(() => {
        socketRef.current.emit('update-content', {
          documentId,
          content: newContent,
          userId,
        });
      }, 300);

      // Clear existing save timer
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }

      // Auto-save to database every 5 seconds
      saveTimerRef.current = setTimeout(async () => {
        setSaving(true);
        try {
          await fetch(`/api/documents/${documentId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content: newContent }),
          });
        } catch (err) {
          console.error('Failed to save document:', err);
        } finally {
          setSaving(false);
        }
      }, 5000);
    },
    [documentId, userId]
  );

  const sendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedInput = chatInput.trim();
    if (!trimmedInput) return;

    socketRef.current.emit('send-chat-message', {
      documentId,
      text: trimmedInput,
      senderId: userId,
      senderName: userName,
    });
    setChatInput('');
  };

  const handleExport = (format: 'md' | 'txt') => {
    const fileType = format === 'md' ? 'text/markdown' : 'text/plain';
    const fileExtension = format === 'md' ? '.md' : '.txt';
    const blob = new Blob([content], { type: fileType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // Clean document title for file name
    const safeTitle = documentTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `${safeTitle || 'untitled'}${fileExtension}`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  // Calculate word and character count
  const charCount = content.length;
  const wordCount = content.trim() === '' ? 0 : content.trim().split(/\s+/).length;

  return (
    <div className="flex h-full bg-slate-950 overflow-hidden">
      {/* Main Editor Canvas */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Editor Sub-header */}
        <div className="flex items-center justify-between border-b border-slate-800/60 bg-slate-900/10 px-6 py-3.5 backdrop-blur-sm z-10">
          <div className="flex items-center gap-4">
            {/* Mode Selector */}
            <div className="flex items-center rounded-xl bg-slate-950 border border-slate-800/80 p-1">
              <button
                onClick={() => setMode('edit')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  mode === 'edit'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Edit
              </button>
              <button
                onClick={() => setMode('split')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  mode === 'split'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Split
              </button>
              <button
                onClick={() => setMode('preview')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  mode === 'preview'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Preview
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-3 border-l border-slate-800 pl-4">
              <div className="flex -space-x-2 overflow-hidden">
                {activeUsers.map((activeId) => (
                  <div
                    key={activeId}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-slate-950 bg-gradient-to-tr from-violet-500 to-indigo-500 text-[10px] font-bold text-white shadow-sm ring-1 ring-violet-500/20"
                    title={`User: ${activeId === userId ? 'You' : activeId}`}
                  >
                    {activeId === userId ? 'Me' : 'U'}
                  </div>
                ))}
              </div>
              <p className="text-xs font-semibold text-slate-400">
                {activeUsers.length} online
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Auto-save status */}
            <div className="mr-2">
              {saving ? (
                <span className="flex items-center gap-1.5 text-xs font-medium text-indigo-400">
                  <svg className="animate-spin h-3.5 w-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  Saved
                </span>
              )}
            </div>

            {/* Export Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="flex items-center gap-1.5 rounded-xl bg-slate-900/60 border border-slate-800 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                Export
              </button>
              {showExportMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowExportMenu(false)} />
                  <div className="absolute right-0 mt-2 w-36 z-20 rounded-xl border border-slate-800 bg-slate-900 p-1 shadow-xl shadow-black/40 animate-in fade-in slide-in-from-top-1 duration-100">
                    <button
                      onClick={() => handleExport('md')}
                      className="block w-full text-left rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                    >
                      Markdown (.md)
                    </button>
                    <button
                      onClick={() => handleExport('txt')}
                      className="block w-full text-left rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                    >
                      Plain Text (.txt)
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Chat Toggle Button */}
            <button
              onClick={() => setShowChat(!showChat)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all relative ${
                showChat
                  ? 'bg-violet-600 border-violet-500 text-white'
                  : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.084.29.125.597.125.912 0 3.825-4.064 6.938-9.062 6.938-1.097 0-2.147-.149-3.136-.424a8.9 8.9 0 01-4.425 2.042c-.09.003-.18-.01-.26-.042a.49.49 0 01-.296-.543c.099-.576.241-1.149.424-1.71a8.914 8.914 0 01-1.64-4.267c0-3.825 4.064-6.938 9.062-6.938 3.67 0 6.802 1.685 8.136 4.108zm0 0L20.5 12" />
              </svg>
              Chat
              {!showChat && chatMessages.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-slate-950">
                  {chatMessages.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Content Workspace Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Editor Mode */}
          {(mode === 'edit' || mode === 'split') && (
            <div className={`h-full overflow-y-auto px-6 py-8 ${mode === 'split' ? 'w-1/2 border-r border-slate-850' : 'w-full'}`}>
              <div className="mx-auto max-w-3xl w-full h-full flex flex-col">
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  className="w-full flex-1 resize-none border-0 bg-transparent p-0 font-mono text-base leading-relaxed text-slate-200 placeholder-slate-700 focus:outline-none focus:ring-0"
                  placeholder="Type Markdown here... (# Heading, **bold**, `code` etc.)"
                />
              </div>
            </div>
          )}

          {/* Preview Mode */}
          {(mode === 'preview' || mode === 'split') && (
            <div className={`h-full overflow-y-auto px-6 py-8 bg-slate-900/5 ${mode === 'split' ? 'w-1/2' : 'w-full'}`}>
              <div className="mx-auto max-w-3xl w-full prose prose-invert">
                <div
                  dangerouslySetInnerHTML={{ __html: parseMarkdown(content) }}
                  className="space-y-4"
                />
              </div>
            </div>
          )}
        </div>

        {/* Editor Footer */}
        <div className="border-t border-slate-900/60 bg-slate-950/80 px-6 py-2.5 text-[10px] sm:text-xs text-slate-500 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <span>{wordCount} words</span>
            <span className="h-3 w-px bg-slate-800" />
            <span>{charCount} characters</span>
          </div>
          <div className="hidden sm:block">
            <span>Markdown supported • Autosafe enabled</span>
          </div>
        </div>
      </div>

      {/* Chat Sidebar */}
      {showChat && (
        <div className="w-80 border-l border-slate-800/80 bg-slate-900/40 backdrop-blur-md flex flex-col h-full z-10 animate-in slide-in-from-right duration-200">
          <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-violet-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.12 2.99 2.68 3.22 1.93.29 3.88.45 5.85.45 1.97 0 3.92-.16 5.85-.45 1.56-.23 2.68-1.63 2.68-3.22V8.25c0-1.6-1.12-2.99-2.68-3.22A48.394 48.394 0 0012 4.5c-1.97 0-3.92.16-5.85.45-1.56.23-2.68 1.63-2.68 3.22v4.75z" />
              </svg>
              Collaborative Chat
            </h3>
            <button
              onClick={() => setShowChat(false)}
              className="text-slate-400 hover:text-white"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
            {chatMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 p-4">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 mb-2 text-slate-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 18.09a5.967 5.967 0 01-.707-1.75 7.47 7.47 0 01-1.167-3.41c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                </svg>
                <p className="text-xs">No messages yet. Send a message to start chatting with other editors!</p>
              </div>
            ) : (
              chatMessages.map((msg) => {
                const isMe = msg.senderId === userId;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[10px] font-medium text-slate-500 mb-0.5 px-1">
                      {isMe ? 'You' : msg.senderName}
                    </span>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                        isMe
                          ? 'bg-violet-600 text-white rounded-tr-none'
                          : 'bg-slate-800 text-slate-200 rounded-tl-none'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <form onSubmit={sendChatMessage} className="p-3 border-t border-slate-800/80 flex items-center gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-violet-500"
            />
            <button
              type="submit"
              className="p-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white transition-colors flex items-center justify-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
              </svg>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
