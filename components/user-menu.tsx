'use client';

import { signOut } from 'next-auth/react';
import { useState } from 'react';

interface UserMenuProps {
  userName?: string;
}

export default function UserMenu({ userName = 'User' }: UserMenuProps) {
  const [open, setOpen] = useState(false);

  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 px-3.5 py-2 text-sm font-medium text-slate-200 hover:text-white hover:bg-slate-800/80 transition-all"
      >
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-tr from-violet-500 to-indigo-500 text-xs font-bold text-white shadow-sm">
          {initials}
        </div>
        <span className="hidden sm:inline">{userName}</span>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={`w-3.5 h-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-48 z-20 rounded-xl border border-slate-800 bg-slate-900/90 backdrop-blur-md p-1.5 shadow-xl shadow-black/40 animate-in fade-in slide-in-from-top-1 duration-100">
            <button
              onClick={async () => {
                await signOut({ callbackUrl: '/login' });
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-950/20 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
              </svg>
              Sign Out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
