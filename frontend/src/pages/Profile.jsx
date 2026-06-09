import { Mail, User, CalendarDays } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { formatDate } from '../utils/formatters.js';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950 dark:text-white">Profile</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Account details used by the dashboard and Chrome extension.</p>
      </div>

      <section className="panel max-w-2xl p-6">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-lg bg-blue-600 text-white">
            <User className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-950 dark:text-white">{user?.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Productivity Analytics user</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-100 p-4 dark:border-slate-800">
            <Mail className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Email</p>
            <p className="mt-1 font-medium text-slate-950 dark:text-white">{user?.email}</p>
          </div>
          <div className="rounded-lg border border-slate-100 p-4 dark:border-slate-800">
            <CalendarDays className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Joined</p>
            <p className="mt-1 font-medium text-slate-950 dark:text-white">{user?.createdAt ? formatDate(user.createdAt) : '-'}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
