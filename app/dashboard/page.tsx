import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import CreateDocument from '@/components/dashboard/create-document';
import DocumentList from '@/components/dashboard/document-list';
import UserMenu from '@/components/user-menu';

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-3xl"></div>
      <div className="absolute top-1/3 right-0 h-[400px] w-[400px] rounded-full bg-indigo-600/5 blur-3xl"></div>

      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-900/40 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-500 to-indigo-500 text-white shadow-md shadow-indigo-500/10">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight text-white">Collaborator</span>
          </div>
          <UserMenu userName={session.user.name || 'User'} />
        </div>
      </header>

      <main className="relative mx-auto max-w-7xl px-6 py-10 sm:px-8">
        <div className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">My Documents</h2>
            <p className="mt-1 text-sm text-slate-400">Create, open, and collaborate on your documents in real-time.</p>
          </div>
          <CreateDocument />
        </div>

        <DocumentList />
      </main>
    </div>
  );
}
