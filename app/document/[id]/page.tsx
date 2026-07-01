import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import dbConnect, { Document } from '@/lib/db';
import TextEditor from '@/components/editor/text-editor';
import Link from 'next/link';

interface DocumentPageProps {
  params: Promise<{ id: string }>;
}

export default async function DocumentPage({ params }: DocumentPageProps) {
  const { id } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  await dbConnect();
  let document = null;
  try {
    document = await Document.findById(id);
  } catch (err) {
    console.error('Invalid document ID or fetch error:', err);
  }

  if (!document) {
    return <div className="p-4 text-red-600">Document not found</div>;
  }

  return (
    <div className="relative flex h-screen flex-col bg-slate-950 text-slate-100 overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-violet-600/10 blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl pointer-events-none"></div>

      <header className="z-10 border-b border-slate-800/80 bg-slate-900/40 backdrop-blur-md">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950/60 border border-slate-800 text-violet-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
            </div>
            <h1 className="text-lg font-bold text-white tracking-tight">{document.title}</h1>
          </div>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-xl bg-slate-900/60 border border-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Dashboard
          </Link>
        </div>
      </header>

      <div className="flex-1 overflow-hidden">
        <TextEditor
          documentId={id}
          initialContent={document.content}
          userId={session.user.id}
          userName={session.user.name || 'Anonymous'}
          documentTitle={document.title}
        />
      </div>
    </div>
  );
}
