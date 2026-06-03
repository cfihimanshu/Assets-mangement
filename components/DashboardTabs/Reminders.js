"use client";
import React from 'react';

export default function Reminders({ reminderItems = [], onSelect = () => {} }) {
  if (!reminderItems || reminderItems.length === 0) return <p className="text-sm text-slate-500">No reminders.</p>;

  return (
    <div className="space-y-3">
      {reminderItems.map((r, i) => (
        <div key={i} className="p-3 rounded-lg bg-slate-50">
          <p className="text-sm font-bold text-slate-800">{r.title}</p>
          <p className="text-xs text-slate-500">{r.note}</p>
        </div>
      ))}
    </div>
  );
}
