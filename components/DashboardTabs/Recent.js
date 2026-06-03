"use client";
import React from 'react';

export default function Recent({ assets = [], onAssetSelect = () => {} }) {
  if (!assets || assets.length === 0) return <p className="text-sm text-slate-500">No recent assets.</p>;

  return (
    <div className="space-y-2">
      {assets.slice(0,8).map((asset) => (
        <button key={asset.id} onClick={() => onAssetSelect(asset)} className="w-full text-left p-3 rounded-lg hover:bg-slate-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-slate-800">{asset.name}</p>
              <p className="text-xs text-slate-500">{asset.category} — {asset.location}</p>
            </div>
            <div className="text-xs font-black text-slate-400">{asset.status}</div>
          </div>
        </button>
      ))}
    </div>
  );
}
