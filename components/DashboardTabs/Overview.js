"use client";
import React from 'react';
import StatCard from '../StatCard';

export default function Overview({ dashboardItems = [], onSelect = () => {} }) {
  return (
    <div className="grid grid-cols-3 gap-4">
      {dashboardItems.map((item, idx) => (
        <StatCard key={idx} label={item.label || item.title || 'Item'} count={item.count} icon={item.icon} color={item.color} onClick={() => onSelect(item)} />
      ))}
    </div>
  );
}
