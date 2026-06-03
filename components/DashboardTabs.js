"use client";
import React, { useState } from 'react';
import { ArrowRight, ChevronRight, Inbox, Bell } from 'lucide-react';
import StatCard from './StatCard';
import Overview from './DashboardTabs/Overview';
import Reminders from './DashboardTabs/Reminders';
import Recent from './DashboardTabs/Recent';

export default function DashboardTabs({
  dashboardItems,
  reminderItems,
  assets,
  currentTime,
  greetingLabel,
  emailMessage,
  reminderMessage,
  onAssetSelect,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedInfo, setSelectedInfo] = useState(dashboardItems?.total || {});

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'reminders', label: 'Reminders' },
    { id: 'recent', label: 'Recent Assets' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-6">
        <div className="grid grid-cols-3 gap-4">
          {dashboardItems && Object.entries(dashboardItems).map(([key, item]) => (
            <StatCard key={key} label={item.label || key} count={item.count} icon={item.icon} color={item.color || 'indigo'} onClick={() => setSelectedInfo(item)} />
          ))}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{greetingLabel}</p>
              <h3 className="text-xl font-black text-slate-800">{emailMessage}</h3>
            </div>
            <div className="text-sm text-slate-500">{currentTime}</div>
          </div>

          <div className="mt-4">
            <div className="mb-3 flex gap-2">
              {tabs.map(t => (
                <button key={t.id} onClick={() => setActiveTab(t.id)} className={`px-3 py-2 rounded-lg font-bold ${activeTab===t.id?'bg-indigo-50 text-indigo-600':'bg-slate-50 text-slate-600'}`}>{t.label}</button>
              ))}
            </div>

            {activeTab === 'overview' && <Overview dashboardItems={Object.values(dashboardItems || {})} onSelect={setSelectedInfo} />}
            {activeTab === 'reminders' && <Reminders reminderItems={reminderItems} onSelect={setSelectedInfo} />}
            {activeTab === 'recent' && <Recent assets={assets} onAssetSelect={onAssetSelect} />}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Selected</p>
          <h4 className="text-2xl font-black text-slate-800 mt-2">{selectedInfo?.title || selectedInfo?.label || '—'}</h4>
          {selectedInfo?.summary && <p className="text-sm text-slate-500 mt-2">{selectedInfo.summary}</p>}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Reminders</p>
          <div className="mt-3">
            {reminderItems?.slice(0,3).map((r,i)=> (
              <div key={i} className="py-2 border-b border-slate-50 last:border-0">
                <p className="text-sm font-bold text-slate-700">{r.title}</p>
                <p className="text-xs text-slate-500">{r.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
