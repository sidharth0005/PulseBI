import React, { useState, useEffect } from 'react';
import {
  TrendingUp, TrendingDown, DollarSign, Users, ShoppingCart, Percent,
  ArrowUpRight, ArrowDownRight, Layers, MapPin, Award, RefreshCw, Filter, Download
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  CartesianGrid, BarChart, Bar, PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#3B82F6'];

export default function ExecutiveDashboard() {
  const [overview, setOverview] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState('All');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ovRes, chRes] = await Promise.all([
        fetch('/api/dashboard/overview'),
        fetch('/api/dashboard/charts')
      ]);
      if (!ovRes.ok || !chRes.ok) throw new Error('Failed to fetch dashboard data');
      const ovData = await ovRes.json();
      const chData = await chRes.json();
      setOverview(ovData);
      setCharts(chData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <RefreshCw className="w-10 h-10 text-brand-500 animate-spin" />
        <p className="text-gray-400 font-medium">Aggregating enterprise business intelligence metrics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-900/20 border border-red-500/50 rounded-xl text-red-200">
        <h3 className="font-semibold text-lg mb-2">Error Loading Dashboard</h3>
        <p>{error}</p>
        <button
          onClick={fetchData}
          className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white font-medium text-sm transition"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  // Filter regional or monthly data if needed
  const filteredRegional = charts?.regional_distribution || [];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-800">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            Executive BI Dashboard
            <span className="px-2.5 py-0.5 text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-full">
              Live Pipeline Active
            </span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Real-time revenue monitoring, gross margin health, regional distribution, and product pareto analytics.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            className="flex items-center gap-2 px-3.5 py-2 bg-gray-800/80 hover:bg-gray-700 text-gray-200 rounded-lg border border-gray-700 text-sm font-medium transition shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <a
            href="/api/reports/executive-summary"
            download="PulseBI_Executive_Strategic_Report.pdf"
            title="Download Executive Strategic Report (PDF)"
            className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-sm font-semibold transition shadow-md shadow-brand-500/20 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Report (PDF)
          </a>
        </div>
      </div>

      {/* 4 Core High-Impact KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Revenue */}
        <div className="glass-card p-5 rounded-2xl relative overflow-hidden group hover:border-brand-500/50 transition">
          <div className="absolute top-0 right-0 w-28 h-28 bg-brand-500/10 rounded-full blur-2xl group-hover:bg-brand-500/20 transition" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Total Net Revenue</span>
            <div className="p-2.5 bg-brand-500/10 border border-brand-500/20 rounded-xl text-brand-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">
            ${overview?.total_revenue?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className={`inline-flex items-center font-bold ${overview?.mom_growth_pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {overview?.mom_growth_pct >= 0 ? <ArrowUpRight className="w-4 h-4 mr-0.5" /> : <ArrowDownRight className="w-4 h-4 mr-0.5" />}
              {Math.abs(overview?.mom_growth_pct)}% MoM
            </span>
            <span className="text-gray-500">vs prior period</span>
          </div>
        </div>

        {/* Gross Profit Margin */}
        <div className="glass-card p-5 rounded-2xl relative overflow-hidden group hover:border-emerald-500/50 transition">
          <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Gross Profit Margin</span>
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
              <Percent className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">
            {overview?.profit_margin_pct}%
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className="text-emerald-400 font-semibold">${overview?.total_profit?.toLocaleString()}</span>
            <span className="text-gray-500">total net margin</span>
          </div>
        </div>

        {/* Average Order Value (AOV) */}
        <div className="glass-card p-5 rounded-2xl relative overflow-hidden group hover:border-amber-500/50 transition">
          <div className="absolute top-0 right-0 w-28 h-28 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Average Order Value</span>
            <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
              <ShoppingCart className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">
            ${overview?.avg_order_value?.toLocaleString()}
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className="text-gray-300 font-medium">{overview?.total_orders?.toLocaleString()} orders</span>
            <span className="text-gray-500">processed</span>
          </div>
        </div>

        {/* Churn Risk Index */}
        <div className="glass-card p-5 rounded-2xl relative overflow-hidden group hover:border-rose-500/50 transition">
          <div className="absolute top-0 right-0 w-28 h-28 bg-rose-500/10 rounded-full blur-2xl group-hover:bg-rose-500/20 transition" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Dormant / Churn Risk</span>
            <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">
            {overview?.churn_risk_index_pct}%
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className="text-gray-300 font-medium">{overview?.total_customers?.toLocaleString()} active</span>
            <span className="text-gray-500">unique customers</span>
          </div>
        </div>
      </div>

      {/* Primary Analytics Section: Monthly Revenue & Profit Dynamics */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-brand-400" />
              Monthly Revenue vs. Net Profit Progression (2024 - 2026)
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Historical longitudinal trajectory showcasing top-line gross receipts and bottom-line profit.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-brand-500"></span>
              <span className="text-gray-300 font-medium">Revenue ($)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-emerald-400"></span>
              <span className="text-gray-300 font-medium">Net Profit ($)</span>
            </div>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={charts?.monthly_trend || []} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
              <XAxis dataKey="month" stroke="#6B7280" fontSize={11} tickLine={false} />
              <YAxis stroke="#6B7280" fontSize={11} tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '0.75rem', color: '#F3F4F6', fontSize: '12px' }}
                formatter={(val) => [`$${Number(val).toLocaleString()}`, '']}
              />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#6366F1" strokeWidth={2.5} fillOpacity={1} fill="url(#revenueGrad)" />
              <Area type="monotone" dataKey="profit" name="Net Profit" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#profitGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Secondary Grid: Category Performance & Regional Sales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Performance */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800">
          <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            Category Revenue & Profit Breakdown
          </h2>
          <p className="text-xs text-gray-400 mb-6">Comparative commercial yield across primary product verticals.</p>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.category_performance || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                <XAxis dataKey="category" stroke="#6B7280" fontSize={11} tickLine={false} />
                <YAxis stroke="#6B7280" fontSize={11} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '0.75rem', fontSize: '12px' }}
                  formatter={(val) => [`$${Number(val).toLocaleString()}`, '']}
                />
                <Bar dataKey="revenue" name="Revenue" fill="#6366F1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="profit" name="Net Profit" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Regional Distribution */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800">
          <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emerald-400" />
            Regional Territory Performance
          </h2>
          <p className="text-xs text-gray-400 mb-6">Geographic sales volume, profitability, and delivery clusters.</p>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredRegional} layout="vertical" margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" horizontal={false} />
                <XAxis type="number" stroke="#6B7280" fontSize={11} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <YAxis dataKey="region" type="category" stroke="#9CA3AF" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '0.75rem', fontSize: '12px' }}
                  formatter={(val) => [`$${Number(val).toLocaleString()}`, '']}
                />
                <Bar dataKey="revenue" name="Revenue" fill="#3B82F6" radius={[0, 6, 6, 0]} />
                <Bar dataKey="profit" name="Profit" fill="#10B981" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tertiary Row: Top Products Leaderboard & Pareto 80/20 Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Products Table */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                Top Performing Products Leaderboard
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">Leading inventory items ranked by generated gross sales.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-gray-400 uppercase bg-gray-800/40 border-b border-gray-800 font-semibold">
                <tr>
                  <th className="py-3 px-3">Product Name</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3 text-right">Units</th>
                  <th className="py-3 px-3 text-right">Revenue</th>
                  <th className="py-3 px-3 text-right">Profit</th>
                  <th className="py-3 px-3 text-right">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 text-gray-200">
                {charts?.top_products?.map((prod, idx) => {
                  const marginPct = ((prod.profit / (prod.revenue || 1)) * 100).toFixed(1);
                  return (
                    <tr key={idx} className="hover:bg-gray-800/30 transition">
                      <td className="py-3 px-3 font-medium text-white flex items-center gap-2">
                        <span className="w-5 h-5 flex items-center justify-center rounded-full bg-gray-800 text-gray-400 text-[10px]">
                          {idx + 1}
                        </span>
                        {prod.product_name}
                      </td>
                      <td className="py-3 px-3 text-gray-400">{prod.category}</td>
                      <td className="py-3 px-3 text-right font-mono">{prod.units.toLocaleString()}</td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-emerald-400">
                        ${prod.revenue.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-gray-300">${prod.profit.toLocaleString()}</td>
                      <td className="py-3 px-3 text-right font-mono">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${Number(marginPct) > 25 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                          {marginPct}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pareto 80/20 Distribution Chart */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-white mb-1">Pareto 80/20 Rule</h2>
            <p className="text-xs text-gray-400 mb-4">
              Cumulative revenue curve demonstrating that top 20% of inventory drives over 65% of sales.
            </p>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts?.pareto_analysis || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                  <XAxis dataKey="product" hide />
                  <YAxis domain={[0, 100]} stroke="#6B7280" fontSize={10} tickFormatter={(v) => `${v}%`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '0.5rem', fontSize: '11px' }}
                    formatter={(val) => [`${val}%`, 'Cumulative Sales']}
                  />
                  <Line type="monotone" dataKey="cumulative_pct" stroke="#F59E0B" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-300 text-xs mt-2">
            <strong>Strategic Takeaway:</strong> Prioritize supplier SLA contracts and stock depth for the top 5 flagship models to minimize stock-out risks.
          </div>
        </div>
      </div>
    </div>
  );
}
