'use client'
import { useState } from 'react'
import { Lock, Shield, ArrowRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Toggle } from '@/components/ui/Toggle'

export default function SettingsPage() {
  const [notifs, setNotifs] = useState({ missed: true, report: true, voicemail: true, maintenance: false })

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your account and preferences</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Business Profile</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[
              ['Business Name', 'Al Mourjan Restaurant Group'],
              ['Business Type', 'Restaurant / Hospitality'],
              ['Phone Number', '+974 4444 0000'],
              ['Location', 'Doha, Qatar'],
            ].map(([label, val]) => (
              <div key={label}>
                <label className="text-xs text-slate-400 mb-1.5 block">{label}</label>
                <input defaultValue={val}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors" />
              </div>
            ))}
            <button className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all">Save Changes</button>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Toggle checked={notifs.missed}       onChange={v => setNotifs(n => ({...n, missed: v}))}       label="Missed call alerts" />
              <Toggle checked={notifs.report}       onChange={v => setNotifs(n => ({...n, report: v}))}       label="Weekly performance report" />
              <Toggle checked={notifs.voicemail}    onChange={v => setNotifs(n => ({...n, voicemail: v}))}    label="New voicemail transcripts" />
              <Toggle checked={notifs.maintenance}  onChange={v => setNotifs(n => ({...n, maintenance: v}))}  label="System maintenance alerts" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Security</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <button className="w-full flex items-center justify-between p-3 rounded-xl border border-white/5 hover:border-white/10 transition-all group">
                <div className="flex items-center gap-3">
                  <Lock size={15} className="text-slate-400 group-hover:text-white transition-colors" />
                  <span className="text-sm text-slate-300">Change Password</span>
                </div>
                <ArrowRight size={14} className="text-slate-500" />
              </button>
              <button className="w-full flex items-center justify-between p-3 rounded-xl border border-white/5 hover:border-white/10 transition-all group">
                <div className="flex items-center gap-3">
                  <Shield size={15} className="text-slate-400 group-hover:text-white transition-colors" />
                  <span className="text-sm text-slate-300">Two-Factor Authentication</span>
                </div>
                <Badge color="amber">Disabled</Badge>
              </button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Danger Zone</CardTitle></CardHeader>
            <CardContent>
              <p className="text-xs text-slate-500 mb-3">These actions are irreversible. Proceed with caution.</p>
              <div className="space-y-2">
                <button className="w-full text-left text-sm text-amber-400 border border-amber-500/20 px-4 py-2.5 rounded-xl hover:bg-amber-500/10 transition-all">Export All Data</button>
                <button className="w-full text-left text-sm text-rose-400 border border-rose-500/20 px-4 py-2.5 rounded-xl hover:bg-rose-500/10 transition-all">Delete Account</button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
