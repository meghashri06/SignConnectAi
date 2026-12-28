import { useState, type FormEvent } from 'react';
import { CheckCircle2, Settings, User } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import type { UserProfile } from '../types';

export function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile>({
    fullName: 'Meghashri',
    email: 'meghashri@example.com',
    preferredOutput: 'Both',
    speechRate: 1.0,
    highContrast: false,
  });
  const [saved, setSaved] = useState(false);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <AppShell title="User Profile" subtitle="Manage your profile information and accessibility preferences">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Profile Header */}
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
            <User className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{profile.fullName}</h2>
            <p className="text-sm text-slate-500">{profile.email}</p>
          </div>
        </div>

        {/* Edit Profile & Settings Form */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Settings className="h-5 w-5 text-blue-600" />
            <h3 className="text-base font-semibold text-slate-900">Account &amp; Accessibility Settings</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="prof-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="prof-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="prof-lang" className="mb-1.5 block text-sm font-medium text-slate-700">
                Preferred Translation Output
              </label>
              <select
                id="prof-lang"
                value={profile.preferredOutput}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    preferredOutput: e.target.value as UserProfile['preferredOutput'],
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
              >
                <option value="Both">Both (English &amp; Tamil)</option>
                <option value="English">English Only</option>
                <option value="Tamil">Tamil Only (தமிழ்)</option>
              </select>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
              <div>
                <p className="text-sm font-medium text-slate-800">High Contrast Mode</p>
                <p className="text-xs text-slate-500">Enhance text contrast for readability</p>
              </div>
              <input
                type="checkbox"
                checked={profile.highContrast}
                onChange={(e) => setProfile({ ...profile, highContrast: e.target.checked })}
                className="h-4 w-4 accent-blue-600"
                aria-label="High Contrast Mode"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between">
            {saved ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
                Preferences updated locally
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
