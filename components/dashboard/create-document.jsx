'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function CreateDocument() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [tags, setTags] = useState('');

  const resetForm = () => {
    setTitle('');
    setTags('');
    setError('');
  };

  const handleCreateDocument = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const parsedTags = tags
        .split(',')
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean);

      const response = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || 'Untitled Document',
          tags: parsedTags,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create document');
      }

      const document = await response.json();
      setIsOpen(false);
      resetForm();
      router.push(`/document/${document._id}`);
    } catch (err) {
      setError('Failed to create document');
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      {error && (
        <div className="mb-4 rounded-xl border border-red-900/50 bg-red-950/30 p-4 text-sm text-red-400 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 flex-shrink-0">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          {error}
        </div>
      )}

      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all hover:from-violet-500 hover:to-indigo-500 hover:shadow-indigo-500/30 active:scale-[0.98]"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Create New Document
        </button>
      ) : (
        <div className="absolute right-0 top-0 z-20 w-[22rem] rounded-2xl border border-slate-800 bg-slate-950 p-5 shadow-2xl shadow-black/40">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white">New Document</h3>
              <p className="mt-1 text-xs text-slate-400">Give it a name and optional tags before you create it.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                resetForm();
              }}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-900 hover:text-white"
              aria-label="Close create document form"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleCreateDocument} className="space-y-4">
            <div>
              <label htmlFor="document-title" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Name
              </label>
              <input
                id="document-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My Project Notes"
                className="mt-1.5 block w-full rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3 text-sm text-white placeholder-slate-500 transition-all focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
            </div>

            <div>
              <label htmlFor="document-tags" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Tags
              </label>
              <input
                id="document-tags"
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="planning, ideas, draft"
                className="mt-1.5 block w-full rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3 text-sm text-white placeholder-slate-500 transition-all focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
              <p className="mt-1.5 text-[11px] text-slate-500">Separate multiple tags with commas.</p>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  resetForm();
                }}
                className="rounded-xl border border-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-300 transition-colors hover:bg-slate-900 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all hover:from-violet-500 hover:to-indigo-500 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating...
                  </span>
                ) : (
                  'Create'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
