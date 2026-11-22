import React, { useState, useEffect } from 'react';
import {
  Users, Target, Compass, Sparkles, Search, Filter, Download,
  CheckCircle, AlertTriangle, ArrowRight, RefreshCw, BarChart2
} from 'lucide-react';
import {
  ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis,
  ZAxis, Tooltip, CartesianGrid, LineChart, Line, BarChart, Bar, Cell
} from 'recharts';

const CLUSTER_COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#3B82F6', '#14B8A6'];

export default function CustomerSegmentation() {
  const [summary, setSummary] = useState(null);
  const [scatterPoints, setScatterPoints] = useState([]);
  const [customersData, setCustomersData] = useState({ total_records: 0, customers: [] });
  const [selectedCluster, setSelectedCluster] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [reclustering, setReclustering] = useState(false);
  const [kValue, setKValue] = useState(4);

  const fetchSegmentationData = async () => {
    setLoading(true);
    try {
      const [sumRes, scaRes] = await Promise.all([
        fetch('/api/segmentation/rfm-kmeans'),
        fetch('/api/segmentation/scatter?sample=400')
      ]);
      const sum = await sumRes.json();
      const sca = await scaRes.json();
      setSummary(sum);
      setScatterPoints(sca);
      setKValue(sum.n_clusters || 4);
      fetchCustomers();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async (search = searchQuery, seg = segmentFilter, clus = selectedCluster) => {
    try {
      let url = `/api/segmentation/customers?limit=25&offset=0&search=${encodeURIComponent(search)}`;
      if (seg) url += `&segment=${encodeURIComponent(seg)}`;
      if (clus !== null && clus !== undefined) url += `&cluster=${clus}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setCustomersData(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRecluster = async (newK) => {
    setReclustering(true);
    setKValue(newK);
    try {
      const res = await fetch('/api/segmentation/recluster', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ n_clusters: newK })
      });
      if (res.ok) {
        await fetchSegmentationData();
      }
    } catch (e) {
      alert("Reclustering error: " + e.message);
    } finally {
      setReclustering(false);
    }
  };

  useEffect(() => {
    fetchSegmentationData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCustomers(searchQuery, segmentFilter, selectedCluster);
  };

  if (loading && !summary) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Users className="w-10 h-10 text-emerald-400 animate-spin" />
        <p className="text-gray-400 font-medium">Computing RFM matrices and fitting K-Means clusters...</p>
      </div>
    );
  }

  const profiles = summary?.cluster_profiles || [];
  const elbowMetrics = summary?.elbow_silhouette_metrics || [];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-800">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            Customer Segmentation & RFM Engine
            <span className="px-2.5 py-0.5 text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" /> Unsupervised K-Means + PCA
            </span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Multivariate customer clustering based on Recency, Frequency, and Monetary (RFM) vectors with actionable retention playbooks.
          </p>
        </div>

        {/* K Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 font-medium">K Clusters:</span>
          <div className="bg-gray-900 border border-gray-800 p-1 rounded-xl flex items-center gap-1">
            {[3, 4, 5, 6].map((k) => (
              <button
                key={k}
                onClick={() => handleRecluster(k)}
                disabled={reclustering}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  kValue === k
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                K={k}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cluster Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {profiles.map((p, idx) => (
          <div
            key={idx}
            onClick={() => {
              const newC = selectedCluster === p.cluster_id ? null : p.cluster_id;
              setSelectedCluster(newC);
              fetchCustomers(searchQuery, segmentFilter, newC);
            }}
            className={`glass-card p-5 rounded-2xl cursor-pointer transition border relative overflow-hidden ${
              selectedCluster === p.cluster_id
                ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                : 'border-gray-800 hover:border-gray-700'
            }`}
          >
            <div
              className="absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-15"
              style={{ backgroundColor: CLUSTER_COLORS[idx % CLUSTER_COLORS.length] }}
            />
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Cluster {p.cluster_id}
              </span>
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: CLUSTER_COLORS[idx % CLUSTER_COLORS.length] }}
              />
            </div>
            <h3 className="font-extrabold text-white text-base leading-snug">{p.cluster_name}</h3>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-white font-mono">{p.customer_count}</span>
              <span className="text-xs text-gray-400">({p.pct_of_customers}% of base)</span>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-800 grid grid-cols-3 text-center text-[10px]">
              <div>
                <span className="text-gray-500 block">Recency</span>
                <span className="text-gray-300 font-semibold">{p.avg_recency_days}d</span>
              </div>
              <div>
                <span className="text-gray-500 block">Orders</span>
                <span className="text-gray-300 font-semibold">{p.avg_frequency_orders}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Spend</span>
                <span className="text-emerald-400 font-semibold">${p.avg_monetary_spend}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main 2D PCA Interactive Scatter Plot & Elbow/Silhouette Validation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* PCA Scatter Plot */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800 lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Compass className="w-5 h-5 text-indigo-400" />
                2D PCA Cluster Scatter Visualization
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Principal Component Analysis (PCA) projection of 3D log-scaled RFM feature vectors into 2 principal components.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              {profiles.map((p, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: CLUSTER_COLORS[idx % CLUSTER_COLORS.length] }}
                  />
                  <span className="text-gray-400 text-[11px] hidden sm:inline">C{p.cluster_id}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                <XAxis dataKey="x" name="Principal Component 1" stroke="#6B7280" fontSize={11} tickLine={false} />
                <YAxis dataKey="y" name="Principal Component 2" stroke="#6B7280" fontSize={11} tickLine={false} />
                <ZAxis range={[50, 50]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ payload }) => {
                    if (payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-gray-900 border border-gray-700 p-3 rounded-xl shadow-xl text-xs space-y-1">
                          <p className="font-bold text-white">{data.name} ({data.id})</p>
                          <p className="text-emerald-400 font-semibold">{data.cluster_name}</p>
                          <p className="text-gray-300">RFM Segment: <span className="text-indigo-300">{data.rfm_segment}</span></p>
                          <div className="pt-1 border-t border-gray-800 text-[11px] grid grid-cols-3 gap-2">
                            <span>Recency: {data.recency}d</span>
                            <span>Orders: {data.frequency}</span>
                            <span>Spend: ${data.monetary}</span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Scatter data={scatterPoints} animationDuration={600}>
                  {scatterPoints.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CLUSTER_COLORS[entry.cluster % CLUSTER_COLORS.length]}
                      opacity={0.8}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Elbow & Silhouette Validation Curve */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-emerald-400" />
              Elbow & Silhouette Curve
            </h2>
            <p className="text-xs text-gray-400 mb-4">
              Mathematical cluster validation confirming optimal inertia inflection at K={kValue}.
            </p>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={elbowMetrics} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                  <XAxis dataKey="k" stroke="#6B7280" fontSize={11} tickFormatter={(v) => `K=${v}`} />
                  <YAxis stroke="#6B7280" fontSize={10} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '0.5rem', fontSize: '11px' }}
                    formatter={(val, name) => [val, name === 'inertia' ? 'Inertia WCSS' : 'Silhouette Score']}
                  />
                  <Line type="monotone" dataKey="inertia" name="inertia" stroke="#6366F1" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="silhouette_score" name="silhouette" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-300 text-xs mt-3">
            <strong>Optimal K Rationale:</strong> K=4 maximizes inter-cluster distance while minimizing intra-cluster sum-of-squares (WCSS).
          </div>
        </div>
      </div>

      {/* Actionable Strategic Marketing Playbooks */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Target className="w-5 h-5 text-brand-400" />
          Data-Driven Retention & Growth Playbooks
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {profiles.map((p, idx) => (
            <div key={idx} className="glass-card p-5 rounded-2xl border border-gray-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  {p.cluster_name}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-800 text-gray-300">
                  {p.playbook?.urgency}
                </span>
              </div>
              <h4 className="font-extrabold text-white text-base">{p.playbook?.action}</h4>
              <p className="text-xs text-gray-300 leading-relaxed">{p.playbook?.strategy}</p>
              <div className="pt-2 border-t border-gray-800 flex items-center justify-between text-xs">
                <span className="text-gray-500">Channel Strategy:</span>
                <span className="text-gray-200 font-medium">{p.playbook?.campaign_channel}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Explorer Table */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              Customer Explorer & RFM Diagnostics
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Individual customer profiles, RFM scores, assigned cluster, and transaction totals ({customersData.total_records} matches).
            </p>
          </div>

          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-500" />
              <input
                type="text"
                placeholder="Search name, ID, email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-gray-900 border border-gray-800 rounded-lg text-xs text-white placeholder-gray-500 focus:outline-none focus:border-brand-500"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-xs font-semibold"
            >
              Filter
            </button>
          </form>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-gray-400 uppercase bg-gray-800/40 border-b border-gray-800 font-semibold">
              <tr>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Segment</th>
                <th className="py-3 px-3">Recency</th>
                <th className="py-3 px-3">Orders</th>
                <th className="py-3 px-3">Total Spend</th>
                <th className="py-3 px-3">RFM Score</th>
                <th className="py-3 px-3">Cluster</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 text-gray-200">
              {customersData.customers.map((c, idx) => (
                <tr key={idx} className="hover:bg-gray-800/30 transition">
                  <td className="py-2.5 px-3">
                    <span className="font-semibold text-white block">{c.customer_name}</span>
                    <span className="text-[11px] text-gray-400 font-mono">{c.customer_id} • {c.customer_email}</span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-800 text-gray-300">
                      {c.rfm_segment}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono">{c.recency} days ago</td>
                  <td className="py-2.5 px-3 font-mono">{c.frequency}</td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-emerald-400">${c.monetary?.toLocaleString()}</td>
                  <td className="py-2.5 px-3 font-mono">
                    <span className="px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 rounded text-[11px]">
                      {c.rfm_score}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="text-gray-300 font-medium">{c.cluster_name}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
