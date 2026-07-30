import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAdminReports } from '../../hooks/useAdminReports';
import { ReportsTable } from '../../components/admin/ReportsTable';
import { Button } from '../../components/ui/Button';

const statuses = ['', 'Reported', 'Under Review', 'In Progress', 'Resolved'];
const categories = ['', 'Roads', 'Sanitation', 'Electricity', 'Water Supply', 'Public Safety', 'Parks', 'Disaster Management', 'Others'];
const priorities = ['', 'Low', 'Medium', 'High', 'Critical'];
export const Reports = () => {
  const navigate = useNavigate(); const [params] = useSearchParams();
  const [filters, setFilters] = useState(() => ({ status: params.get('status') || '', category: params.get('category') || '', department: '', priority: params.get('priority') || '', sort: 'newest' }));
  const { reports, loading, error, hasMore, page, fetchReports } = useAdminReports(filters);
  const update = (key, value) => setFilters((current) => ({ ...current, [key]: value }));
  return <div className="max-w-7xl mx-auto px-4 py-6"><h1 className="text-2xl font-bold text-slate-100">Report Management</h1><p className="text-sm text-slate-500 mt-1 mb-6">All resident reports, with server-side filters and pagination.</p>
    <div className="grid md:grid-cols-5 gap-3 mb-5">{[["status", statuses], ["category", categories], ["priority", priorities]].map(([key, options]) => <select key={key} value={filters[key]} onChange={(e) => update(key, e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-sm text-slate-300"><option value="">All {key}</option>{options.filter(Boolean).map((option) => <option key={option}>{option}</option>)}</select>)}<input value={filters.department} onChange={(e) => update('department', e.target.value)} placeholder="Department" className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-sm text-slate-300"/><select value={filters.sort} onChange={(e) => update('sort', e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-sm text-slate-300"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="highest_priority">Highest priority</option><option value="most_supported">Most supported</option></select></div>
    {error && <p className="text-rose-400 mb-4">{error}</p>}{loading ? <p className="text-slate-500 py-10">Loading reports…</p> : <ReportsTable reports={reports} onRowClick={(id) => navigate(`/admin/reports/${id}`)}/>}<div className="flex justify-between mt-5"><Button variant="outline" disabled={page === 0} onClick={() => fetchReports(page - 1)} icon={ChevronLeft}>Previous</Button><Button variant="outline" disabled={!hasMore} onClick={() => fetchReports(page + 1)} icon={ChevronRight}>Next</Button></div>
  </div>;
};
