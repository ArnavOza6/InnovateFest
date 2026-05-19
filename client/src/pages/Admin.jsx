import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, SortAsc, SortDesc, Trash2, ChevronLeft, ChevronRight,
  Download, BarChart2, Users, Clock, CheckCircle2, ArrowLeft,
  Loader2, AlertCircle, Shield, Eye, EyeOff, RefreshCw,
  TrendingUp, X
} from 'lucide-react';

// ─── Auth ──────────────────────────────────────────────────────────────────

function LoginGate({ onLogin }) {
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw }),
      });
      const data = await res.json();
      if (!res.ok) { setErr(data.error || 'Invalid password'); setLoading(false); return; }
      sessionStorage.setItem('admin_token', data.token);
      onLogin(data.token);
    } catch {
      setErr('Network error — check the server is running.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10 w-full max-w-sm animate-fade-up">
        <div className="w-14 h-14 rounded-2xl bg-brand-600/20 flex items-center justify-center mx-auto mb-6">
          <Shield size={28} className="text-brand-400" />
        </div>
        <h1 className="text-2xl font-black text-center mb-1">Admin Access</h1>
        <p className="text-slate-500 text-center text-sm mb-8">Enter the admin password to continue.</p>

        {err && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center gap-2 text-red-300 text-sm">
            <AlertCircle size={15} /> {err}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <input
              type={show ? 'text' : 'password'}
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="Admin password"
              autoFocus
              className="w-full px-4 py-3 pr-12 rounded-xl bg-surface-card border border-surface-border text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition"
            >
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <button
            type="submit"
            disabled={loading || !pw}
            className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 font-semibold transition-all flex items-center justify-center gap-2"
          >
            {loading ? <><Loader2 size={16} className="animate-spin" /> Verifying…</> : 'Enter Dashboard'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-600 mt-6">
          Default password for demo: <code className="text-brand-400 font-mono">innovatefest_admin_2026</code>
        </p>

        <div className="text-center mt-4">
          <Link to="/" className="text-slate-500 hover:text-white text-sm transition-colors">
            ← Back to site
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Status badge ───────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const styles = {
    pending:  'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
    approved: 'bg-green-500/15  text-green-400  border-green-500/30',
    rejected: 'bg-red-500/15   text-red-400   border-red-500/30',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${styles[status] || styles.pending}`}>
      {status}
    </span>
  );
}

// ─── Stat card ──────────────────────────────────────────────────────────────

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="glass rounded-2xl p-5 flex items-start gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-black text-white">{value}</p>
        <p className="text-xs text-slate-400 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-slate-600 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Main dashboard ─────────────────────────────────────────────────────────

const PAGE_SIZE = 10;

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem('admin_token') || '');

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [stats, setStats] = useState(null);

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  const searchRef = useRef();
  const debounceTimer = useRef();

  const logout = () => {
    sessionStorage.removeItem('admin_token');
    setToken('');
  };

  const fetchRegistrations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        search,
        sortBy,
        order,
        page,
        limit: PAGE_SIZE,
        status: statusFilter,
      });
      const res = await fetch(`/api/registrations?${params}`);
      if (res.status === 401) { logout(); return; }
      if (!res.ok) throw new Error('Failed to load registrations.');
      const data = await res.json();
      setRows(data.registrations);
      setTotal(data.total);
      setPages(data.pages);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }, [search, sortBy, order, page, statusFilter]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/stats');
      if (res.ok) setStats(await res.json());
    } catch {}
  }, []);

  useEffect(() => {
    if (!token) return;
    fetchRegistrations();
    fetchStats();
  }, [fetchRegistrations, fetchStats, token]);

  const handleSearchChange = (e) => {
    clearTimeout(debounceTimer.current);
    const val = e.target.value;
    debounceTimer.current = setTimeout(() => {
      setSearch(val);
      setPage(1);
    }, 350);
  };

  const toggleSort = (col) => {
    if (sortBy === col) setOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(col); setOrder('asc'); }
    setPage(1);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this registration? This cannot be undone.')) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/registrations/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchRegistrations();
        fetchStats();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to delete.');
      }
    } catch { alert('Network error.'); }
    setDeleting(null);
  };

  const handleStatusChange = async (id, status) => {
    setUpdatingStatus(id);
    try {
      const res = await fetch(`/api/registrations/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const updated = await res.json();
        setRows((prev) => prev.map((r) => (r.id === id ? updated : r)));
      }
    } catch {}
    setUpdatingStatus(null);
  };

  const exportCSV = () => {
    const headers = ['ID', 'Full Name', 'Email', 'College', 'Year', 'Skills', 'Motivation', 'Status', 'Registered At'];
    const csvRows = rows.map((r) => [
      r.id, `"${r.full_name}"`, r.email, `"${r.college}"`, r.year,
      `"${Array.isArray(r.skills) ? r.skills.join('; ') : r.skills}"`,
      `"${r.motivation.replace(/"/g, '""')}"`, r.status, r.created_at,
    ]);
    const csv = [headers, ...csvRows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `innovatefest_registrations_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!token) return <LoginGate onLogin={setToken} />;

  const SortIcon = ({ col }) =>
    sortBy === col
      ? order === 'asc' ? <SortAsc size={14} className="text-brand-400" /> : <SortDesc size={14} className="text-brand-400" />
      : <SortAsc size={14} className="text-slate-600" />;

  const approved = stats?.byStatus?.find((s) => s.status === 'approved')?.n ?? 0;
  const pending  = stats?.byStatus?.find((s) => s.status === 'pending')?.n  ?? 0;

  return (
    <div className="min-h-screen py-8 px-4">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 right-20 w-72 h-72 bg-brand-600/8 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="p-2 rounded-lg glass hover:bg-white/10 transition text-slate-400 hover:text-white">
              <ArrowLeft size={18} />
            </Link>
            <div>
              <h1 className="text-2xl font-black">Admin Dashboard</h1>
              <p className="text-slate-500 text-sm">InnovateFest 2026 Registrations</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { fetchRegistrations(); fetchStats(); }}
              className="p-2.5 rounded-lg glass hover:bg-white/10 transition text-slate-400 hover:text-white"
              title="Refresh"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={exportCSV}
              disabled={rows.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-card border border-surface-border hover:border-brand-500/40 text-sm font-medium transition disabled:opacity-40"
            >
              <Download size={15} />
              Export CSV
            </button>
            <button
              onClick={logout}
              className="px-4 py-2.5 rounded-lg glass text-slate-400 hover:text-white text-sm transition"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Users}       label="Total Registrations" value={stats?.total ?? '—'}   color="bg-brand-600"      />
          <StatCard icon={CheckCircle2} label="Approved"           value={approved}               color="bg-green-600"      />
          <StatCard icon={Clock}       label="Pending Review"      value={pending}                color="bg-yellow-600"     />
          <StatCard icon={TrendingUp}  label="Shown (page)"        value={rows.length}            color="bg-sky-600"        />
        </div>

        {/* Filters */}
        <div className="glass rounded-2xl p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search by name, college, or skill…"
                onChange={handleSearchChange}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-surface-DEFAULT border border-surface-border text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              />
              {search && (
                <button
                  onClick={() => { setSearch(''); if (searchRef.current) searchRef.current.value = ''; }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="px-3 py-2.5 rounded-xl bg-surface-DEFAULT border border-surface-border text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-3 text-red-300 text-sm">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {/* Table */}
        <div className="glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border text-xs text-slate-500 uppercase tracking-wider">
                  {[
                    { label: 'Name',       col: 'full_name'  },
                    { label: 'Email',      col: null          },
                    { label: 'College',    col: 'college'    },
                    { label: 'Year',       col: 'year'       },
                    { label: 'Skills',     col: null          },
                    { label: 'Status',     col: null          },
                    { label: 'Registered', col: 'created_at' },
                    { label: '',           col: null          },
                  ].map(({ label, col }) => (
                    <th
                      key={label || 'actions'}
                      className={`px-4 py-3 text-left font-semibold whitespace-nowrap ${col ? 'cursor-pointer hover:text-slate-300 select-none' : ''}`}
                      onClick={col ? () => toggleSort(col) : undefined}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {label}
                        {col && <SortIcon col={col} />}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center text-slate-500">
                      <Loader2 size={24} className="animate-spin mx-auto mb-2" />
                      Loading registrations…
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center text-slate-500">
                      {search ? 'No results match your search.' : 'No registrations yet.'}
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <tr
                      key={r.id}
                      className="border-t border-surface-border/50 hover:bg-white/2 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-white whitespace-nowrap">{r.full_name}</td>
                      <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{r.email}</td>
                      <td className="px-4 py-3 text-slate-300 max-w-[200px] truncate">{r.college}</td>
                      <td className="px-4 py-3 text-center text-slate-400">{r.year}</td>
                      <td className="px-4 py-3 max-w-[220px]">
                        <div className="flex flex-wrap gap-1">
                          {(Array.isArray(r.skills) ? r.skills : [r.skills]).slice(0, 3).map((s) => (
                            <span key={s} className="px-1.5 py-0.5 rounded text-xs bg-brand-600/20 text-brand-300 whitespace-nowrap">
                              {s}
                            </span>
                          ))}
                          {r.skills.length > 3 && (
                            <span className="px-1.5 py-0.5 rounded text-xs bg-surface-border text-slate-500">
                              +{r.skills.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={r.status}
                          disabled={updatingStatus === r.id}
                          onChange={(e) => handleStatusChange(r.id, e.target.value)}
                          className="bg-transparent border-none text-xs focus:outline-none cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap text-xs">
                        {new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleDelete(r.id)}
                          disabled={deleting === r.id}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition disabled:opacity-40"
                          title="Delete"
                        >
                          {deleting === r.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="border-t border-surface-border px-4 py-3 flex items-center justify-between text-sm text-slate-400">
              <span>{total} total · page {page} of {pages}</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-1.5 rounded-lg hover:bg-white/10 disabled:opacity-30 transition"
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: Math.min(5, pages) }, (_, i) => {
                  const pg = Math.max(1, Math.min(page - 2, pages - 4)) + i;
                  return (
                    <button
                      key={pg}
                      onClick={() => setPage(pg)}
                      className={`w-8 h-8 rounded-lg text-xs font-medium transition ${pg === page ? 'bg-brand-600 text-white' : 'hover:bg-white/10'}`}
                    >
                      {pg}
                    </button>
                  );
                })}
                <button
                  onClick={() => setPage((p) => Math.min(pages, p + 1))}
                  disabled={page >= pages}
                  className="p-1.5 rounded-lg hover:bg-white/10 disabled:opacity-30 transition"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Year breakdown */}
        {stats?.byYear?.length > 0 && (
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart2 size={16} className="text-brand-400" />
              <h3 className="font-semibold text-sm">Year Breakdown</h3>
            </div>
            <div className="space-y-2">
              {stats.byYear.map(({ year, n }) => {
                const pct = stats.total ? (n / stats.total) * 100 : 0;
                const label = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate'][year - 1] || `Year ${year}`;
                return (
                  <div key={year} className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 w-24 flex-shrink-0">{label}</span>
                    <div className="flex-1 bg-surface-border rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-brand-600 to-sky-500 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-500 w-8 text-right">{n}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
