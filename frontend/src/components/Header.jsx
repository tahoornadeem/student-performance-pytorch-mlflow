import React from 'react';
import { Cpu, Database, Layers } from 'lucide-react';

const TAB_META = {
  dashboard: {
    title: 'Neural Network Overview',
    subtitle: 'PyTorch StudentMLP architecture, training convergence, and cohort score insights',
  },
  students: {
    title: 'Student Management Roster',
    subtitle: 'Add, edit, search, and score student profiles with live PyTorch inference',
  },
  predictor: {
    title: 'Interactive PyTorch Predictor',
    subtitle: 'Simulate any of the 19 academic & lifestyle factors in real time under torch.no_grad()',
  },
  experiments: {
    title: 'Optuna & MLflow Experiment Lab',
    subtitle: '12-trial TPE hyperparameter search, MLflow run ledger, and held-out test diagnostics',
  },
};

export default function Header({ activeTab, metrics }) {
  const meta = TAB_META[activeTab] || TAB_META.dashboard;
  const arch = metrics?.architecture;

  return (
    <header className="bg-white border-b border-slate-200/80 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">{meta.title}</h2>
        <p className="text-xs text-slate-500 mt-0.5">{meta.subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-torch-50 text-torch-700 border border-torch-100 font-medium">
          <Layers className="w-3.5 h-3.5 text-torch-500" />
          {arch ? `MLP ${arch.input_dim}→${arch.hidden_size}→1` : 'PyTorch MLP'}
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-mlflow-50 text-mlflow-700 border border-mlflow-100 font-medium">
          <Cpu className="w-3.5 h-3.5 text-mlflow-500" />
          {arch ? `${arch.total_parameters.toLocaleString()} params` : '1,345 params'}
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 font-medium">
          <Database className="w-3.5 h-3.5 text-slate-500" />
          {metrics?.dataset?.total_rows?.toLocaleString() || '6,607'} records
        </span>
      </div>
    </header>
  );
}
