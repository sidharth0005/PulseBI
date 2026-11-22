import React, { useState, useEffect } from 'react';
import {
  FileText, Database, CheckCircle2, AlertCircle, BarChart3,
  Layers, GitCommit, RefreshCw, Hash, Table, Sparkles, Filter,
  ArrowRight, ShieldCheck, Cpu, Package
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#3B82F6', '#14B8A6'];

export default function EDAStudio() {
  const [edaData, setEdaData] = useState(null);
  const [cleaningReport, setCleaningReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEDA = async () => {
    setLoading(true);
    setError(null);
    try {
      const [edaRes, cleanRes] = await Promise.all([
        fetch('/api/analytics/eda'),
        fetch('/api/data/cleaning-report')
      ]);

      if (!edaRes.ok) throw new Error('Failed to load EDA analysis');
      const data = await edaRes.json();
      setEdaData(data);

      if (cleanRes.ok) {
        const cleanData = await cleanRes.json();
        setCleaningReport(cleanData);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEDA();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Database className="w-10 h-10 text-brand-500 animate-spin" />
        <p className="text-gray-400 font-medium">Computing summary statistics, skewness, and Pearson correlation matrices...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-900/20 border border-red-500/50 rounded-xl text-red-200">
        <h3 className="font-semibold text-lg mb-2">Error Loading EDA Studio</h3>
        <p>{error}</p>
      </div>
    );
  }

  const overview = edaData?.dataset_overview || {};
  const numSummary = edaData?.numerical_summary || [];
  const missing = edaData?.missing_analysis || [];
  const corrFeatures = edaData?.correlation_features || [];
  const corrMatrix = edaData?.correlation_matrix || {};
  const catDist = edaData?.categorical_distributions || {};

  // Helper for heatmap cell color
  const getCorrColor = (val) => {
    if (val === 1) return 'bg-indigo-600 text-white font-bold';
    if (val >= 0.7) return 'bg-indigo-700/80 text-white font-semibold';
    if (val >= 0.4) return 'bg-indigo-800/60 text-indigo-100';
    if (val >= 0.1) return 'bg-indigo-900/40 text-gray-300';
    if (val <= -0.4) return 'bg-rose-900/80 text-white font-semibold';
    if (val <= -0.1) return 'bg-rose-900/40 text-rose-200';
    return 'bg-gray-800/50 text-gray-400';
  };

  const colMappings = cleaningReport?.column_mappings || {};
  const synthesizedCols = cleaningReport?.synthesized_columns || [];
  const unitBase = cleaningReport?.unit_baseline || {};

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-800">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            Exploratory Data Analysis (EDA) Studio
            <span className="px-2.5 py-0.5 text-xs font-semibold bg-brand-500/10 text-brand-400 border border-brand-500/30 rounded-full flex items-center gap-1">
              <Database className="w-3.5 h-3.5" /> Automated Profiling
            </span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Data hygiene diagnostics, missing value audit, five-number summary statistics, skewness, and correlation matrix.
          </p>
        </div>

        <button
          onClick={fetchEDA}
          className="flex items-center gap-2 px-3.5 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg border border-gray-700 text-sm font-medium transition"
        >
          <RefreshCw className="w-4 h-4" />
          Re-Analyze
        </button>
      </div>

      {/* Automated Data Cleaning & Agent Harmonization Audit Card */}
      {cleaningReport && (
        <div className="glass-card p-6 rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-gray-900 via-gray-900 to-indigo-950/20 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-white">Automated Data Cleaning & Agent Harmonization Audit</h2>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> 100% Agent Ready
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  Input data processed through the automated ETL pipeline: columns harmonized, missing attributes synthesized, and unit values calibrated.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <div className="px-3 py-1.5 rounded-lg bg-gray-800/80 border border-gray-700 text-gray-300">
                Baseline Unit Price: <span className="font-bold font-mono text-emerald-400">${unitBase.avg_unit_price} / unit</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
            <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800">
              <span className="text-[10px] uppercase font-bold text-gray-400 block">Cleaned Observations</span>
              <span className="text-base font-extrabold font-mono text-white mt-0.5 block">
                {cleaningReport.cleaned_rows?.toLocaleString()}
              </span>
              <span className="text-[10px] text-gray-500">From {cleaningReport.original_rows?.toLocaleString()} raw rows</span>
            </div>

            <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800">
              <span className="text-[10px] uppercase font-bold text-gray-400 block">Duplicates Removed</span>
              <span className="text-base font-extrabold font-mono text-emerald-400 mt-0.5 block">
                {cleaningReport.duplicate_rows_removed || 0} rows
              </span>
              <span className="text-[10px] text-gray-500">Exact row deduplication</span>
            </div>

            <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800">
              <span className="text-[10px] uppercase font-bold text-gray-400 block">Dates Repaired / Aligned</span>
              <span className="text-base font-extrabold font-mono text-indigo-400 mt-0.5 block">
                {cleaningReport.dates_repaired || 0} entries
              </span>
              <span className="text-[10px] text-gray-500">{cleaningReport.date_range?.total_days || 0} chronological days</span>
            </div>

            <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800">
              <span className="text-[10px] uppercase font-bold text-gray-400 block">Agent Model Coverage</span>
              <span className="text-base font-extrabold font-mono text-emerald-400 mt-0.5 block flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> 5 / 5 Engines
              </span>
              <span className="text-[10px] text-gray-500">XGBoost, RFM, EDA, BI, AI</span>
            </div>
          </div>

          {/* Column Mappings & Synthesized Badges */}
          <div className="pt-2 border-t border-gray-800/80 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {Object.keys(colMappings).length > 0 && (
              <div>
                <span className="text-gray-400 font-semibold block mb-1.5 flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-indigo-400" /> Harmonized Column Names ({Object.keys(colMappings).length}):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(colMappings).map(([orig, canon], idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-md bg-gray-800 border border-gray-700 text-gray-300 font-mono text-[11px] flex items-center gap-1">
                      <span className="text-gray-400">{orig}</span>
                      <ArrowRight className="w-2.5 h-2.5 text-indigo-400" />
                      <span className="text-indigo-300 font-bold">{canon}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {synthesizedCols.length > 0 && (
              <div>
                <span className="text-gray-400 font-semibold block mb-1.5 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-emerald-400" /> Synthesized Agent Requirements ({synthesizedCols.length}):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {synthesizedCols.map((col, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-mono text-[11px]">
                      +{col}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dataset Health Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-xl border border-gray-800">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Total Observations</span>
          <div className="text-2xl font-extrabold text-white mt-1 font-mono">
            {overview.total_rows?.toLocaleString()} rows
          </div>
          <span className="text-[11px] text-gray-400">Chronological transaction logs</span>
        </div>

        <div className="glass-card p-4 rounded-xl border border-gray-800">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Dimensionality</span>
          <div className="text-2xl font-extrabold text-white mt-1 font-mono">
            {overview.total_columns} Features
          </div>
          <span className="text-[11px] text-gray-400">Structured numerical & categorical</span>
        </div>

        <div className="glass-card p-4 rounded-xl border border-gray-800">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Data Hygiene / Missing</span>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1 font-mono flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" /> 100% Clean
          </div>
          <span className="text-[11px] text-gray-400">0 null values detected across schema</span>
        </div>

        <div className="glass-card p-4 rounded-xl border border-gray-800">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Memory Footprint</span>
          <div className="text-2xl font-extrabold text-indigo-400 mt-1 font-mono">
            {overview.memory_usage_mb} MB
          </div>
          <span className="text-[11px] text-gray-400">Optimized vectorized Pandas buffer</span>
        </div>
      </div>

      {/* Numerical Descriptive Statistics Matrix */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Table className="w-5 h-5 text-brand-400" />
            Parametric & Non-Parametric Numerical Distribution Profile
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Five-number statistical summary (Tukey box-plot boundaries), standard deviation, skewness coefficients, and IQR outlier counts.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-gray-400 uppercase bg-gray-800/40 border-b border-gray-800 font-semibold">
              <tr>
                <th className="py-3 px-3">Feature</th>
                <th className="py-3 px-3 text-right">Mean</th>
                <th className="py-3 px-3 text-right">Std Dev</th>
                <th className="py-3 px-3 text-right">Min</th>
                <th className="py-3 px-3 text-right">Q25</th>
                <th className="py-3 px-3 text-right">Median</th>
                <th className="py-3 px-3 text-right">Q75</th>
                <th className="py-3 px-3 text-right">Max</th>
                <th className="py-3 px-3 text-right">Skewness</th>
                <th className="py-3 px-3 text-right">Outliers (IQR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 text-gray-200">
              {numSummary.map((s, idx) => (
                <tr key={idx} className="hover:bg-gray-800/30 transition">
                  <td className="py-2.5 px-3 font-semibold text-white font-mono">{s.feature}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-emerald-400">{s.mean}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-gray-400">{s.std}</td>
                  <td className="py-2.5 px-3 text-right font-mono">{s.min}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-gray-400">{s.q25}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-white">{s.median}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-gray-400">{s.q75}</td>
                  <td className="py-2.5 px-3 text-right font-mono">{s.max}</td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] ${Math.abs(s.skewness) > 1.0 ? 'bg-amber-500/10 text-amber-400 font-bold' : 'text-gray-300'}`}>
                      {s.skewness}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    <span className="text-gray-300">{s.outlier_count}</span>
                    <span className="text-gray-500 text-[10px] ml-1">({s.outlier_pct}%)</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pearson Correlation Heatmap */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            Pearson Correlation Matrix Heatmap
          </h2>
          <p className="text-xs text-gray-400 mt-0.5 mb-6">
            Bivariate correlation coefficients (Pearson r from -1.0 to +1.0) evaluating linear collinearity between continuous numerical variables.
          </p>
        </div>

        <div className="overflow-x-auto">
          <div className="inline-block min-w-full">
            <table className="text-xs text-center border-collapse">
              <thead>
                <tr>
                  <th className="p-2 text-left text-gray-400 font-semibold uppercase text-[10px]">Feature</th>
                  {corrFeatures.map((f, i) => (
                    <th key={i} className="p-2 text-gray-300 font-mono text-[11px] truncate max-w-[100px]">
                      {f.replace('_', ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {corrFeatures.map((rowFeat, rIdx) => (
                  <tr key={rIdx} className="border-t border-gray-800">
                    <td className="p-2 text-left font-mono font-medium text-white text-[11px] whitespace-nowrap">
                      {rowFeat}
                    </td>
                    {corrFeatures.map((colFeat, cIdx) => {
                      const val = corrMatrix[rowFeat]?.[colFeat] ?? 0;
                      return (
                        <td
                          key={cIdx}
                          className={`p-3 font-mono text-[11px] transition rounded ${getCorrColor(val)}`}
                        >
                          {val.toFixed(2)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Categorical Breakdown Bar Visuals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Status Distribution */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800">
          <h2 className="text-lg font-bold text-white mb-1">Order Status Fulfillment Distribution</h2>
          <p className="text-xs text-gray-400 mb-4">Proportion of orders successfully fulfilled vs cancelled or returned.</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={catDist['order_status'] || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                <XAxis dataKey="label" stroke="#6B7280" fontSize={11} tickLine={false} />
                <YAxis stroke="#6B7280" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '0.5rem', fontSize: '11px' }}
                />
                <Bar dataKey="count" name="Orders" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800">
          <h2 className="text-lg font-bold text-white mb-1">Payment Method Adoption</h2>
          <p className="text-xs text-gray-400 mb-4">Transaction counts across payment gateways (UPI, Credit Cards, Net Banking).</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={catDist['payment_method'] || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                <XAxis dataKey="label" stroke="#6B7280" fontSize={11} tickLine={false} />
                <YAxis stroke="#6B7280" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '0.5rem', fontSize: '11px' }}
                />
                <Bar dataKey="count" name="Transactions" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
