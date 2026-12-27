import React from 'react';
import { Flame, LayoutDashboard, Users, Sparkles, FlaskConical, CheckCircle2 } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Neural Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Student Roster', icon: Users },
  { id: 'predictor', label: 'PyTorch Predictor', icon: Sparkles },
  { id: 'experiments', label: 'Optuna & MLflow Lab', icon: FlaskConical },
];

export default function Sidebar({ activeTab, setActiveTab, backendStatus }) {
  return (
    <aside className="w-64 shrink-0 bg-slate-950 text-slate-100 flex flex-col border-r border-slate-800/80 min-h-screen">
      <div className="px-5 py-5 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-torch-500 to-amber-500 flex items-center justify-center shadow-lg shadow-torch-500/25">
            <Flame className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white">EduTorch MLflow</h1>
            <p className="text-[11px] text-slate-400 font-medium">Phase 3 · PyTorch + Optuna</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? 'bg-gradient-to-r from-torch-500/20 to-mlflow-500/15 text-white border border-torch-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-torch-500' : 'text-slate-400'}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 m-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400 font-medium">Inference Engine</span>
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
              backendStatus?.live
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${backendStatus?.live ? 'bg-emerald-400' : 'bg-sky-400'}`} />
            {backendStatus?.live ? 'Live FastAPI' : 'Standalone JS'}
          </span>
        </div>
        <div className="text-[11px] text-slate-400 space-y-1">
          <div className="flex items-center gap-1.5 text-slate-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-mlflow-500 shrink-0" />
            <span>MLflow Tracking Ready</span>
          </div>
          <p className="font-mono text-[10px] text-slate-500 truncate">
            run: {backendStatus?.mlflow_final_run_id?.slice(0, 12) || 'dfa43e2a313d'}
          </p>
        </div>
      </div>
    </aside>
  );
}
