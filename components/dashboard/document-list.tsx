'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Document {
  _id: string;
  title: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

const getTagColor = (tag: string) => {
  const colors = [
    'bg-violet-950/40 text-violet-300 border-violet-800/50 hover:bg-violet-900/30',
    'bg-indigo-950/40 text-indigo-300 border-indigo-800/50 hover:bg-indigo-900/30',
    'bg-emerald-950/40 text-emerald-300 border-emerald-800/50 hover:bg-emerald-900/30',
    'bg-rose-950/40 text-rose-300 border-rose-800/50 hover:bg-rose-900/30',
    'bg-amber-950/40 text-amber-300 border-amber-800/50 hover:bg-amber-900/30',
    'bg-sky-950/40 text-sky-300 border-sky-800/50 hover:bg-sky-900/30',
    'bg-pink-950/40 text-pink-300 border-pink-800/50 hover:bg-pink-900/30',
  ];
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

export default function DocumentList() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [newTagText, setNewTagText] = useState('');

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await fetch('/api/documents');
      if (!response.ok) {
        throw new Error('Failed to fetch documents');
      }
      const data = await response.json();
      setDocuments(data);
    } catch (err) {
      setError('Failed to load documents');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDocument = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) {
      return;
    }

    try {
      const response = await fetch(`/api/documents/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete document');
      }

      setDocuments(documents.filter((doc) => doc._id !== id));
    } catch (err) {
      setError('Failed to delete document');
      console.error(err);
    }
  };

  const handleAddTag = async (docId: string) => {
    const trimmedTag = newTagText.trim().toLowerCase();
    if (!trimmedTag) return;

    const doc = documents.find((d) => d._id === docId);
    if (!doc) return;

    if (doc.tags.includes(trimmedTag)) {
      setNewTagText('');
      setEditingDocId(null);
      return;
    }

    const updatedTags = [...doc.tags, trimmedTag];

    try {
      const response = await fetch(`/api/documents/${docId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tags: updatedTags }),
      });

      if (!response.ok) throw new Error('Failed to add tag');

      setDocuments(
        documents.map((d) => (d._id === docId ? { ...d, tags: updatedTags } : d))
      );
      setNewTagText('');
      setEditingDocId(null);
    } catch (err) {
      console.error(err);
      setError('Failed to add tag');
    }
  };

  const handleRemoveTag = async (docId: string, tagToRemove: string) => {
    const doc = documents.find((d) => d._id === docId);
    if (!doc) return;

    const updatedTags = doc.tags.filter((t) => t !== tagToRemove);

    try {
      const response = await fetch(`/api/documents/${docId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tags: updatedTags }),
      });

      if (!response.ok) throw new Error('Failed to remove tag');

      setDocuments(
        documents.map((d) => (d._id === docId ? { ...d, tags: updatedTags } : d))
      );
    } catch (err) {
      console.error(err);
      setError('Failed to remove tag');
    }
  };

  // Get all unique tags across all documents
  const allTags = Array.from(new Set(documents.flatMap((doc) => doc.tags || [])));

  // Filter documents by selected tag
  const filteredDocuments = selectedTag
    ? documents.filter((doc) => doc.tags && doc.tags.includes(selectedTag))
    : documents;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
        <svg className="animate-spin h-8 w-8 text-violet-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span className="text-sm font-medium">Loading your workspace...</span>
      </div>
    );
  }

  return (
    <div>
      {error && (
        <div className="mb-6 rounded-xl border border-red-900/50 bg-red-950/30 p-4 text-sm text-red-400 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 flex-shrink-0">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          {error}
        </div>
      )}

      {/* Tag Filters */}
      {allTags.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 mr-2">Filter by Tag:</span>
          <button
            onClick={() => setSelectedTag(null)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all border ${
              selectedTag === null
                ? 'bg-violet-600 border-violet-500 text-white shadow-md shadow-violet-600/10'
                : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all border ${
                selectedTag === tag
                  ? 'bg-violet-600 border-violet-500 text-white shadow-md shadow-violet-600/10'
                  : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {filteredDocuments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/20 p-12 text-center backdrop-blur-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950/50 border border-slate-800 text-slate-500">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-white">No documents found</h3>
          <p className="mt-1 text-sm text-slate-400">
            {selectedTag ? `No documents are tagged with #${selectedTag}.` : 'Create a new document above to start collaborating.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDocuments.map((doc) => (
            <div
              key={doc._id}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/35 p-6 backdrop-blur-sm shadow-md transition-all duration-300 hover:border-violet-500/40 hover:bg-slate-900/55 hover:shadow-xl hover:shadow-violet-600/5 hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950/60 border border-slate-800/80 text-violet-400 group-hover:text-violet-300 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                    </svg>
                  </div>
                  
                  {/* Tag Editor Toggle */}
                  <button
                    onClick={() => setEditingDocId(editingDocId === doc._id ? null : doc._id)}
                    className="rounded-lg p-1 text-slate-500 hover:text-slate-300 hover:bg-slate-800/45 transition-all"
                    title="Edit tags"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122l9.37-9.37m0 0l-1.06-1.061m1.06 1.061L9.53 16.122M10.5 21h8.25A2.25 2.25 0 0021 18.75V10.5M4.5 13.5h7.5m-7.5 3H9m-4.5 3h7.5m-7.5-9h7.5" />
                    </svg>
                  </button>
                </div>

                <Link href={`/document/${doc._id}`} className="block">
                  <h3 className="truncate text-lg font-bold text-white group-hover:text-violet-400 transition-colors">
                    {doc.title}
                  </h3>
                </Link>
                
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Edited {new Date(doc.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>

                {/* Display Tags */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {(doc.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium transition-all ${getTagColor(
                        tag
                      )}`}
                    >
                      #{tag}
                      {editingDocId === doc._id && (
                        <button
                          onClick={() => handleRemoveTag(doc._id, tag)}
                          className="hover:text-red-400 transition-colors ml-0.5"
                          title={`Remove ${tag}`}
                        >
                          &times;
                        </button>
                      )}
                    </span>
                  ))}
                  
                  {editingDocId === doc._id && (
                    <div className="flex items-center gap-1.5 mt-1 w-full animate-in fade-in duration-200">
                      <input
                        type="text"
                        value={newTagText}
                        onChange={(e) => setNewTagText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddTag(doc._id);
                          if (e.key === 'Escape') {
                            setEditingDocId(null);
                            setNewTagText('');
                          }
                        }}
                        placeholder="new tag..."
                        className="bg-slate-950/60 border border-slate-800 text-xs text-white rounded px-2 py-1 focus:outline-none focus:border-violet-500 w-24"
                        autoFocus
                      />
                      <button
                        onClick={() => handleAddTag(doc._id)}
                        className="rounded bg-violet-600 hover:bg-violet-500 text-[10px] text-white px-2 py-1 font-semibold"
                      >
                        Add
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-6 flex items-center gap-3">
                <Link
                  href={`/document/${doc._id}`}
                  className="flex-1 rounded-xl bg-violet-600/10 hover:bg-violet-600 border border-violet-500/25 hover:border-violet-500 py-2.5 text-center text-sm font-semibold text-violet-400 hover:text-white transition-all duration-200"
                >
                  Open
                </Link>
                <button
                  onClick={() => handleDeleteDocument(doc._id)}
                  className="rounded-xl bg-red-950/20 hover:bg-red-900/80 border border-red-900/30 hover:border-red-600 p-2.5 text-red-400 hover:text-white transition-all duration-200"
                  aria-label="Delete document"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
