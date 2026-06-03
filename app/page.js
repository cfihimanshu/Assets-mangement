"use client";
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutGrid, Database, Settings, Search, Mail, Plus, X,
  UserCheck, UserPlus, ShieldCheck, Mail as MailIcon,
  Briefcase, Activity, AlertCircle, Wifi, Bell,
  FileText, CheckCircle2, RefreshCw, Loader2, Wrench,
  SlidersHorizontal, ChevronDown, Check
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

// --- DATA ---
const initialAssets = [
  {
    id: 'AST-1001', name: 'Samsung Galaxy M14', category: 'Mobile Phone', status: 'Assigned',
    assignedTo: 'Sanjay Sharma', brand: 'Samsung', model: 'Galaxy M14', location: 'Jaipur Office', company: 'Jaipur Office',
    details: {
      imei1: '123456789', imei2: '987654321', department: 'Sales',
      sim1: { number: '9876543210', provider: 'Airtel', expiry: '25-Jun-2026' },
      sim2: { number: '9123456780', provider: 'Jio', expiry: '15-Jul-2026' },
      gmails: ['sales@company.com', 'sanjay@company.com'],
      whatsapp: ['9876543210 (Personal)', '9123456780 (Business)'],
      accessories: ['Charger', 'Back Cover', 'Screen Guard', 'Earphones'],
      history: ['Assigned → Sanjay', 'Transferred → Rahul', 'Returned']
    }
  },
  {
    id: 'AST-2001', name: 'Dell Latitude 5440', category: 'Laptop', status: 'Assigned',
    assignedTo: 'Priya Verma', brand: 'Dell', model: 'Latitude 5440', location: 'Jaipur Office', company: 'Jaipur Office',
    details: {
      processor: 'i7', ram: '16GB', storage: '512GB SSD', serial: 'DELL12345',
      department: 'IT',
      emails: ['priya@company.com', 'support@company.com'],
      software: ['MS Office', 'Chrome', 'VS Code', 'AnyDesk', 'Tally'],
      accessories: ['Charger', 'Laptop Bag', 'Wireless Mouse', 'Docking Station'],
      licenses: [
        { name: 'Office License', expiry: '31-Dec-2026' },
        { name: 'Antivirus', expiry: '15-Aug-2025' }
      ]
    }
  },
  {
    id: 'AST-3001', name: 'HP LaserJet Pro', category: 'Printer', status: 'Available',
    assignedTo: '-', brand: 'HP', model: 'LaserJet Pro', location: 'Jaipur Office', company: 'Jaipur Office',
    details: {
      ipAddress: '192.168.1.50',
      tonerBlack: '70%',
      amcExpiry: '15-Aug-2026',
      vendor: 'ABC Technologies'
    }
  },
  {
    id: 'AST-4001', name: 'Godrej Office Chair', category: 'Furniture', status: 'Assigned',
    assignedTo: 'Rohit Yadav', brand: 'Godrej', model: 'Executive Chair', location: 'Floor 2, Cabin 12', company: 'Bangalore Office',
    details: {
      itemType: 'Office Chair',
      floor: 'Floor 2', cabin: 'Cabin 12',
      purchaseCost: '₹8,500',
      condition: 'Good'
    }
  },
  {
    id: 'VHL-001', name: 'Maruti Swift', category: 'Vehicle', status: 'Assigned',
    assignedTo: 'Ramesh', brand: 'Maruti', model: 'Swift', location: 'Jaipur', company: 'Mumbai Office',
    details: {
      vehicleNumber: 'RJ14AB1234',
      insuranceExpiry: '10-Dec-2026',
      rcExpiry: '20-Jan-2030',
      pucExpiry: '15-Jun-2026',
      fuelCard: 'Assigned'
    }
  },
  {
    id: 'SIM-001', name: 'Airtel SIM 9876543210', category: 'SIM Card', status: 'Assigned',
    assignedTo: 'Sanjay Sharma', brand: 'Airtel', model: 'Corporate Postpaid', location: 'Jaipur Office', company: 'Jaipur Office',
    details: {
      simNumber: '9876543210',
      provider: 'Airtel',
      distributor: 'XYZ Telecom',
      plan: 'Corporate Postpaid',
      monthlyAmount: '₹399',
      assignedAsset: 'Samsung M14 (AST-1001)',
      expiry: '25-Jun-2026'
    }
  }
];

const initialCategoryData = [
  { name: 'Mobile Phones', value: 212, color: '#4f46e5' },
  { name: 'Laptops', value: 120, color: '#10b981' },
  { name: 'Furniture', value: 85, color: '#f59e0b' },
  { name: 'Printers', value: 45, color: '#ec4899' },
  { name: 'Others', value: 70, color: '#94a3b8' },
];
const partnersData = [
  {
    id: 1,
    name: 'Airtel',
    sub: 'XYZ Telecom',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/Airtel_logo-01.png',
    contact: 'Rajesh Kumar',
    phone: '+91 98765 43210',
    address: 'Plot 45, Malviya Nagar, Jaipur'
  },
  {
    id: 2,
    name: 'Jio',
    sub: 'ABC Communications',
    // Jio ka logo link yahan add kiya gaya hai
    logo: 'https://upload.wikimedia.org/wikipedia/commons/b/bf/Reliance_Jio_Logo.svg',
    contact: 'Amit Singh',
    phone: '+91 91234 56789',
    address: 'Floor 2, Mansarovar, Jaipur'
  }
];

const companies = ['Jaipur Office', 'Bangalore Office', 'Mumbai Office'];
const roles = ['admin', 'owner'];

export default function RS9Dashboard() {
  const [view, setView] = useState("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [time, setTime] = useState("");
  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();

      // 1. Live Time set karein (Format: 12:45:30 PM)
      setTime(now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }));

      // 2. Greeting set karein
      const hour = now.getHours();
      if (hour < 12) setGreeting("Good Morning ☀️");
      else if (hour < 17) setGreeting("Good Afternoon 🌤️");
      else if (hour < 21) setGreeting("Good Evening 🌆");
      else setGreeting("Good Night 🌙");
    };

    updateClock(); // Turant chalane ke liye
    const timer = setInterval(updateClock, 1000); // Har second update karne ke liye

    return () => clearInterval(timer); // Cleanup
  }, []);
  // -----
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [activeModal, setActiveModal] = useState(null);

  // Data states
  const [assets, setAssets] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [assetFilter, setAssetFilter] = useState(null);
  const [filterCompany, setFilterCompany] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterAssignedTo, setFilterAssignedTo] = useState('');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState('category');
  const filterPanelRef = useRef(null);
  const router = useRouter();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showEmails, setShowEmails] = useState(false);

  const notifications = [
    { id: 1, title: 'SIM Expiring', desc: 'Airtel SIM (9876...) 5 din mein expire ho rahi hai.', time: '2h ago', color: 'text-red-500' },
    { id: 2, title: 'New Asset Assigned', desc: 'Laptop AST-2001 Priya ko assign kiya gaya.', time: '5h ago', color: 'text-indigo-500' },
  ];

  const emails = [
    { id: 1, from: 'Sanjay Sharma', subject: 'Asset Repair', preview: 'Sir, mera Samsung M14 ka screen...', time: '10:30 AM' },
    { id: 2, from: 'HR Dept', subject: 'New Joining', preview: 'Next week 5 naye employees join...', time: 'Yesterday' },
  ];

  const parseExpiryDate = (value) => {
    if (!value) return null;
    const raw = value.toString().trim();
    const date = new Date(raw);
    if (!isNaN(date.getTime())) return date;

    const monthNames = {
      jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
      jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
    };
    const parts = raw.replace(/,/g, '').split(/[-\s\/]+/).filter(Boolean);
    if (parts.length < 3) return null;

    let [day, month, year] = parts;
    if (!isNaN(Number(month))) {
      month = Number(month) - 1;
    } else {
      month = monthNames[month.toLowerCase()?.slice(0, 3)];
    }
    day = Number(day);
    year = Number(year);
    if (!month && month !== 0) return null;
    if (Number.isNaN(day) || Number.isNaN(year)) return null;
    return new Date(year, month, day);
  };

  const isExpiringSoon = (value, days = 30) => {
    const expiry = parseExpiryDate(value);
    if (!expiry) return false;
    const now = new Date();
    const delta = expiry.getTime() - now.getTime();
    return delta >= 0 && delta <= days * 24 * 60 * 60 * 1000;
  };

  const simExpiringCount = assets.filter(a => a.category === 'SIM Card' && isExpiringSoon(a.details?.expiry, 30)).length;
  const warrantyExpiringCount = assets.filter(a => {
    return isExpiringSoon(a.details?.warrantyExpiry, 30) || isExpiringSoon(a.details?.amcExpiry, 30);
  }).length;

  // Form states
  const [formData, setFormData] = useState({ category: '', status: 'Available', assignedTo: '', company: '' });
  const [gmailList, setGmailList] = useState(['']);
  const [waList, setWaList] = useState(['']);
  const [phoneList, setPhoneList] = useState(['']);
  const [assignAssetId, setAssignAssetId] = useState('');
  const [assignTo, setAssignTo] = useState('');
  const [assignBy, setAssignBy] = useState('');

  // Maintenance & Expired status states
  const [maintenanceAssetId, setMaintenanceAssetId] = useState('');
  const [maintenanceReason, setMaintenanceReason] = useState('');
  const [maintenanceDate, setMaintenanceDate] = useState('');
  const [expiredAssetId, setExpiredAssetId] = useState('');
  const [expiredReason, setExpiredReason] = useState('');
  const [expiredDate, setExpiredDate] = useState('');

  const [user, setUser] = useState(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [isSignUp, setIsSignUp] = useState(false);
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpRole, setSignUpRole] = useState('user');
  const [signUpCompany, setSignUpCompany] = useState('');

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      if (!signUpName.trim()) { setLoginError('Name is required'); setLoginLoading(false); return; }
      if (!signUpEmail.trim()) { setLoginError('Email is required'); setLoginLoading(false); return; }
      if (!signUpPassword.trim()) { setLoginError('Password is required'); setLoginLoading(false); return; }
      if (!signUpRole) { setLoginError('Role is required'); setLoginLoading(false); return; }
      if (!signUpCompany) { setLoginError('Company is required'); setLoginLoading(false); return; }

      const response = await fetch('/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: signUpName.trim(),
          email: signUpEmail.trim(),
          password: signUpPassword.trim(),
          role: signUpRole,
          company: signUpCompany
        })
      });

      const json = await response.json();
      if (json.success) {
        const nextUser = {
          id: json.user?.id,
          name: json.user?.name || 'User',
          email: json.user?.email,
          role: json.user?.role,
          company: json.user?.company
        };
        setUser(nextUser);
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('oam_user', JSON.stringify(nextUser));
        }
      } else {
        setLoginError(json.error || 'Registration failed');
      }
    } catch (err) {
      setLoginError('Network error: ' + err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      if (!loginEmail.trim()) { setLoginError('Email is required'); setLoginLoading(false); return; }
      if (!loginPassword.trim()) { setLoginError('Password is required'); setLoginLoading(false); return; }

      const response = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword.trim()
        })
      });

      const json = await response.json();
      if (json.success) {
        const nextUser = {
          id: json.user?.id,
          name: json.user?.name || 'User',
          email: json.user?.email,
          role: json.user?.role,
          company: json.user?.company
        };
        setUser(nextUser);
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('oam_user', JSON.stringify(nextUser));
        }
      } else {
        setLoginError(json.error || 'Login failed');
      }
    } catch (err) {
      setLoginError('Network error: ' + err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('oam_user');
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = window.localStorage.getItem('oam_user');
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch (error) {
        console.warn('Invalid saved user data', error);
      }
    }
  }, []);

  // ─── DATA FETCHING ───────────────────────────────────────────
  const fetchAssets = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.set('search', searchTerm);
      const res = await fetch(`/api/assets?${params}`);
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : [];

      if (json.success && data.length > 0) {
        // DB se data aaya — directly set karo, no fallback to fake initialAssets
        setAssets(data);
      } else if (json.success && data.length === 0) {
        // DB empty hai — initialAssets dikhao
        setAssets(initialAssets);
      } else {
        // API error — initialAssets fallback
        setAssets(initialAssets);
        if (json.error) setError(json.error);
      }
    } catch (e) {
      setAssets(initialAssets);
      setError('Assets load nahi hue. Server check karo.');
    }
  }, [searchTerm, user]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/stats');
      const json = await res.json();
      if (json.success && json.data && Object.keys(json.data).length > 0) {
        setStats(json.data);
      } else {
        const filtered = user ? initialAssets.filter(asset => !asset.company || asset.company === user.company) : initialAssets;
        setStats({
          assets: {
            total: filtered.length,
            assigned: filtered.filter(a => a.status === 'Assigned').length,
            available: filtered.filter(a => a.status === 'Available').length,
            maintenance: filtered.filter(a => a.status === 'Under Maintenance').length,
            expired: filtered.filter(a => a.status === 'Expired' || a.status === 'Lost').length,
          },
          sims: {
            total: filtered.filter(a => a.category === 'SIM Card').length,
            assigned: filtered.filter(a => a.category === 'SIM Card' && a.status === 'Assigned').length,
            available: filtered.filter(a => a.category === 'SIM Card' && a.status === 'Available').length,
          },
          categoryBreakdown: initialCategoryData,
        });
      }
    } catch (e) {
      const filtered = user ? initialAssets.filter(asset => !asset.company || asset.company === user.company) : initialAssets;
      setStats({
        assets: {
          total: filtered.length,
          assigned: filtered.filter(a => a.status === 'Assigned').length,
          available: filtered.filter(a => a.status === 'Available').length,
          maintenance: filtered.filter(a => a.status === 'Under Maintenance').length,
          expired: filtered.filter(a => a.status === 'Expired' || a.status === 'Lost').length,
        },
        sims: {
          total: filtered.filter(a => a.category === 'SIM Card').length,
          assigned: filtered.filter(a => a.category === 'SIM Card' && a.status === 'Assigned').length,
          available: filtered.filter(a => a.category === 'SIM Card' && a.status === 'Available').length,
        },
        categoryBreakdown: initialCategoryData,
      });
      console.error('Stats error:', e);
    }
  }, [user]);

  // Initial load once user is present
  useEffect(() => {
    if (!user) return;

    const init = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchAssets(), fetchStats()]);
      } catch (e) {
        const filtered = user ? initialAssets.filter(asset => !asset.company || asset.company === user.company) : initialAssets;
        setAssets(filtered);
        setStats({
          assets: {
            total: filtered.length,
            assigned: filtered.filter(a => a.status === 'Assigned').length,
            available: filtered.filter(a => a.status === 'Available').length,
            maintenance: filtered.filter(a => a.status === 'Under Maintenance').length,
            expired: filtered.filter(a => ['Expired', 'Lost'].includes(a.status)).length,
          },
          sims: {
            total: filtered.filter(a => a.category === 'SIM Card').length,
            assigned: filtered.filter(a => a.category === 'SIM Card' && a.status === 'Assigned').length,
            available: filtered.filter(a => a.category === 'SIM Card' && a.status === 'Available').length,
          },
          categoryBreakdown: initialCategoryData,
        });
      }
      setLoading(false);
    };
    init();
  }, [user]);

  // Search ke saath debounce
  useEffect(() => {
    const t = setTimeout(() => fetchAssets(), 300);
    return () => clearTimeout(t);
  }, [searchTerm]);
  // ─── FORM SUBMIT (FIXED STRUCTURE) ─────────────────────────────────────────────
  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const isSim = activeModal === 'sim' || formData.category === 'SIM Card';
      const isEditing = Boolean(formData.id);
      let details = { ...(formData.details || {}) };
      let bodyPayload;

      if (isSim && !isEditing) {
        // SIM Specific Validation
        if (!details.simNumber || !details.provider || !formData.company) {
          setError('SIM Number, Provider aur Company zaroori hain.');
          setSaving(false);
          return;
        }

        const isSubmitted = Boolean(details.submittedTo || details.submittedBy);
        const assignedName = (details.assignedTo || formData.assignedTo || '').toString().trim();
        bodyPayload = {
          company: formData.company,
          name: `${details.provider} SIM ${details.simNumber}`, // Automatic Name generate karna
          category: 'SIM Card',
          brand: details.provider,
          model: details.plan || 'Corporate',
          status: isSubmitted ? 'Available' : (assignedName ? 'Assigned' : 'Available'),
          ...(isSubmitted ? { assignedTo: '-' } : (assignedName ? { assignedTo: assignedName } : {})),
          location: 'Jaipur Office', // Default ya form se le sakte hain
          details: {
            simNumber: details.simNumber,
            provider: details.provider,
            distributor: details.distributor || '',
            plan: details.plan || '',
            monthlyAmount: details.monthlyAmount || '',
            assignedAsset: details.assignedAsset || '',
            expiry: details.expiry || ''
          }
        };
      } else {
        // Normal Asset Logic (Laptop/Mobile etc.)
        if (formData.category === 'Mobile Phone') {
          details.gmails = gmailList.filter(Boolean);
          details.whatsapp = waList.filter(Boolean);
          details.phoneNumbers = phoneList.filter(Boolean);
        }
        const categoryVal = formData.category === 'Other' ? (formData.customCategory || 'Other') : formData.category;
        if (details.submittedTo || details.submittedBy) {
          details.assignedTo = '';
          details.assignedBy = '';
          details.assignedAt = '';
        }
        bodyPayload = {
          ...formData,
          category: categoryVal,
          assignedTo: (details.submittedTo || details.submittedBy) ? '-' : formData.assignedTo,
          details: details
        };

        if (details.submittedTo || details.submittedBy) {
          bodyPayload.status = 'Available';
        }
      }

      const endpoint = isEditing ? `/api/assets/${encodeURIComponent(formData.id)}` : (isSim ? '/api/sims' : '/api/assets');
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });

      const json = await res.json();

      if (json.success) {
        // If server returned fresh stats, use them to update state reliably
        if (isSim && json.stats) {
          setStats(prev => ({ ...(prev || {}), sims: json.stats }));
        }
        // Fallback: optimistic increment if server didn't return counts
        else if (isSim) {
          try {
            setStats(prev => {
              const prevSims = (prev && prev.sims) || { total: 0, assigned: 0, available: 0 };
              const wasAssigned = (bodyPayload && (bodyPayload.status === 'Assigned')) || false;
              const newTotal = (prevSims.total || 0) + 1;
              const newAssigned = (prevSims.assigned || 0) + (wasAssigned ? 1 : 0);
              const newAvailable = newTotal - newAssigned;
              return {
                ...(prev || {}),
                sims: {
                  total: newTotal,
                  assigned: newAssigned,
                  available: newAvailable,
                }
              };
            });
          } catch (e) {
            // ignore optimistic update errors
          }
        }

        if (isEditing && selectedAsset?.id === json.data?.id) {
          setSelectedAsset(json.data);
        }

        await Promise.all([fetchAssets(), fetchStats()]);
        setActiveModal(null);
        setFormData({ category: '', status: 'Available', assignedTo: '', company: '', details: {} });
        setGmailList(['']);
        setWaList(['']);
        setPhoneList(['']);
      } else {
        setError(json.error || 'Server error: Data format mismatch.');
      }
    } catch (e) {
      setError('Network error. Backend server check karein.');
    } finally {
      setSaving(false);
    }
  };

  // Delete an asset by id
  const deleteAsset = async (id) => {
    if (!confirm(`Delete asset ${id}? This cannot be undone.`)) return;
    try {
      setSaving(true);
      const res = await fetch(`/api/assets/${encodeURIComponent(id)}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        await Promise.all([fetchAssets(), fetchStats()]);
        setSelectedAsset(null);
      } else {
        setError(json.error || 'Delete failed');
      }
    } catch (err) {
      setError('Network error during delete');
    } finally {
      setSaving(false);
    }
  };

  const exportSelectedAsset = (asset) => {
    if (!asset) return;
    const assetToExport = {
      ...asset,
      details: asset.details || {},
    };
    const json = JSON.stringify(assetToExport, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${asset.id || 'asset'}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  // Close filter panel on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (filterPanelRef.current && !filterPanelRef.current.contains(e.target)) {
        setShowFilterPanel(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const filteredAssets = assets.filter(a => {
    if (user && user.role !== 'admin' && user.role !== 'owner') {
      if (a.company && a.company !== user.company) return false;
    }
    const q = searchTerm?.toLowerCase?.() || '';
    const matchesSearch = !q || (a.name || '').toLowerCase().includes(q) || (a.id || '').toLowerCase().includes(q) || (a.assignedTo || '').toLowerCase().includes(q) || (a.brand || '').toLowerCase().includes(q) || (a.category || '').toLowerCase().includes(q);
    if (!matchesSearch) return false;

    // Apply company filter
    if (filterCompany && a.company !== filterCompany) return false;

    // Apply status filter
    if (filterStatus && a.status !== filterStatus) return false;

    // Apply category filter
    if (filterCategory && a.category !== filterCategory) return false;

    // Apply assignedTo filter
    if (filterAssignedTo && a.assignedTo !== filterAssignedTo) return false;

    if (!assetFilter) return true;
    if (assetFilter.status) return a.status === assetFilter.status;
    if (assetFilter.statuses && Array.isArray(assetFilter.statuses)) return assetFilter.statuses.includes(a.status);
    return true;
  });

  // Unique values for filter options
  const allCategoriesMain = [...new Set(assets.map(a => a.category?.trim()).filter(Boolean))].sort();
  const allStatusesMain = [...new Set(assets.map(a => a.status?.trim()).filter(Boolean))].sort();
  const allCompaniesMain = [...new Set(assets.map(a => a.company?.trim()).filter(Boolean))].sort();
  const allAssignedToMain = [...new Set(assets.map(a => a.assignedTo?.trim()).filter(v => v && v !== '-'))].sort();
  const totalActiveFiltersMain = (filterCategory ? 1 : 0) + (filterStatus ? 1 : 0) + (filterCompany ? 1 : 0) + (filterAssignedTo ? 1 : 0);
  const clearAllFiltersMain = () => { setFilterCategory(''); setFilterStatus(''); setFilterCompany(''); setFilterAssignedTo(''); };
  const activeChipsMain = [
    ...(filterCategory ? [{ label: filterCategory, type: 'category' }] : []),
    ...(filterStatus ? [{ label: filterStatus, type: 'status' }] : []),
    ...(filterCompany ? [{ label: filterCompany, type: 'company' }] : []),
    ...(filterAssignedTo ? [{ label: filterAssignedTo, type: 'assignedTo' }] : []),
  ];
  const removeChipMain = (type) => {
    if (type === 'category') setFilterCategory('');
    if (type === 'status') setFilterStatus('');
    if (type === 'company') setFilterCompany('');
    if (type === 'assignedTo') setFilterAssignedTo('');
  };
  const filterTabsMain = [
    { key: 'category', label: 'Category', options: allCategoriesMain, value: filterCategory, setter: setFilterCategory },
    { key: 'status', label: 'Status', options: allStatusesMain, value: filterStatus, setter: setFilterStatus },
    { key: 'company', label: 'Company', options: allCompaniesMain, value: filterCompany, setter: setFilterCompany },
    { key: 'assignedTo', label: 'Assigned To', options: allAssignedToMain, value: filterAssignedTo, setter: setFilterAssignedTo },
  ];
  const activeTabMain = filterTabsMain.find(t => t.key === activeFilterTab) || filterTabsMain[0];
  const formatDateMain = (dateVal) => {
    if (!dateVal) return '-';
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };
  const statusColorMain = (status) => {
    const st = (status || '').toLowerCase();
    if (st === 'assigned') return 'bg-emerald-100 text-emerald-700';
    if (st === 'available') return 'bg-blue-100 text-blue-700';
    if (st === 'under maintenance' || st === 'maintenance') return 'bg-amber-100 text-amber-700';
    if (st === 'expired' || st === 'lost') return 'bg-red-100 text-red-700';
    return 'bg-slate-100 text-slate-600';
  };

  // ─── STATS (fallback to 0 while loading) ─────────────────────
  const s = {
    total: filteredAssets.length,
    assigned: filteredAssets.filter(a => a.status === 'Assigned').length,
    available: filteredAssets.filter(a => a.status === 'Available').length,
    maintenance: filteredAssets.filter(a => a.status === 'Under Maintenance').length,
    expired: filteredAssets.filter(a => ['Expired', 'Lost'].includes(a.status)).length,
  };
  const simS = {
    total: filteredAssets.filter(a => a.category === 'SIM Card').length,
    assigned: filteredAssets.filter(a => a.category === 'SIM Card' && a.status === 'Assigned').length,
    available: filteredAssets.filter(a => a.category === 'SIM Card' && a.status === 'Available').length,
  };

  // Calculate dynamic category breakdown based on the assets the user actually has access to (filteredAssets)
  const dynamicCategoryBreakdown = (() => {
    const counts = {};
    filteredAssets.forEach(a => {
      const cat = a.category || 'Others';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], i) => ({
        name,
        value,
        color: ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#94a3b8'][i % 5]
      }));
  })();

  const chartData = dynamicCategoryBreakdown.length > 0
    ? dynamicCategoryBreakdown
    : [{ name: 'No Assets', value: 1, color: '#e2e8f0' }];

  const donutTotal = filteredAssets.length;

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8">
          {isSignUp ? (
            <>
              <h1 className="text-3xl font-black text-slate-900 mb-4">Sign Up</h1>
              <p className="text-sm text-slate-500 mb-6">Create a new account to manage office assets.</p>
              <form onSubmit={handleSignUp} className="space-y-4">
                {loginError && <p className="text-sm text-red-600 font-bold bg-red-50 px-3 py-2 rounded">{loginError}</p>}

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={signUpName}
                    onChange={e => setSignUpName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50 outline-none"
                    disabled={loginLoading}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={signUpEmail}
                    onChange={e => setSignUpEmail(e.target.value)}
                    placeholder="your.email@company.com"
                    className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50 outline-none"
                    disabled={loginLoading}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
                  <input
                    type="password"
                    value={signUpPassword}
                    onChange={e => setSignUpPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50 outline-none"
                    disabled={loginLoading}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Role</label>
                  <select
                    value={signUpRole}
                    onChange={e => setSignUpRole(e.target.value)}
                    className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50 outline-none font-bold"
                    disabled={loginLoading}
                  >
                    <option value="user">User (View Only)</option>
                    <option value="admin">Admin</option>
                    <option value="owner">Owner</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Company</label>
                  <input
                    type="text"
                    value={signUpCompany}
                    onChange={e => setSignUpCompany(e.target.value)}
                    placeholder="Enter company name"
                    className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50 outline-none"
                    disabled={loginLoading}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full bg-indigo-600 text-white py-3 rounded-2xl font-black uppercase tracking-widest disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loginLoading ? <><Loader2 size={18} className="animate-spin" /> Creating Account...</> : 'Sign Up'}
                </button>

                <div className="text-center mt-4">
                  <button
                    type="button"
                    onClick={() => { setIsSignUp(false); setLoginError(''); }}
                    className="text-indigo-600 font-bold text-sm hover:underline"
                  >
                    Already have an account? Login
                  </button>
                </div>
              </form>
            </>
          ) : (
            <>
              <h1 className="text-3xl font-black text-slate-900 mb-4">Login</h1>
              <p className="text-sm text-slate-500 mb-6">Enter your email and password to login.</p>
              <form onSubmit={handleLogin} className="space-y-4">
                {loginError && <p className="text-sm text-red-600 font-bold bg-red-50 px-3 py-2 rounded">{loginError}</p>}

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    placeholder="your.email@company.com"
                    className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50 outline-none"
                    disabled={loginLoading}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50 outline-none"
                    disabled={loginLoading}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full bg-indigo-600 text-white py-3 rounded-2xl font-black uppercase tracking-widest disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loginLoading ? <><Loader2 size={18} className="animate-spin" /> Logging in...</> : 'Login'}
                </button>

                <div className="text-center mt-4">
                  <button
                    type="button"
                    onClick={() => { setIsSignUp(true); setLoginError(''); }}
                    className="text-indigo-600 font-bold text-sm hover:underline"
                  >
                    Don't have an account? Sign Up
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f8fafc] font-sans text-slate-900">

      {/* SIDEBAR */}
      <aside className="w-64 bg-[#1e2640] text-slate-400 flex flex-col fixed h-full z-50">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center font-black text-[#1e2640] text-xl">RS</div>
          <div className="leading-none">
            <h1 className="text-white font-black text-xl tracking-tighter">RS9</h1>
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-50">Asset Management</p>
          </div>
        </div>
        <nav className="flex-1 px-4 space-y-1 mt-4 overflow-y-auto">
          <div onClick={() => setView("dashboard")} className={`${view === 'dashboard' ? 'bg-indigo-600 text-white shadow-lg' : 'hover:bg-white/5'} flex items-center gap-3 p-3 rounded-xl cursor-pointer transition`}>
            <LayoutGrid size={18} /> <span className="text-sm font-bold">Dashboard</span>
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest px-3 pt-6 pb-2 opacity-50">Asset Management</p>
          <NavItem active={view === 'assets'} onClick={() => setView("assets")} icon={<Database size={18} />} label="Assets" />
          <NavItem active={view === 'categories'} onClick={() => setView("categories")} icon={<LayoutGrid size={18} />} label="Categories" />
          {(user?.role === 'admin' || user?.role === 'owner') && <NavItem active={view === 'assignments'} onClick={() => setView("assignments")} icon={<UserPlus size={18} />} label="Assignments" />}
          <p className="text-[10px] font-black uppercase tracking-widest px-3 pt-6 pb-2 opacity-50">Inventory</p>
          <NavItem active={view === 'sims'} onClick={() => setView("sims")} icon={<Wifi size={18} />} label="SIM Management" />
          <p className="text-[10px] font-black uppercase tracking-widest px-3 pt-6 pb-2 opacity-50">Reports</p>
          <NavItem active={view === 'assetReports'} onClick={() => setView("assetReports")} icon={<FileText size={18} />} label="Asset Reports" />
          <NavItem active={view === 'warrantyReports'} onClick={() => setView("warrantyReports")} icon={<ShieldCheck size={18} />} label="Warranty Reports" />
          <NavItem active={view === 'settings'} onClick={() => setView("settings")} icon={<Settings size={18} />} label="Settings" />
        </nav>
      </aside>

      {/* MAIN */}
      <main className="flex-1 ml-64 p-8">
        <header className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">
              {view === 'dashboard' ? 'Dashboard'
                : view === 'assets' ? 'Assets Inventory'
                  : view === 'categories' ? 'Categories'
                    : view === 'assignments' ? 'Assignments'
                      : view === 'sims' ? 'SIM Management'
                        : view === 'assetReports' ? 'Asset Reports'
                          : view === 'warrantyReports' ? 'Warranty Reports'
                            : view === 'settings' ? 'Settings'
                              : 'Dashboard'}
            </h2>

            {/* Time aur Greeting yahan show hoga */}
            <div className="flex items-center gap-2 mt-1">
              <div className="space-y-2">
                <p className="text-sm text-slate-400 font-medium">{greeting}, {user?.name || 'User'}!</p>
                <p className="text-sm text-slate-400 font-medium">{user?.company || 'No company selected'}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-md font-bold border border-indigo-100">{time}</span>
              </div>
            </div>
          </div>

          {/* Right side - Logout button */}
          <div className="flex items-center gap-4">
            <button
              onClick={handleLogout}
              className="px-6 py-2 bg-red-50 text-red-500 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border-none outline-none ring-0 hover:bg-red-500 hover:text-white transition-all active:scale-95 shadow-sm"
            >
              Logout
            </button>
          </div>
        </header>
        {/* Global error banner */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-5 py-3 rounded-xl flex items-center justify-between text-sm font-bold">
            <span>⚠ {error}</span>
            <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600"><X size={16} /></button>
          </div>
        )}

        {/* Loading state */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="animate-spin text-indigo-600" size={40} />
          </div>
        ) : view === "dashboard" ? (
          <>
            {/* STATS CARDS */}
            <div className="grid grid-cols-5 gap-4 mb-8">
              <StatCard label="Total Assets" count={s.total ?? 0} icon={<Database className="text-indigo-600" />} color="indigo" href="/inventory" />
              <StatCard label="Assigned Assets" count={s.assigned ?? 0} icon={<UserCheck className="text-emerald-600" />} color="emerald" href="/inventory?status=assigned" />
              <StatCard label="Available Assets" count={s.available ?? 0} icon={<CheckCircle2 className="text-purple-600" />} color="purple" href="/inventory?status=available" />
              <StatCard label="Under Maintenance" count={s.maintenance ?? 0} icon={<Activity className="text-orange-600" />} color="orange" href="/inventory?status=maintenance" />
              <StatCard label="Expired / Lost" count={s.expired ?? 0} icon={<AlertCircle className="text-red-600" />} color="red" href="/inventory?status=expired" />
            </div>

            <div className="grid grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-2 mb-6"><Wifi size={18} className="text-indigo-600" /><h3 className="font-black text-sm uppercase tracking-wider text-slate-700">SIM Overview</h3></div>
                <div className="grid grid-cols-3 gap-2 text-center mb-6">
                  <div><p className="text-xs font-bold text-slate-400">Total</p><p className="text-xl font-black">{simS.total ?? 0}</p></div>
                  <div><p className="text-xs font-bold text-slate-400">Asgn</p><p className="text-xl font-black">{simS.assigned ?? 0}</p></div>
                  <div><p className="text-xs font-bold text-slate-400">Avail</p><p className="text-xl font-black text-emerald-500">{simS.available ?? 0}</p></div>
                </div>
                <button onClick={() => router.push('/inventory?category=SIM%20Card')} className="w-full text-[10px] font-black text-indigo-600 uppercase tracking-widest text-center mt-4 border-t pt-4">View All SIMs →</button>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="font-black text-sm uppercase tracking-wider text-slate-700 mb-6">Partner HUB</h3>
                <div className="space-y-4">
                  {/* Humne hardcoded Airtel/Jio ko hata kar map function laga diya hai */}
                  {partnersData.map(partner => (
                    <DistRow
                      key={partner.id}
                      logo={partner.logo}
                      name={partner.name}
                      sub={partner.sub}
                      count="—"
                      onClick={() => setSelectedPartner(partner)}
                    />
                  ))}
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="font-black text-sm uppercase tracking-wider text-slate-700 mb-6">Alerts</h3>
                <div className="space-y-3">
                  <AlertRow label="SIM Expiring" count={simExpiringCount} color="red" onClick={() => setView('sims')} />
                  <AlertRow label="Warranty Expiring" count={warrantyExpiringCount} color="orange" onClick={() => setView('warrantyReports')} />
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="font-black text-sm uppercase tracking-wider text-slate-700 mb-4">By Category</h3>
                <div className="h-40 w-full relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={chartData} innerRadius={50} outerRadius={65} paddingAngle={5} dataKey="value">
                        {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center">
                      <p className="text-xs font-bold text-slate-400">Total</p>
                      <p className="text-xl font-black">{donutTotal}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-8 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-5 flex justify-between items-center border-b">
                  <h3 className="font-black text-slate-800 uppercase text-sm tracking-widest">Recent Assets</h3>
                  <button onClick={() => setView('assets')} className="text-[10px] font-black text-indigo-600 uppercase">View All</button>
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-widest">
                    <tr><th className="p-4">ID</th><th className="p-4">Item Name</th><th className="p-4">Status</th><th className="p-4">NAME </th></tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredAssets.slice(0, 5).map(a => (
                      <tr key={a._id || a.id} onClick={() => setSelectedAsset(a)} className="hover:bg-slate-50 cursor-pointer transition">
                        <td className="p-4 font-bold text-indigo-600">{a.id}</td>
                        <td className="p-4 font-bold">{a.name} <p className="text-[10px] text-slate-400">{a.category}</p></td>
                        <td className="p-4"><span className={`px-2 py-1 rounded-lg font-black text-[9px] uppercase ${a.status === 'Assigned' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>{a.status}</span></td>
                        <td className="p-4 font-bold text-slate-500">{a.assignedTo}</td>
                      </tr>
                    ))}
                    {filteredAssets.length === 0 && (
                      <tr><td colSpan={4} className="p-8 text-center text-slate-400 font-bold">Koi asset nahi mila</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="col-span-4 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="font-black text-slate-800 uppercase text-sm tracking-widest mb-6">Quick Actions</h3>
                <div className="space-y-4">
                  {user?.role === 'admin' || user?.role === 'owner' ? (
                    <>
                      <div className="grid grid-cols-3 gap-4">
                        <ActionButton icon={<Plus size={18} />} label="Add Asset" color="indigo" onClick={() => { setActiveModal('asset'); setFormData({ category: '', status: 'Available', assignedTo: '', company: user?.company || '', details: {} }); setGmailList(['']); setWaList(['']); setPhoneList(['']); }} />
                        <ActionButton icon={<Wifi size={18} />} label="Add SIM" color="emerald" onClick={() => { setActiveModal('sim'); setFormData({ category: 'SIM Card', status: 'Available', assignedTo: '', company: user?.company || '', details: {} }); setGmailList(['']); setWaList(['']); setPhoneList(['']); }} />
                        <ActionButton icon={<UserPlus size={18} />} label="Assign Asset" color="blue" onClick={() => setActiveModal('assign')} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <ActionButton icon={<Wrench size={18} />} label="Under Maintenance" color="yellow" onClick={() => { setMaintenanceAssetId(''); setMaintenanceReason(''); setMaintenanceDate(''); setActiveModal('maintenance'); }} />
                        <ActionButton icon={<AlertCircle size={18} />} label="Expired / Lost" color="red" onClick={() => { setExpiredAssetId(''); setExpiredReason(''); setExpiredDate(''); setActiveModal('expired'); }} />
                      </div>
                    </>
                  ) : (
                    <div className="p-4 bg-slate-50 border border-slate-200 text-slate-500 rounded-xl text-xs font-bold text-center">
                      ⚠ No actions permitted. View-only access.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : view === 'assets' ? (
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100">
            <div className="p-6 bg-slate-50 flex justify-between items-center border-b rounded-t-2xl">
              <button onClick={() => setView('dashboard')} className="text-indigo-600 font-black text-xs uppercase">← Back</button>
              {(user?.role === 'admin' || user?.role === 'owner') && (
                <button onClick={() => { setActiveModal('asset'); setFormData({ category: '', status: 'Available', assignedTo: '', company: user?.company || '', details: {} }); setGmailList(['']); setWaList(['']); setPhoneList(['']); }} className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg shadow-indigo-100 flex items-center gap-2">
                  <Plus size={16} /> Add New Item
                </button>
              )}
            </div>

            {/* Flipkart-style Search + Filter Bar */}
            <div className="p-4 bg-white border-b border-slate-100">
              <div className="flex items-center gap-3">
                {/* Search Input */}
                <div className="flex-1 relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Search by name, ID, brand, assigned to..."
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 transition placeholder:text-slate-400"
                  />
                  {searchTerm && (
                    <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Active Filter Chips inline */}
                {activeChipsMain.length > 0 && (
                  <div className="flex items-center gap-2 max-w-[300px] lg:max-w-[450px] overflow-x-auto scrollbar-none py-1 flex-shrink-0 transition-all duration-200">
                    {activeChipsMain.map((chip, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-2 py-1.5 rounded-lg text-xs font-bold border border-indigo-100 flex-shrink-0">
                        <span className="text-[9px] text-indigo-400 uppercase">{chip.type === 'assignedTo' ? 'Person' : chip.type}:</span>
                        <span className="truncate max-w-[80px]">{chip.label}</span>
                        <button onClick={() => removeChipMain(chip.type)} className="text-indigo-400 hover:text-indigo-600 ml-0.5 transition-colors"><X size={12} /></button>
                      </span>
                    ))}
                    <button onClick={clearAllFiltersMain} className="text-xs font-bold text-red-500 hover:text-red-700 px-2 py-1 rounded-lg hover:bg-red-50 transition flex-shrink-0">Clear</button>
                  </div>
                )}

                {/* Filter Button */}
                <div className="relative" ref={filterPanelRef}>
                  <button
                    onClick={() => setShowFilterPanel(!showFilterPanel)}
                    className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition border ${totalActiveFiltersMain > 0
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                  >
                    <SlidersHorizontal size={16} />
                    Filters
                    {totalActiveFiltersMain > 0 && (
                      <span className="bg-white text-indigo-600 text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center">{totalActiveFiltersMain}</span>
                    )}
                    <ChevronDown size={14} className={`transition-transform ${showFilterPanel ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Flipkart-style Filter Panel */}
                  {showFilterPanel && (
                    <div className="absolute right-0 top-full mt-2 w-[520px] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
                      {/* Panel Header */}
                      <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
                        <h3 className="font-black text-sm text-slate-800 uppercase tracking-wider">Filters</h3>
                        <div className="flex items-center gap-3">
                          {totalActiveFiltersMain > 0 && (
                            <button onClick={clearAllFiltersMain} className="text-xs font-bold text-red-500 hover:text-red-700 transition uppercase tracking-wider">Clear All</button>
                          )}
                          <button onClick={() => setShowFilterPanel(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
                        </div>
                      </div>

                      {/* Panel Body */}
                      <div className="flex" style={{ height: '320px' }}>
                        {/* Left: Tabs */}
                        <div className="w-[160px] bg-slate-50 border-r border-slate-100 overflow-y-auto">
                          {filterTabsMain.map(tab => (
                            <button
                              key={tab.key}
                              onClick={() => setActiveFilterTab(tab.key)}
                              className={`w-full text-left px-4 py-3.5 text-xs font-bold uppercase tracking-wider transition flex items-center justify-between ${activeFilterTab === tab.key
                                ? 'bg-white text-indigo-600 border-l-[3px] border-indigo-600'
                                : 'text-slate-500 hover:bg-white hover:text-slate-700 border-l-[3px] border-transparent'
                                }`}
                            >
                              <span>{tab.label}</span>
                              {tab.value && <span className="bg-indigo-100 text-indigo-600 text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">1</span>}
                            </button>
                          ))}
                        </div>

                        {/* Right: Options */}
                        <div className="flex-1 overflow-y-auto p-3">
                          {activeTabMain.options.length === 0 ? (
                            <div className="flex items-center justify-center h-full text-slate-400 text-xs font-bold">No options available</div>
                          ) : (
                            <div className="space-y-1">
                              {activeTabMain.options.map(option => {
                                const isSelected = activeTabMain.value === option;
                                return (
                                  <button
                                    key={option}
                                    onClick={() => activeTabMain.setter(isSelected ? '' : option)}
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
                        <button onClick={() => setShowFilterPanel(false)} className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-xs font-black uppercase tracking-wider hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">Apply Filters</button>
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

            <div className="overflow-hidden rounded-b-2xl">
              <table className="w-full text-left">
                <thead className="bg-white text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] border-b">
                  <tr><th className="p-6">Asset ID</th><th className="p-6">Received Date</th><th className="p-6">Item Identity</th><th className="p-6">Location</th><th className="p-6">Status</th><th className="p-6">Assigned To</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredAssets.map((a) => (
                    <tr key={a._id || a.id} onClick={() => setSelectedAsset(a)} className="hover:bg-indigo-50/30 cursor-pointer transition">
                      <td className="p-6 font-black text-indigo-600">{a.id}</td>
                      <td className="p-6 text-xs font-bold text-slate-500">{formatDateMain(a.details?.receivedDate || '')}</td>
                      <td className="p-6 font-black text-slate-800">{a.name} <p className="text-[10px] text-slate-400 mt-1">{a.category} • {a.brand}</p></td>
                      <td className="p-6 font-bold text-slate-400 text-xs">{a.location}</td>
                      <td className="p-6"><span className={`px-3 py-1 rounded-full font-black text-[9px] uppercase ${statusColorMain(a.status)}`}>{a.status}</span></td>
                      <td className="p-6 font-black text-slate-700">{a.assignedTo || '-'}</td>
                    </tr>
                  ))}
                  {filteredAssets.length === 0 && (
                    <tr><td colSpan={6} className="p-12 text-center text-slate-400 font-bold">Koi asset nahi mila</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : view === 'categories' ? (
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
            <div className="p-6 bg-slate-50 flex justify-between items-center border-b">
              <button onClick={() => setView('dashboard')} className="text-indigo-600 font-black text-xs uppercase">← Back</button>
            </div>
            <div className="p-6">
              <div className="mb-8">
                <h3 className="text-lg font-black text-slate-800">Asset Categories</h3>
                <p className="text-sm text-slate-500 mt-1">Total Assets: <span className="font-black text-indigo-600">{filteredAssets.length}</span></p>
              </div>
              <div className="grid grid-cols-4 gap-4">
                {(() => {
                  // Get unique categories from assets (case-insensitive)
                  const categories = {};
                  filteredAssets.forEach(a => {
                    const cat = (a.category || 'Other').trim();
                    categories[cat] = (categories[cat] || 0) + 1;
                  });

                  // Sort by count (descending) then by name
                  const sorted = Object.entries(categories)
                    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

                  return sorted.map(([cat, count], i) => (
                    <div key={i} onClick={() => setAssetFilter({ category: cat })} className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-xl border border-indigo-200 hover:shadow-lg transition cursor-pointer hover:scale-105">
                      <p className="text-3xl font-black text-indigo-600">{count}</p>
                      <p className="text-xs font-bold text-indigo-600 mt-2 truncate">{cat}</p>
                    </div>
                  ));
                })()}
              </div>
              <div className="mt-8 p-4 bg-indigo-50 rounded-xl border border-indigo-200">
                <p className="text-sm font-bold text-indigo-700">Total Assets: <span className="text-2xl">{filteredAssets.length}</span></p>
              </div>
            </div>
          </div>
        ) : view === 'assignments' ? (
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
            <div className="p-6 bg-slate-50 flex justify-between items-center border-b">
              <button onClick={() => setView('dashboard')} className="text-indigo-600 font-black text-xs uppercase">← Back</button>
              {(user?.role === 'admin' || user?.role === 'owner') && (
                <button onClick={() => setActiveModal('assign')} className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg flex items-center gap-2">
                  <UserPlus size={16} /> New Assignment
                </button>
              )}
            </div>
            <div className="p-6">
              <h3 className="text-lg font-black text-slate-800 mb-6">Asset Assignments</h3>
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] border-b">
                  <tr><th className="p-4">Asset ID</th><th className="p-4">Asset Name</th><th className="p-4">Assigned To</th><th className="p-4">Assigned By</th><th className="p-4">Received Date</th><th className="p-4">Location</th></tr>
                </thead>
                <tbody className="divide-y">
                  {filteredAssets.filter(a => a.status === 'Assigned' && a.assignedTo && a.assignedTo !== '-').map(a => (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="p-4 font-bold text-indigo-600">{a.id}</td>
                      <td className="p-4 font-bold">{a.name}</td>
                      <td className="p-4 font-bold text-slate-700">{a.assignedTo}</td>
                      <td className="p-4 text-slate-600">{a.details?.assignedBy || '-'}</td>
                      <td className="p-4 text-slate-600">{a.details?.receivedDate ? new Date(a.details.receivedDate).toLocaleDateString() : '-'}</td>
                      <td className="p-4 text-slate-600">{a.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : view === 'assetReports' ? (
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
            <div className="p-6 bg-slate-50 flex justify-between items-center border-b">
              <button onClick={() => setView('dashboard')} className="text-indigo-600 font-black text-xs uppercase">← Back</button>
            </div>
            <div className="p-6">
              <h3 className="text-lg font-black text-slate-800 mb-6">Asset Reports</h3>
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-200">
                  <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Total Assets</p>
                  <p className="text-4xl font-black text-indigo-600 mt-2">{s.total ?? 0}</p>
                </div>
                <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-200">
                  <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Assigned</p>
                  <p className="text-4xl font-black text-emerald-600 mt-2">{s.assigned ?? 0}</p>
                </div>
                <div className="bg-purple-50 p-6 rounded-xl border border-purple-200">
                  <p className="text-xs font-bold text-purple-600 uppercase tracking-wider">Available</p>
                  <p className="text-4xl font-black text-purple-600 mt-2">{s.available ?? 0}</p>
                </div>
                <div className="bg-orange-50 p-6 rounded-xl border border-orange-200">
                  <p className="text-xs font-bold text-orange-600 uppercase tracking-wider">Under Maintenance</p>
                  <p className="text-4xl font-black text-orange-600 mt-2">{s.maintenance ?? 0}</p>
                </div>
              </div>
              <div className="mt-8 p-6 bg-slate-50 rounded-xl">
                <h4 className="font-black text-slate-800 mb-4">Category Breakdown</h4>
                <div className="space-y-2">
                  {chartData.map((cat, i) => (
                    <div key={i} className="flex justify-between items-center">
                      <span className="font-bold text-slate-700">{cat.name}</span>
                      <span className="font-black text-slate-800">{cat.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : view === 'warrantyReports' ? (
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
            <div className="p-6 bg-slate-50 flex justify-between items-center border-b">
              <button onClick={() => setView('dashboard')} className="text-indigo-600 font-black text-xs uppercase">← Back</button>
            </div>
            <div className="p-6">
              <h3 className="text-lg font-black text-slate-800 mb-6">Warranty & Maintenance Reports</h3>
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] border-b">
                  <tr><th className="p-4">Asset ID</th><th className="p-4">Name</th><th className="p-4">Category</th><th className="p-4">Warranty Expiry</th><th className="p-4">AMC Expiry</th></tr>
                </thead>
                <tbody className="divide-y">
                  {filteredAssets.map(a => (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="p-4 font-bold text-indigo-600">{a.id}</td>
                      <td className="p-4 font-bold">{a.name}</td>
                      <td className="p-4 text-slate-600">{a.category}</td>
                      <td className="p-4">{a.details?.warrantyExpiry ? <span className="bg-orange-100 text-orange-600 px-2 py-1 rounded text-xs font-bold">{a.details.warrantyExpiry}</span> : '-'}</td>
                      <td className="p-4">{a.details?.amcExpiry ? <span className="bg-purple-100 text-purple-600 px-2 py-1 rounded text-xs font-bold">{a.details.amcExpiry}</span> : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : view === 'settings' ? (
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
            <div className="p-6 bg-slate-50 flex justify-between items-center border-b">
              <button onClick={() => setView('dashboard')} className="text-indigo-600 font-black text-xs uppercase">← Back</button>
            </div>
            <div className="p-6 space-y-6">
              <h3 className="text-lg font-black text-slate-800">Settings</h3>
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-xl border">
                  <p className="font-black text-slate-700">Database Information</p>
                  <p className="text-xs text-slate-600 mt-2">Database: rs9_assets</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border">
                  <p className="font-black text-slate-700">Total Records</p>
                  <p className="text-xs text-slate-600 mt-2">Assets: {s.total ?? 0} | SIMs: {simS.total ?? 0}</p>
                </div>
                <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-200">
                  <button className="font-black text-indigo-600 text-sm">Export Data</button>
                </div>
                <div className="p-4 bg-orange-50 rounded-xl border border-orange-200">
                  <button className="font-black text-orange-600 text-sm">Backup Database</button>
                </div>
              </div>
            </div>
          </div>
        ) : view === 'sims' ? (
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
            <div className="p-6 bg-slate-50 flex justify-between items-center border-b">
              <button onClick={() => setView('dashboard')} className="text-indigo-600 font-black text-xs uppercase">← Back</button>
              {(user?.role === 'admin' || user?.role === 'owner') && (
                <button onClick={() => { setActiveModal('sim'); setFormData({ category: 'SIM Card', status: 'Available', assignedTo: '', company: user?.company || '', details: {} }); setGmailList(['']); setWaList(['']); setPhoneList(['']); }} className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg flex items-center gap-2">
                  <Plus size={16} /> Add SIM
                </button>
              )}
            </div>
            <table className="w-full text-left">
              <thead className="bg-white text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] border-b">
                <tr><th className="p-6">SIM Number</th><th className="p-6">Provider</th><th className="p-6">Status</th><th className="p-6">Assigned To</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredAssets.filter(a => a.category === 'SIM Card').map((a) => (
                  <tr key={a._id || a.id} className="hover:bg-indigo-50/30 cursor-pointer">
                    <td className="p-6 font-black text-indigo-600">{a.details?.simNumber || a.id}</td>
                    <td className="p-6 font-bold text-slate-700">{a.details?.provider || a.brand}</td>
                    <td className="p-6"><span className={`px-3 py-1 rounded-full font-black text-[9px] uppercase ${a.status === 'Assigned' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'}`}>{a.status}</span></td>
                    <td className="p-6 font-bold text-slate-700">{a.assignedTo || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-400 font-bold">Unknown view</p>
          </div>
        )}
      </main>

      {/* Modal: Add Asset / Add SIM / Assign Asset (minimal, safe) */}
      {activeModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
          <div className="bg-white p-6 rounded-2xl w-[520px] shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setActiveModal(null)} className="absolute right-4 top-4 text-slate-300 hover:text-red-500 transition"><X size={20} /></button>
            <h3 className="text-lg font-black text-slate-800 mb-4">{activeModal === 'sim' ? 'Add SIM' : activeModal === 'asset' ? (formData.id ? 'Edit Asset' : 'Add Asset') : activeModal === 'assign' ? 'Assign Asset' : activeModal === 'maintenance' ? 'Mark Under Maintenance' : activeModal === 'expired' ? 'Mark as Expired / Lost' : 'Action'}</h3>
            {error && <p className="mb-4 text-sm text-red-600 font-bold bg-red-50 px-3 py-2 rounded">{error}</p>}

            {activeModal === 'maintenance' ? (
              <form onSubmit={async (e) => {
                e.preventDefault();
                setSaving(true); setError(null);
                try {
                  if (!maintenanceAssetId) { setError('Select an asset'); setSaving(false); return; }
                  const payload = {
                    status: 'Under Maintenance',
                    details: {
                      ...(assets.find(a => (a.id === maintenanceAssetId))?.details || {}),
                      maintenanceReason: maintenanceReason || '',
                      maintenanceDate: maintenanceDate || new Date().toISOString().split('T')[0],
                    },
                  };
                  const res = await fetch(`/api/assets/${encodeURIComponent(maintenanceAssetId)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                  const json = await res.json();
                  if (json.success) {
                    await new Promise(resolve => setTimeout(resolve, 200));
                    await Promise.all([fetchAssets(), fetchStats()]);
                    setActiveModal(null);
                    setMaintenanceAssetId(''); setMaintenanceReason(''); setMaintenanceDate('');
                  } else {
                    setError(json.error || 'Update failed');
                  }
                } catch (err) {
                  setError('Network error during update');
                } finally { setSaving(false); }
              }} className="space-y-4">
                <FormField label="Select Asset">
                  <select className="w-full p-3 bg-slate-50 rounded-xl outline-none font-bold" value={maintenanceAssetId} onChange={e => setMaintenanceAssetId(e.target.value)}>
                    <option value="">— Select Asset —</option>
                    {assets.map(a => <option key={a._id || a.id} value={a.id}>{a.id} — {a.name}</option>)}
                  </select>
                </FormField>
                <FormField label="Reason / Notes"><textarea className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={maintenanceReason} onChange={e => setMaintenanceReason(e.target.value)} placeholder="Why is it under maintenance?" rows="3" /></FormField>
                <FormField label="Date"><input type="date" className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={maintenanceDate} onChange={e => setMaintenanceDate(e.target.value)} /></FormField>
                <div className="flex gap-2">
                  <button type="submit" disabled={saving} className="bg-yellow-600 text-white px-4 py-2 rounded font-bold">{saving ? 'Updating...' : 'Mark Maintenance'}</button>
                  <button type="button" onClick={() => setActiveModal(null)} className="px-4 py-2 rounded border">Cancel</button>
                </div>
              </form>
            ) : activeModal === 'expired' ? (
              <form onSubmit={async (e) => {
                e.preventDefault();
                setSaving(true); setError(null);
                try {
                  if (!expiredAssetId) { setError('Select an asset'); setSaving(false); return; }
                  const payload = {
                    status: 'Expired',
                    details: {
                      ...(assets.find(a => (a.id === expiredAssetId))?.details || {}),
                      expiredReason: expiredReason || '',
                      expiredDate: expiredDate || new Date().toISOString().split('T')[0],
                    },
                  };
                  const res = await fetch(`/api/assets/${encodeURIComponent(expiredAssetId)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                  const json = await res.json();
                  if (json.success) {
                    await new Promise(resolve => setTimeout(resolve, 200));
                    await Promise.all([fetchAssets(), fetchStats()]);
                    setActiveModal(null);
                    setExpiredAssetId(''); setExpiredReason(''); setExpiredDate('');
                  } else {
                    setError(json.error || 'Update failed');
                  }
                } catch (err) {
                  setError('Network error during update');
                } finally { setSaving(false); }
              }} className="space-y-4">
                <FormField label="Select Asset">
                  <select className="w-full p-3 bg-slate-50 rounded-xl outline-none font-bold" value={expiredAssetId} onChange={e => setExpiredAssetId(e.target.value)}>
                    <option value="">— Select Asset —</option>
                    {assets.map(a => <option key={a._id || a.id} value={a.id}>{a.id} — {a.name}</option>)}
                  </select>
                </FormField>
                <FormField label="Reason (Lost/Expired/Damaged)"><textarea className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={expiredReason} onChange={e => setExpiredReason(e.target.value)} placeholder="What happened to this asset?" rows="3" /></FormField>
                <FormField label="Date"><input type="date" className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={expiredDate} onChange={e => setExpiredDate(e.target.value)} /></FormField>
                <div className="flex gap-2">
                  <button type="submit" disabled={saving} className="bg-red-600 text-white px-4 py-2 rounded font-bold">{saving ? 'Updating...' : 'Mark Expired'}</button>
                  <button type="button" onClick={() => setActiveModal(null)} className="px-4 py-2 rounded border">Cancel</button>
                </div>
              </form>
            ) : activeModal === 'assign' ? (
              <form onSubmit={async (e) => {
                e.preventDefault();
                setSaving(true); setError(null);
                try {
                  if (!assignAssetId) { setError('Select an asset'); setSaving(false); return; }
                  if (!assignTo) { setError('Assigned To is required'); setSaving(false); return; }
                  const payload = {
                    status: 'Assigned',
                    assignedTo: assignTo,
                    details: {
                      ...(assets.find(a => (a.id === assignAssetId))?.details || {}),
                      assignedBy: assignBy || '',
                      assignedAt: new Date().toISOString(),
                    },
                  };
                  const res = await fetch(`/api/assets/${encodeURIComponent(assignAssetId)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                  const json = await res.json();
                  if (json.success) {
                    // Small delay to ensure DB is fully updated before fetching stats
                    await new Promise(resolve => setTimeout(resolve, 200));
                    await Promise.all([fetchAssets(), fetchStats()]);
                    setActiveModal(null);
                    setAssignAssetId(''); setAssignTo(''); setAssignBy('');
                  } else {
                    setError(json.error || 'Assign failed');
                  }
                } catch (err) {
                  setError('Network error during assign');
                } finally { setSaving(false); }
              }} className="space-y-4">
                <FormField label="Select Asset">
                  <select className="w-full p-3 bg-slate-50 rounded-xl outline-none font-bold" value={assignAssetId} onChange={e => setAssignAssetId(e.target.value)}>
                    <option value="">— Select Asset —</option>
                    {assets.map(a => <option key={a._id || a.id} value={a.id}>{a.id} — {a.name}</option>)}
                  </select>
                </FormField>
                <FormField label="Assign To"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={assignTo} onChange={e => setAssignTo(e.target.value)} placeholder="Employee name" /></FormField>
                <FormField label="Assigned By"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={assignBy} onChange={e => setAssignBy(e.target.value)} placeholder="Manager name" /></FormField>
                <div className="flex gap-2">
                  <button type="submit" disabled={saving} className="bg-indigo-600 text-white px-4 py-2 rounded font-bold">{saving ? 'Assigning...' : 'Assign'}</button>
                  <button type="button" onClick={() => setActiveModal(null)} className="px-4 py-2 rounded border">Cancel</button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleAdd} className="space-y-4">
                {activeModal === 'sim' ? (
                  <>
                    <FormField label="Company Name">
                      <input
                        type="text"
                        required
                        className="w-full p-3 bg-slate-50 rounded-xl outline-none font-bold"
                        value={formData.company || ''}
                        onChange={e => setFormData({ ...formData, company: e.target.value })}
                        placeholder="e.g. Acolyte Tech Private Limited"
                      />
                    </FormField>
                    <FormField label="SIM Number"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.simNumber || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), simNumber: e.target.value } }))} placeholder="9876543210" /></FormField>
                    <FormField label="Provider"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.provider || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), provider: e.target.value } }))} placeholder="Airtel" /></FormField>
                    <FormField label="Assigned Asset"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.assignedAsset || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), assignedAsset: e.target.value } }))} placeholder="AST-1001 (optional)" /></FormField>
                    <FormField label="Assign To (optional)"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.assignedTo || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), assignedTo: e.target.value } }))} placeholder="Employee name" /></FormField>
                  </>
                ) : (
                  <>
                    <FormField label="Category">
                      <select className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                        <option value="">— Select —</option>
                        <option value="Mobile Phone">Mobile Phone</option>
                        <option value="Laptop">Laptop</option>
                        <option value="Printer">Printer</option>
                        <option value="Furniture">Furniture</option>
                        <option value="Vehicle">Vehicle</option>
                        <option value="Other">Other</option>
                      </select>
                    </FormField>
                    {formData.category && (
                      <>
                        <FormField label="Company Name">
                          <input
                            type="text"
                            required
                            className="w-full p-3 bg-slate-50 rounded-xl outline-none font-bold"
                            value={formData.company || ''}
                            onChange={e => setFormData({ ...formData, company: e.target.value })}
                            placeholder="e.g. Acolyte Tech Private Limited"
                          />
                        </FormField>
                        <div className="grid grid-cols-2 gap-2">
                          <FormField label="Asset Received Date">
                            <input type="date" className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.receivedDate || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), receivedDate: e.target.value } }))} />
                          </FormField>
                          <FormField label="Asset Submitted Date">
                            <input type="date" className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.submittedDate || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), submittedDate: e.target.value } }))} />
                          </FormField>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <FormField label="Submitted By"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.submittedBy || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), submittedBy: e.target.value } }))} placeholder="Person who submitted" /></FormField>
                          <FormField label="Submitted To"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.submittedTo || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), submittedTo: e.target.value } }))} placeholder="Person/Department submitted to" /></FormField>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <FormField label="Assigned To"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.assignedTo || ''} onChange={e => setFormData({ ...formData, assignedTo: e.target.value })} placeholder="Employee name" /></FormField>
                          <FormField label="Assigned By"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.assignedBy || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), assignedBy: e.target.value } }))} placeholder="Manager name" /></FormField>
                        </div>

                        {/* Category specific fields */}
                        {formData.category === 'Mobile Phone' && (
                          <>
                            <div className="grid grid-cols-2 gap-2">
                              <FormField label="Brand"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.brand || ''} onChange={e => setFormData({ ...formData, brand: e.target.value })} placeholder="Brand" /></FormField>
                              <FormField label="Model"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.model || ''} onChange={e => setFormData({ ...formData, model: e.target.value })} placeholder="Model" /></FormField>
                            </div>
                            <SectionDivider label="Accounts" />
                            <div className="space-y-2">
                              <FormField label={`Gmail Accounts (${gmailList.filter(Boolean).length})`}>
                                {gmailList.map((g, i) => (
                                  <div key={i} className="flex gap-2 items-center mb-2">
                                    <input type="email" placeholder={`Gmail ${i + 1}`} value={g} className="flex-1 p-3 bg-slate-50 rounded-xl outline-none text-sm" onChange={e => { const l = [...gmailList]; l[i] = e.target.value; setGmailList(l); }} />
                                    {gmailList.length > 1 && <button type="button" onClick={() => setGmailList(gmailList.filter((_, j) => j !== i))} className="p-2 text-slate-300 hover:text-red-500"><X size={16} /></button>}
                                  </div>
                                ))}
                                <button type="button" onClick={() => setGmailList([...gmailList, ''])} className="text-[11px] font-black text-indigo-500 uppercase tracking-widest px-2 py-1">+ Add Gmail</button>
                              </FormField>

                              <FormField label={`WhatsApp Numbers (${waList.filter(Boolean).length})`}>
                                {waList.map((w, i) => (
                                  <div key={i} className="flex gap-2 items-center mb-2">
                                    <input type="tel" placeholder={`WhatsApp ${i + 1}`} value={w} className="flex-1 p-3 bg-slate-50 rounded-xl outline-none text-sm" onChange={e => { const l = [...waList]; l[i] = e.target.value; setWaList(l); }} />
                                    {waList.length > 1 && <button type="button" onClick={() => setWaList(waList.filter((_, j) => j !== i))} className="p-2 text-slate-300 hover:text-red-500"><X size={16} /></button>}
                                  </div>
                                ))}
                                <button type="button" onClick={() => setWaList([...waList, ''])} className="text-[11px] font-black text-indigo-500 uppercase tracking-widest px-2 py-1">+ Add WhatsApp</button>
                              </FormField>

                              <FormField label={`Phone Numbers (${phoneList.filter(Boolean).length})`}>
                                {phoneList.map((p, i) => (
                                  <div key={i} className="flex gap-2 items-center mb-2">
                                    <input type="tel" placeholder={`Phone ${i + 1}`} value={p} className="flex-1 p-3 bg-slate-50 rounded-xl outline-none text-sm" onChange={e => { const l = [...phoneList]; l[i] = e.target.value; setPhoneList(l); }} />
                                    {phoneList.length > 1 && <button type="button" onClick={() => setPhoneList(phoneList.filter((_, j) => j !== i))} className="p-2 text-slate-300 hover:text-red-500"><X size={16} /></button>}
                                  </div>
                                ))}
                                <button type="button" onClick={() => setPhoneList([...phoneList, ''])} className="text-[11px] font-black text-indigo-500 uppercase tracking-widest px-2 py-1">+ Add Phone</button>
                              </FormField>

                              {phoneList.some(p => p.trim() !== '') && (
                                <FormField label="SIM Provider">
                                  <input
                                    className="w-full p-3 bg-slate-50 rounded-xl outline-none text-sm"
                                    value={formData.details?.provider || ''}
                                    onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), provider: e.target.value } }))}
                                    placeholder="Provider (e.g. Airtel, Jio)"
                                  />
                                </FormField>
                              )}

                            </div>
                          </>
                        )}

                        {formData.category === 'Laptop' && (
                          <>
                            <div className="grid grid-cols-2 gap-2">
                              <FormField label="Brand"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.brand || ''} onChange={e => setFormData({ ...formData, brand: e.target.value })} placeholder="Brand" /></FormField>
                              <FormField label="Model"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.model || ''} onChange={e => setFormData({ ...formData, model: e.target.value })} placeholder="Model" /></FormField>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <FormField label="Serial"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.serial || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), serial: e.target.value } }))} placeholder="Serial number" /></FormField>
                              <FormField label="Processor"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.processor || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), processor: e.target.value } }))} placeholder="Processor" /></FormField>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <FormField label="RAM"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.ram || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), ram: e.target.value } }))} placeholder="RAM" /></FormField>
                              <FormField label="Storage"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.storage || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), storage: e.target.value } }))} placeholder="Storage" /></FormField>
                            </div>
                          </>
                        )}

                        {formData.category === 'Vehicle' && (
                          <>
                            <div className="grid grid-cols-2 gap-2">
                              <FormField label="Vehicle Number"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.vehicleNumber || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), vehicleNumber: e.target.value } }))} placeholder="RJ14AB1234" /></FormField>
                              <FormField label="Fuel Card"><select className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.fuelCard || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), fuelCard: e.target.value } }))}><option value="">— Select —</option><option>Assigned</option><option>Not Assigned</option></select></FormField>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <FormField label="Insurance Expiry"><input type="date" className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.insuranceExpiry || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), insuranceExpiry: e.target.value } }))} /></FormField>
                              <FormField label="RC Expiry"><input type="date" className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.rcExpiry || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), rcExpiry: e.target.value } }))} /></FormField>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <FormField label="PUC Expiry"><input type="date" className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.pucExpiry || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), pucExpiry: e.target.value } }))} /></FormField>
                              <FormField label="Assigned To"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.assignedTo || ''} onChange={e => setFormData({ ...formData, assignedTo: e.target.value })} placeholder="Driver / Custodian" /></FormField>
                            </div>
                            <FormField label="Assigned By"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.assignedBy || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), assignedBy: e.target.value } }))} placeholder="Manager name" /></FormField>
                          </>
                        )}

                        {formData.category === 'Furniture' && (
                          <>
                            <div className="grid grid-cols-2 gap-2">
                              <FormField label="Item Type"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.itemType || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), itemType: e.target.value } }))} placeholder="Chair / Desk" /></FormField>
                              <FormField label="Location"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.location || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), location: e.target.value } }))} placeholder="Floor & Cabin" /></FormField>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <FormField label="Purchase Cost"><input type="number" className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.purchaseCost || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), purchaseCost: e.target.value } }))} placeholder="₹" /></FormField>
                              <FormField label="Condition"><select className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.details?.condition || ''} onChange={e => setFormData(f => ({ ...f, details: { ...(f.details || {}), condition: e.target.value } }))}><option value="">— Select —</option><option>New</option><option>Good</option><option>Fair</option><option>Poor</option></select></FormField>
                            </div>
                          </>
                        )}

                        {formData.category === 'Other' && (
                          <FormField label="Specify Category"><input className="w-full p-3 bg-slate-50 rounded-xl outline-none" value={formData.customCategory || ''} onChange={e => setFormData({ ...formData, customCategory: e.target.value })} placeholder="Enter category name" /></FormField>
                        )}
                      </>
                    )}
                  </>
                )}
                <div className="flex gap-2">
                  <button type="submit" disabled={saving} className="bg-indigo-600 text-white px-4 py-2 rounded font-bold">{saving ? 'Saving...' : 'Save'}</button>
                  <button type="button" onClick={() => setActiveModal(null)} className="px-4 py-2 rounded border">Cancel</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* DETAIL DRAWER */}
      {selectedAsset && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[200] flex items-center justify-center p-4" onClick={() => setSelectedAsset(null)}>
          <div className="bg-white w-[600px] max-h-[90vh] shadow-2xl overflow-y-auto rounded-2xl" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 bg-white z-10 px-10 pt-8 pb-6 border-b border-slate-100 rounded-t-2xl">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{selectedAsset.category}</p>
                  <h2 className="text-3xl font-black text-slate-800 tracking-tighter">{selectedAsset.name}</h2>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg font-black text-[10px] uppercase tracking-widest">{selectedAsset.id}</span>
                    <span className={`px-3 py-1 rounded-lg font-black text-[10px] uppercase ${selectedAsset.status === 'Assigned' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>{selectedAsset.status}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {(user?.role === 'admin' || user?.role === 'owner') && (
                    <>
                      <button onClick={() => { setAssignAssetId(selectedAsset.id); setActiveModal('assign'); }} className="px-3 py-2 bg-emerald-50 text-emerald-600 rounded-lg font-bold text-xs">Assign</button>
                      <button onClick={() => {
                        const knownCategories = ['Mobile Phone', 'Laptop', 'Printer', 'Furniture', 'Vehicle', 'Other'];
                        const normalizedCategory = knownCategories.includes(selectedAsset.category) ? selectedAsset.category : 'Other';
                        setFormData({
                          ...selectedAsset,
                          category: normalizedCategory,
                          customCategory: normalizedCategory === 'Other' ? selectedAsset.category : selectedAsset.customCategory || '',
                          assignedTo: selectedAsset.assignedTo || selectedAsset.details?.assignedTo || '',
                          details: selectedAsset.details || {},
                        });
                        setGmailList(selectedAsset.details?.gmails?.length ? selectedAsset.details.gmails : ['']);
                        setWaList(selectedAsset.details?.whatsapp?.length ? selectedAsset.details.whatsapp : ['']);
                        setPhoneList(selectedAsset.details?.phoneNumbers?.length ? selectedAsset.details.phoneNumbers : ['']);
                        setActiveModal('asset');
                      }} className="px-3 py-2 bg-indigo-50 text-indigo-600 rounded-lg font-bold text-xs">Edit</button>
                      <button onClick={() => deleteAsset(selectedAsset.id)} className="px-3 py-2 bg-red-50 text-red-600 rounded-lg font-bold text-xs">Delete</button>
                    </>
                  )}
                  <button onClick={() => setSelectedAsset(null)} className="p-3 bg-slate-50 rounded-2xl hover:bg-red-50 hover:text-red-500 transition"><X size={20} /></button>
                </div>
              </div>
            </div>
            <div className="px-10 py-8 space-y-6">
              <DrawerSection title="Basic Info">
                <DetailRow label="Brand" val={selectedAsset.brand} />
                <DetailRow label="Model" val={selectedAsset.model} />
                <DetailRow label="Location" val={selectedAsset.location} />
                <DetailRow label="Assigned To" val={selectedAsset.assignedTo} color="text-indigo-600" />
                <DetailRow label="Received Date" val={selectedAsset.details?.receivedDate || '-'} />
                <DetailRow label="Submitted Date" val={selectedAsset.details?.submittedDate || '-'} />
                <DetailRow label="Submitted By" val={selectedAsset.details?.submittedBy || '-'} />
                <DetailRow label="Submitted To" val={selectedAsset.details?.submittedTo || '-'} />
              </DrawerSection>
              {selectedAsset.details && Object.keys(selectedAsset.details).length > 0 && (
                <DrawerSection title="Details">
                  {/* Mobile Phone fields */}
                  {selectedAsset.category === 'Mobile Phone' && <>
                    {selectedAsset.details.phoneNumbers?.length > 0 ? (
                      selectedAsset.details.phoneNumbers.length === 1 ? (
                        <DetailRow label="SIM Number" val={selectedAsset.details.phoneNumbers[0]} />
                      ) : (
                        selectedAsset.details.phoneNumbers.map((p, i) => (
                          <DetailRow key={i} label={`SIM Number ${i + 1}`} val={p} />
                        ))
                      )
                    ) : (
                      <DetailRow label="SIM Number" val={selectedAsset.details.simNumber || selectedAsset.details.sim1Number} />
                    )}
                    <DetailRow label="SIM Provider" val={selectedAsset.details.provider || selectedAsset.details.sim1?.provider} />
                    <DetailRow label="Assigned Asset" val={selectedAsset.details.assignedAsset} />
                    <DetailRow label="Assigned By" val={selectedAsset.details.assignedBy} />
                  </>}
                  {/* Laptop fields */}
                  {selectedAsset.category === 'Laptop' && <>
                    <DetailRow label="Processor" val={selectedAsset.details.processor} />
                    <DetailRow label="RAM" val={selectedAsset.details.ram} />
                    <DetailRow label="Storage" val={selectedAsset.details.storage} />
                    <DetailRow label="Serial" val={selectedAsset.details.serial} />
                    {/* <DetailRow label="Department" val={selectedAsset.details.department} />
                    <DetailRow label="Software" val={selectedAsset.details.software?.join(', ')} />
                    <DetailRow label="Licenses" val={selectedAsset.details.licenses?.map(l => `${l.name} (Expiry: ${l.expiry})`).join('; ')} /> */}
                  </>}
                  {/* Printer fields */}
                  {selectedAsset.category === 'Printer' && <>
                    <DetailRow label="IP Address" val={selectedAsset.details.ipAddress} />
                    <DetailRow label="Toner Black" val={selectedAsset.details.tonerBlack} />
                    <DetailRow label="AMC Expiry" val={selectedAsset.details.amcExpiry} />
                    <DetailRow label="Vendor" val={selectedAsset.details.vendor} />
                  </>}
                  {/* Furniture fields */}
                  {selectedAsset.category === 'Furniture' && <>
                    <DetailRow label="Item Type" val={selectedAsset.details.itemType} />
                    <DetailRow label="Floor" val={selectedAsset.details?.floor || selectedAsset.details?.location} />
                    <DetailRow label="Cabin" val={selectedAsset.details?.cabin || selectedAsset.details?.location} />
                    <DetailRow label="Purchase Cost" val={selectedAsset.details.purchaseCost} />
                    <DetailRow label="Condition" val={selectedAsset.details.condition} />
                  </>}
                  {/* Vehicle fields */}
                  {selectedAsset.category === 'Vehicle' && <>
                    <DetailRow label="Vehicle Number" val={selectedAsset.details.vehicleNumber} />
                    <DetailRow label="Insurance Expiry" val={selectedAsset.details.insuranceExpiry} />
                    <DetailRow label="RC Expiry" val={selectedAsset.details.rcExpiry} />
                    <DetailRow label="PUC Expiry" val={selectedAsset.details.pucExpiry} />
                    <DetailRow label="Fuel Card" val={selectedAsset.details.fuelCard} />
                  </>}
                  {/* SIM Card fields */}
                  {selectedAsset.category === 'SIM Card' && <>
                    <DetailRow label="SIM Number" val={selectedAsset.details.simNumber || selectedAsset.details.sim1?.number} />
                    <DetailRow label="Provider" val={selectedAsset.details.provider || selectedAsset.details.sim1?.provider} />
                    {/* <DetailRow label="Distributor" val={selectedAsset.details.distributor} /> */}
                    {/* <DetailRow label="Plan" val={selectedAsset.details.plan} />
                    <DetailRow label="Monthly Amount" val={selectedAsset.details.monthlyAmount} /> */}
                    <DetailRow label="Assigned Asset" val={selectedAsset.details.assignedAsset} />
                    <DetailRow label="Assigned By" val={selectedAsset.details.assignedBy || selectedAsset.assignedBy} />
                    <DetailRow label="Expiry" val={selectedAsset.details.expiry} />
                  </>}
                  {/* Common fields for all types */}
                  {selectedAsset.details.gmails?.length > 0 && selectedAsset.details.gmails.map((g, i) => (
                    <DetailRow key={i} label={`Gmail ${i + 1}`} val={g} />
                  ))}
                  {selectedAsset.details.whatsapp?.length > 0 && selectedAsset.details.whatsapp.map((w, i) => (
                    <DetailRow key={i} label={`WhatsApp ${i + 1}`} val={w} />
                  ))}
                </DrawerSection>
              )}
              <button
                onClick={() => exportSelectedAsset(selectedAsset)}
                className="w-full p-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition text-sm"
              >
                Export File
              </button>
            </div>
          </div>
        </div>
      )}
      {/* --- STEP 5: PARTNER DETAIL MODAL YAHAN PASTE KAREIN --- */}
      {selectedPartner && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[250] flex items-center justify-center p-6" onClick={() => setSelectedPartner(null)}>
          <div className="bg-white p-8 rounded-[2.5rem] w-[420px] shadow-2xl relative animate-in zoom-in duration-200" onClick={e => e.stopPropagation()}>

            {/* Close Button */}
            <button onClick={() => setSelectedPartner(null)} className="absolute right-8 top-8 text-slate-300 hover:text-red-500 transition">
              <X size={28} />
            </button>

            <div className="flex items-center gap-5 mb-8">
              {/* Logo Section: Is hisse ko dhyan se dekhiye */}
              <div className="w-16 h-16 bg-white border border-slate-100 rounded-2xl flex items-center justify-center overflow-hidden p-2 shadow-sm">
                <img
                  src={selectedPartner.logo}
                  alt={selectedPartner.name}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">{selectedPartner.name}</h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{selectedPartner.sub}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Contact Person</p>
                <p className="font-bold text-slate-800 text-lg">{selectedPartner.contact}</p>
              </div>

              <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Phone / WhatsApp</p>
                <p className="font-black text-indigo-600 text-xl tracking-tighter">{selectedPartner.phone}</p>
              </div>

              <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Office Location</p>
                <p className="text-sm font-bold text-slate-600 leading-snug">{selectedPartner.address}</p>
              </div>
            </div>

            {/* <button className="w-full mt-8 bg-slate-900 text-white p-5 rounded-3xl font-black uppercase text-xs tracking-[0.2em] shadow-2xl active:scale-95 transition">
        Contact Partner
      </button> */}
          </div>
        </div>
      )}
      {/* --------------------------------------------------- */}
    </div>
  );
}

// SUB COMPONENTS
function NavItem({ icon, label, onClick, active }) {
  return (
    <div onClick={onClick} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition group ${active ? 'bg-white/10 text-white' : 'hover:bg-white/5'}`}>
      <span className={`${active ? 'text-indigo-400' : 'group-hover:text-indigo-400'} transition`}>{icon}</span>
      <span className="text-sm font-bold">{label}</span>
    </div>
  );
}
function StatCard({ label, count, icon, color, sub, href }) {
  const colors = { indigo: "bg-indigo-50", emerald: "bg-emerald-50", purple: "bg-purple-50", orange: "bg-orange-50", red: "bg-red-50" };
  const router = useRouter();
  const inner = (
    <>
      <div className={`p-3 rounded-xl w-fit mb-4 ${colors[color]}`}>{icon}</div>
      <h4 className="text-3xl font-black tracking-tighter">{count}</h4>
      <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider mt-1">{label}</p>
      {sub && <p className="text-[8px] font-bold text-slate-300 mt-1">{sub}</p>}
    </>
  );

  if (href) {
    return (
      <div onClick={() => router.push(href)} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg transition-all cursor-pointer">
        {inner}
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg transition-all">
      {inner}
    </div>
  );
}
// Bilkul niche jahan sub-components hain wahan dhundiye
function DistRow({ logo, name, sub, count, onClick }) {
  return (
    <div onClick={onClick} className="flex items-center justify-between hover:bg-slate-100 p-2 rounded-xl cursor-pointer transition-all group">
      <div className="flex items-center gap-3">
        {/* Box ke andar image */}
        <div className="w-10 h-10 bg-white border border-slate-100 rounded-lg flex items-center justify-center overflow-hidden p-1 shadow-sm">
          <img src={logo} alt={name} className="w-full h-full object-contain" />
        </div>
        <div>
          <p className="text-sm font-black text-slate-800">{name}</p>
          <p className="text-[10px] font-bold text-slate-400">{sub}</p>
        </div>
      </div>
      <p className="text-xs font-black text-slate-800">{count}</p>
    </div>
  );
}
function AlertRow({ label, count, color, onClick }) {
  return (
    <button onClick={onClick} className="w-full text-left flex justify-between items-center py-3 px-2 border-b border-slate-50 last:border-0 hover:bg-slate-50 rounded-xl transition">
      <span className="text-[10px] font-black text-slate-500 uppercase">{label}</span>
      <span className={`text-xs font-black ${color === 'red' ? 'text-red-500' : 'text-orange-500'}`}>{count}</span>
    </button>
  );
}
function ActionButton({ icon, label, onClick, color }) {
  const colors = { indigo: "bg-indigo-50 text-indigo-600", emerald: "bg-emerald-50 text-emerald-600", blue: "bg-blue-50 text-blue-600", orange: "bg-orange-50 text-orange-600", yellow: "bg-yellow-50 text-yellow-600", red: "bg-red-50 text-red-600" };
  return (
    <button onClick={onClick} className={`w-full flex items-center justify-center gap-3 p-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-[1.02] transition shadow-sm border border-slate-50 ${colors[color]}`}>
      {icon} {label}
    </button>
  );
}
function IconButton({ icon, badge }) {
  return (
    <div className="relative p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-indigo-600 hover:shadow-md cursor-pointer transition">
      {icon}
      {badge && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[8px] font-black flex items-center justify-center rounded-full border-2 border-white">{badge}</span>}
    </div>
  );
}
function DrawerSection({ title, children }) {
  return (
    <div className="bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden">
      <div className="px-6 py-3 border-b border-slate-100 bg-white">
        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{title}</p>
      </div>
      <div className="px-6 py-4 space-y-1">{children}</div>
    </div>
  );
}
function DetailRow({ label, val, color = "text-slate-800", mono = false }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
      <span className={`text-xs font-black ${color} ${mono ? 'font-mono' : ''}`}>{val || 'N/A'}</span>
    </div>
  );
}
function FormField({ label, children }) {
  return (
    <div className="space-y-1">
      <label className="text-[11px] font-black uppercase text-slate-400 ml-4 tracking-widest block">{label}</label>
      {children}
    </div>
  );
}
function SectionDivider({ label }) {
  return (
    <div className="flex items-center gap-3 pt-2">
      <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest whitespace-nowrap">{label}</span>
      <div className="flex-1 h-px bg-slate-200"></div>
    </div>
  );
}
