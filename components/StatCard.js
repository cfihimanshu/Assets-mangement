"use client";
import React from 'react';
import Link from 'next/link';

export default function StatCard({ label, count, icon, color, sub, onClick, href }) {
  const colors = { indigo: 'bg-indigo-50', emerald: 'bg-emerald-50', purple: 'bg-purple-50', orange: 'bg-orange-50', red: 'bg-red-50' };
  const inner = (
    <div className={`w-full text-left bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all ${onClick ? 'cursor-pointer hover:shadow-lg' : ''}`}>
      <div className={`p-3 rounded-xl w-fit mb-4 ${colors[color] || ''}`}>{icon}</div>
      <h4 className="text-3xl font-black tracking-tighter">{count}</h4>
      <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider mt-1">{label}</p>
      {sub && <p className="text-[8px] font-bold text-slate-300 mt-1">{sub}</p>}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick}>
      {inner}
    </button>
  );
}
