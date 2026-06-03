"use client";
import React, { useEffect, useState, Suspense, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Plus, Search, SlidersHorizontal, X, ChevronDown, Check } from 'lucide-react';

function InventoryContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const statusParam = searchParams.get('status') || '';
  const categoryParam = searchParams.get('category') || '';

  const [assets, setAssets] = useState([]);
  const [company, setCompany] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search
  const [searchQuery, setSearchQuery] = useState('');

  // Flipkart-style filter panel
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [selCategories, setSelCategories] = useState(categoryParam ? [categoryParam] : []);
  const [selStatuses, setSelStatuses] = useState(statusParam ? [statusParam] : []);
  const [selCompanies, setSelCompanies] = useState([]);
  const [selAssignedTo, setSelAssignedTo] = useState([]);
  const [activeFilterTab, setActiveFilterTab] = useState('category');
  const filterRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = window.localStorage.getItem('oam_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setCompany(parsed.company || '');
      } catch {
        setCompany('');
      }
    }
  }, []);

  // Close filter panel on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setShowFilterPanel(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/assets');
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          let data = json.data;
          if (company) {
            data = data.filter(a => !a.company || a.company === company);
          }
          setAssets(data);
        } else {
          setAssets([]);
          setError(json.error || 'No data found');
        }
      } catch (e) {
        setError('Error fetching assets');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [company]);

  // Extract unique values for filter options
  const allCategories = [...new Set(assets.map(a => a.category?.trim()).filter(Boolean))].sort();
  const allStatuses = [...new Set(assets.map(a => a.status?.trim()).filter(Boolean))].sort();
  const allCompanies = [...new Set(assets.map(a => a.company?.trim()).filter(Boolean))].sort();
  const allAssignedTo = [...new Set(
    assets.map(a => a.assignedTo?.trim()).filter(v => v && v !== '-')
  )].sort();

  // Filter logic
  const filteredAssets = assets.filter(a => {
    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        (a.name || '').toLowerCase().includes(q) ||
        (a.id || '').toLowerCase().includes(q) ||
        (a.assignedTo || '').toLowerCase().includes(q) ||
        (a.category || '').toLowerCase().includes(q) ||
        (a.company || '').toLowerCase().includes(q) ||
        (a.brand || '').toLowerCase().includes(q);
      if (!matchesSearch) return false;
    }
    // Filters
    if (selCategories.length > 0 && !selCategories.includes(a.category)) return false;
    if (selStatuses.length > 0 && !selStatuses.includes(a.status)) return false;
    if (selCompanies.length > 0 && !selCompanies.includes(a.company)) return false;
    if (selAssignedTo.length > 0 && !selAssignedTo.includes(a.assignedTo)) return false;
    return true;
  });

  // Toggle helpers
  const toggleFilter = (arr, setArr, val) => {
    setArr(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]);
  };

  const totalActiveFilters = selCategories.length + selStatuses.length + selCompanies.length + selAssignedTo.length;

  const clearAllFilters = () => {
    setSelCategories([]);
    setSelStatuses([]);
    setSelCompanies([]);
    setSelAssignedTo([]);
  };

  // Active filter chips data
  const activeChips = [
    ...selCategories.map(v => ({ label: v, type: 'category' })),
    ...selStatuses.map(v => ({ label: v, type: 'status' })),
    ...selCompanies.map(v => ({ label: v, type: 'company' })),
    ...selAssignedTo.map(v => ({ label: v, type: 'assignedTo' })),
  ];

  const removeChip = (type, label) => {
    if (type === 'category') setSelCategories(prev => prev.filter(v => v !== label));
    if (type === 'status') setSelStatuses(prev => prev.filter(v => v !== label));
    if (type === 'company') setSelCompanies(prev => prev.filter(v => v !== label));
    if (type === 'assignedTo') setSelAssignedTo(prev => prev.filter(v => v !== label));
  };

  const filterTabs = [
    { key: 'category', label: 'Category', options: allCategories, selected: selCategories, setSelected: setSelCategories },
    { key: 'status', label: 'Status', options: allStatuses, selected: selStatuses, setSelected: setSelStatuses },
    { key: 'company', label: 'Company', options: allCompanies, selected: selCompanies, setSelected: setSelCompanies },
    { key: 'assignedTo', label: 'Assigned To', options: allAssignedTo, selected: selAssignedTo, setSelected: setSelAssignedTo },
  ];

  const activeTab = filterTabs.find(t => t.key === activeFilterTab) || filterTabs[0];

  // Format date helper
  const formatDate = (dateVal) => {
    if (!dateVal) return '-';
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  // Status badge colors
  const statusColor = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'assigned') return 'bg-emerald-100 text-emerald-700';
    if (s === 'available') return 'bg-blue-100 text-blue-700';
    if (s === 'under maintenance' || s === 'maintenance') return 'bg-amber-100 text-amber-700';
    if (s === 'expired' || s === 'lost') return 'bg-red-100 text-red-700';
    return 'bg-slate-100 text-slate-600';
  };

  return (
    <div className="p-8 min-h-screen bg-[#f8fafc]">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => router.push('/')} className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 text-indigo-600 font-black text-sm hover:bg-indigo-50 transition">← BACK</button>
        <div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Inventory</h2>
          {company && <p className="text-sm text-slate-500 mt-1">Showing data for <span className="font-bold text-slate-700">{company}</span></p>}
        </div>
        <button onClick={() => router.push('/')} className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg flex items-center gap-2"><Plus size={16} /> Add New Item</button>
      </div>

      {/* Search + Filter Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 mb-4 p-4">
        <div className="flex items-center gap-3">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by name, ID, brand, assigned to..."
              className="w-full pl-10 pr-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 transition placeholder:text-slate-400"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X size={14} />
              </button>
            )}
          </div>

          {/* Active Filter Chips inline */}
          {activeChips.length > 0 && (
            <div className="flex items-center gap-2 max-w-[300px] lg:max-w-[450px] overflow-x-auto scrollbar-none py-1 flex-shrink-0 transition-all duration-200">
              {activeChips.map((chip, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-2 py-1.5 rounded-lg text-xs font-bold border border-indigo-100 flex-shrink-0">
                  <span className="text-[9px] text-indigo-400 uppercase">{chip.type === 'assignedTo' ? 'Person' : chip.type}:</span>
                  <span className="truncate max-w-[80px]">{chip.label}</span>
                  <button onClick={() => removeChip(chip.type, chip.label)} className="text-indigo-400 hover:text-indigo-600 ml-0.5 transition-colors"><X size={12} /></button>
                </span>
              ))}
              <button onClick={clearAllFilters} className="text-xs font-bold text-red-500 hover:text-red-700 px-2 py-1 rounded-lg hover:bg-red-50 transition flex-shrink-0">Clear</button>
            </div>
          )}

          {/* Filter Button */}
          <div className="relative" ref={filterRef}>
            <button
              onClick={() => setShowFilterPanel(!showFilterPanel)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition border ${totalActiveFilters > 0
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
            >
              <SlidersHorizontal size={16} />
              Filters
              {totalActiveFilters > 0 && (
                <span className="bg-white text-indigo-600 text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center">{totalActiveFilters}</span>
              )}
              <ChevronDown size={14} className={`transition-transform ${showFilterPanel ? 'rotate-180' : ''}`} />
            </button>

            {/* Flipkart-style Filter Panel */}
            {showFilterPanel && (
              <div className="absolute right-0 top-full mt-2 w-[520px] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                {/* Panel Header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
                  <h3 className="font-black text-sm text-slate-800 uppercase tracking-wider">Filters</h3>
                  <div className="flex items-center gap-3">
                    {totalActiveFilters > 0 && (
                      <button onClick={clearAllFilters} className="text-xs font-bold text-red-500 hover:text-red-700 transition uppercase tracking-wider">
                        Clear All
                      </button>
                    )}
                    <button onClick={() => setShowFilterPanel(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
                  </div>
                </div>

                {/* Panel Body: Left tabs + Right options */}
                <div className="flex" style={{ height: '320px' }}>
                  {/* Left: Filter Categories */}
                  <div className="w-[160px] bg-slate-50 border-r border-slate-100 overflow-y-auto">
                    {filterTabs.map(tab => (
                      <button
                        key={tab.key}
                        onClick={() => setActiveFilterTab(tab.key)}
                        className={`w-full text-left px-4 py-3.5 text-xs font-bold uppercase tracking-wider transition flex items-center justify-between ${activeFilterTab === tab.key
                          ? 'bg-white text-indigo-600 border-l-[3px] border-indigo-600'
                          : 'text-slate-500 hover:bg-white hover:text-slate-700 border-l-[3px] border-transparent'
                          }`}
                      >
                        <span>{tab.label}</span>
                        {tab.selected.length > 0 && (
                          <span className="bg-indigo-100 text-indigo-600 text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">{tab.selected.length}</span>
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Right: Options */}
                  <div className="flex-1 overflow-y-auto p-3">
                    {activeTab.options.length === 0 ? (
                      <div className="flex items-center justify-center h-full text-slate-400 text-xs font-bold">No options available</div>
                    ) : (
                      <div className="space-y-1">
                        {activeTab.options.map(option => {
                          const isSelected = activeTab.selected.includes(option);
                          return (
                            <button
                              key={option}
                              onClick={() => toggleFilter(activeTab.selected, activeTab.setSelected, option)}
                              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition text-left ${isSelected ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-700'
                                }`}
                            >
                              <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition flex-shrink-0 ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'
                                }`}>
                                {isSelected && <Check size={10} className="text-white" />}
                              </div>
                              <span className="truncate">{option}</span>
                              <span className="ml-auto text-[10px] text-slate-400 font-bold">
                                {assets.filter(a => {
                                  if (activeFilterTab === 'category') return a.category === option;
                                  if (activeFilterTab === 'status') return a.status === option;
                                  if (activeFilterTab === 'company') return a.company === option;
                                  if (activeFilterTab === 'assignedTo') return a.assignedTo === option;
                                  return false;
                                }).length}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Panel Footer */}
                <div className="flex items-center justify-between p-4 border-t border-slate-100 bg-slate-50">
                  <span className="text-xs text-slate-500 font-bold">{filteredAssets.length} results</span>
                  <button
                    onClick={() => setShowFilterPanel(false)}
                    className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-xs font-black uppercase tracking-wider hover:bg-indigo-700 transition shadow-lg shadow-indigo-200"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Results count */}
          <div className="bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 text-center min-w-[80px]">
            <span className="font-black text-lg text-indigo-600">{filteredAssets.length}</span>
            <span className="text-xs text-slate-500 ml-1">/ {assets.length}</span>
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-20 animate-pulse text-slate-400 font-bold uppercase tracking-widest text-xs">Loading RS9 Data...</div>
      ) : (
        <div className="bg-white rounded-[1rem] shadow-xl border border-slate-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] border-b">
              <tr>
                <th className="p-5">Asset ID</th>
                <th className="p-5">Received Date</th>
                <th className="p-5">Item Identity</th>
                <th className="p-5">Location</th>
                <th className="p-5">Status</th>
                <th className="p-5">Assigned To</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredAssets.map((a) => (
                <tr key={a._id || a.id} className="hover:bg-indigo-50/30 transition-colors cursor-default group">
                  <td className="p-5 font-black text-indigo-600">{a.id}</td>
                  <td className="p-5 text-xs font-bold text-slate-500">{formatDate(a.details?.receivedDate || '')}</td>
                  <td className="p-5">
                    <span className="font-black text-slate-800">{a.name}</span>
                    <p className="text-[10px] text-slate-400 mt-1 font-bold">{a.category} • {a.brand}</p>
                  </td>
                  <td className="p-5 font-bold text-slate-400 text-xs">{a.location}</td>
                  <td className="p-5">
                    <span className={`px-3 py-1 rounded-full font-black text-[9px] uppercase ${statusColor(a.status)}`}>{a.status}</span>
                  </td>
                  <td className="p-5 font-black text-slate-700">{a.assignedTo || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredAssets.length === 0 && <div className="p-20 text-center text-slate-300 font-black uppercase">No assets found</div>}
        </div>
      )}
    </div>
  );
}

export default function InventoryPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
      <InventoryContent />
    </Suspense>
  );
}