import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, TrendingUp, Users, Database, Bot,
  Upload, RefreshCw, CheckCircle2, AlertCircle,
  Menu, X, Sparkles, FileSpreadsheet, ShieldAlert,
  ShieldCheck, ArrowRight, Package, Cpu, Filter, Check, Download
} from 'lucide-react';

import ExecutiveDashboard from './components/ExecutiveDashboard';
import ForecastingStudio from './components/ForecastingStudio';
import CustomerSegmentation from './components/CustomerSegmentation';
import EDAStudio from './components/EDAStudio';
import AIAssistant from './components/AIAssistant';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [backendHealth, setBackendHealth] = useState(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Check backend health
  const checkHealth = async () => {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        setBackendHealth(data);
      } else {
        setBackendHealth(null);
      }
    } catch {
      setBackendHealth(null);
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;

    setUploading(true);
    setUploadStatus(null);
    const formData = new FormData();
    formData.append('file', uploadFile);

    try {
      const res = await fetch('/api/data/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Upload failed');
      setUploadStatus({
        type: 'success',
        message: data.message,
        report: data.cleaning_report,
        rows: data.rows,
        columns: data.columns
      });
      setUploadFile(null);
      checkHealth();
    } catch (err) {
      setUploadStatus({ type: 'error', message: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleResetData = async () => {
    if (!window.confirm("Are you sure you want to reset back to the default 10,000 transaction enterprise dataset?")) return;
    try {
      const res = await fetch('/api/data/reset', { method: 'POST' });
      const data = await res.json();
      alert(data.message || 'Dataset reset successfully');
      window.location.reload();
    } catch (e) {
      alert("Reset error: " + e.message);
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'forecasting', label: 'Sales Forecasting (XGBoost)', icon: TrendingUp },
    { id: 'segmentation', label: 'Customer Segmentation', icon: Users },
    { id: 'eda', label: 'EDA Studio', icon: Database },
    { id: 'assistant', label: 'AI Business Assistant', icon: Bot },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col font-sans selection:bg-brand-500 selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#0B0F19]/90 backdrop-blur-md border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left: Brand Identity */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-brand-500/20">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-white">PulseBI</span>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-brand-500/20 text-brand-400 border border-brand-500/30 rounded-full font-mono">
                  v1.0
                </span>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-brand-600/15 text-brand-400 border border-brand-500/30 shadow-sm'
                        : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right: Health Badge & Upload Action */}
            <div className="flex items-center gap-3">
              {backendHealth ? (
                <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>System Online ({backendHealth.total_records?.toLocaleString()} Rows)</span>
                </div>
              ) : (
                <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  <span>Connecting...</span>
                </div>
              )}

              <a
                href="/api/reports/executive-summary"
                download="PulseBI_Executive_Strategic_Report.pdf"
                title="Download Executive Strategic Report (PDF)"
                className="hidden sm:flex items-center gap-2 px-3.5 py-2 bg-gray-800/80 hover:bg-gray-700 text-gray-200 border border-gray-700 hover:border-gray-600 rounded-xl text-xs font-semibold shadow-sm transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-brand-400" />
                <span>Export Report (PDF)</span>
              </a>

              <button
                onClick={() => {
                  setUploadStatus(null);
                  setUploadModalOpen(true);
                }}
                className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-brand-500/20 transition cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Upload & Clean Data</span>
              </button>

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-gray-400 hover:text-white rounded-lg focus:outline-none"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-800 bg-[#0B0F19] px-4 pt-2 pb-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium ${
                    isActive ? 'bg-brand-600 text-white' : 'text-gray-400 hover:bg-gray-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Studio Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && <ExecutiveDashboard />}
        {activeTab === 'forecasting' && <ForecastingStudio />}
        {activeTab === 'segmentation' && <CustomerSegmentation />}
        {activeTab === 'eda' && <EDAStudio />}
        {activeTab === 'assistant' && <AIAssistant />}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800/80 bg-[#070A12] py-6 mt-12 text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-400">PulseBI Enterprise Platform</span>
            <span>•</span>
            <span>Production ML & Business Intelligence Engine</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleResetData}
              className="hover:text-gray-300 transition underline underline-offset-4 cursor-pointer"
            >
              Reset to Enterprise Baseline Dataset
            </button>
          </div>
        </div>
      </footer>

      {/* Upload Dataset & Automated Cleaning Modal */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-card max-w-2xl w-full p-6 sm:p-7 rounded-2xl border border-gray-700 bg-gray-900 shadow-2xl animate-fadeIn space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-brand-500/10 border border-brand-500/20 rounded-xl text-brand-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Upload & Auto-Harmonize Dataset
                  </h3>
                  <span className="text-xs text-gray-400">
                    Automated data cleaning, schema harmonization & agent alignment pipeline
                  </span>
                </div>
              </div>
              <button
                onClick={() => setUploadModalOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!uploadStatus?.report ? (
              <>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Upload an external CSV or Excel file. The automated ETL cleaning agent will automatically strip currency symbols, fix messy dates, harmonize column synonyms, resolve missing attributes (unit prices, customer cohorts, profit margins), and recalibrate all predictive models.
                </p>

                <form onSubmit={handleUploadSubmit} className="space-y-4">
                  <div className="border-2 border-dashed border-gray-700 hover:border-brand-500 rounded-xl p-6 text-center transition cursor-pointer bg-gray-950/40">
                    <input
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      onChange={(e) => setUploadFile(e.target.files[0])}
                      className="w-full text-xs text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-600 file:text-white hover:file:bg-brand-500 cursor-pointer"
                    />
                    <span className="text-[11px] text-gray-500 block mt-2">
                      Supports any standard sales, transaction, or invoice table (.csv, .xlsx, .xls)
                    </span>
                  </div>

                  {/* Automated Cleaning Capabilities Overview */}
                  <div className="p-3.5 bg-gray-800/40 rounded-xl border border-gray-800 text-xs space-y-2">
                    <span className="font-semibold text-gray-300 block flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      What the Automated Cleaning Agent will perform:
                    </span>
                    <ul className="text-gray-400 space-y-1 text-[11px] pl-5 list-disc">
                      <li>Column name fuzzy matching (e.g., <code className="text-indigo-300 font-mono">Invoice Date</code> → <code className="text-indigo-300 font-mono">order_date</code>, <code className="text-indigo-300 font-mono">Total</code> → <code className="text-indigo-300 font-mono">sales_amount</code>)</li>
                      <li>Currency sanitization (stripping <code className="text-emerald-300 font-mono">$</code>, <code className="text-emerald-300 font-mono">€</code>, commas, percentages)</li>
                      <li>Multi-format date parsing & chronological ordering</li>
                      <li>Synthesis of missing attributes (dynamic unit valuations, customer cohorts, profit margins)</li>
                      <li>Automatic retraining of XGBoost Regressor and K-Means RFM clustering</li>
                    </ul>
                  </div>

                  {uploading && (
                    <div className="p-4 bg-indigo-950/30 border border-indigo-500/30 rounded-xl space-y-2 animate-pulse">
                      <div className="flex items-center justify-between text-xs font-semibold text-indigo-300">
                        <span className="flex items-center gap-2">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          Executing Data Cleaning & ML Pipelines...
                        </span>
                        <span>In Progress</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-400 pt-1">
                        <div>✓ Harmonizing column schemas</div>
                        <div>✓ Sanitizing currency strings</div>
                        <div>✓ Chronological time-series alignment</div>
                        <div>✓ Retraining XGBoost & RFM models</div>
                      </div>
                    </div>
                  )}

                  {uploadStatus && uploadStatus.type === 'error' && (
                    <div className="p-3 rounded-xl text-xs flex items-center gap-2 bg-rose-500/10 text-rose-400 border border-rose-500/20">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{uploadStatus.message}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setUploadModalOpen(false)}
                      className="px-4 py-2 rounded-lg text-xs font-semibold text-gray-400 hover:text-white transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!uploadFile || uploading}
                      className="px-5 py-2 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition flex items-center gap-2 shadow-md shadow-brand-500/20 cursor-pointer"
                    >
                      {uploading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      {uploading ? 'Cleaning & Processing...' : 'Clean & Harmonize Dataset'}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              /* Automated Cleaning Audit Report View */
              <div className="space-y-4 animate-fadeIn">
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold text-white">Data Cleaned & Harmonized Successfully</h4>
                      <p className="text-xs text-emerald-300 mt-0.5">
                        Dataset is 100% compliant with PulseBI AI agents and predictive models.
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono">
                    100% Agent Ready
                  </span>
                </div>

                {/* Audit Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-gray-800/60 rounded-xl border border-gray-700">
                    <span className="text-[10px] uppercase font-bold text-gray-400 block">Cleaned Observations</span>
                    <span className="text-base font-extrabold font-mono text-white mt-0.5 block">
                      {uploadStatus.report.cleaned_rows?.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-gray-500">From {uploadStatus.report.original_rows?.toLocaleString()} raw rows</span>
                  </div>

                  <div className="p-3 bg-gray-800/60 rounded-xl border border-gray-700">
                    <span className="text-[10px] uppercase font-bold text-gray-400 block">Duplicates Removed</span>
                    <span className="text-base font-extrabold font-mono text-emerald-400 mt-0.5 block">
                      {uploadStatus.report.duplicate_rows_removed || 0}
                    </span>
                    <span className="text-[10px] text-gray-500">Exact rows dropped</span>
                  </div>

                  <div className="p-3 bg-gray-800/60 rounded-xl border border-gray-700">
                    <span className="text-[10px] uppercase font-bold text-gray-400 block">Dates Repaired</span>
                    <span className="text-base font-extrabold font-mono text-indigo-400 mt-0.5 block">
                      {uploadStatus.report.dates_repaired || 0}
                    </span>
                    <span className="text-[10px] text-gray-500">{uploadStatus.report.date_range?.total_days || 0} total days</span>
                  </div>

                  <div className="p-3 bg-gray-800/60 rounded-xl border border-gray-700">
                    <span className="text-[10px] uppercase font-bold text-gray-400 block">Baseline Unit Price</span>
                    <span className="text-base font-extrabold font-mono text-emerald-400 mt-0.5 block">
                      ${uploadStatus.report.unit_baseline?.avg_unit_price}
                    </span>
                    <span className="text-[10px] text-gray-500">{uploadStatus.report.unit_baseline?.total_quantity?.toLocaleString()} total units</span>
                  </div>
                </div>

                {/* Column Mappings */}
                {Object.keys(uploadStatus.report.column_mappings || {}).length > 0 && (
                  <div className="p-3.5 bg-gray-800/40 rounded-xl border border-gray-800 text-xs">
                    <span className="font-semibold text-gray-300 block mb-2 flex items-center gap-1.5">
                      <Filter className="w-3.5 h-3.5 text-indigo-400" />
                      Harmonized Column Mappings:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(uploadStatus.report.column_mappings).map(([orig, canon], idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-md bg-gray-800 border border-gray-700 text-gray-300 font-mono text-[11px] flex items-center gap-1">
                          <span className="text-gray-400">{orig}</span>
                          <ArrowRight className="w-2.5 h-2.5 text-indigo-400" />
                          <span className="text-indigo-300 font-bold">{canon}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Synthesized Attributes */}
                {(uploadStatus.report.synthesized_columns || []).length > 0 && (
                  <div className="p-3.5 bg-gray-800/40 rounded-xl border border-gray-800 text-xs">
                    <span className="font-semibold text-gray-300 block mb-2 flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                      Synthesized Agent Requirements:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {uploadStatus.report.synthesized_columns.map((col, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-mono text-[11px]">
                          +{col}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-gray-800">
                  <button
                    type="button"
                    onClick={() => setUploadStatus(null)}
                    className="px-4 py-2 rounded-lg text-xs font-semibold text-gray-400 hover:text-white transition"
                  >
                    Upload Another
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUploadModalOpen(false);
                      window.location.reload();
                    }}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition flex items-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    Apply Harmonized Dataset & View Analytics
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
