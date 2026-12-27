import React from 'react';

const ACCENTS = {
  torch: 'bg-torch-50 text-torch-600 border-torch-100',
  mlflow: 'bg-mlflow-50 text-mlflow-600 border-mlflow-100',
  emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  amber: 'bg-amber-50 text-amber-600 border-amber-100',
};

export default function StatCard({ label, value, subtext, icon: Icon, accent = 'torch' }) {
  return (
    <div className="card-surface p-5 flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        <p className="text-2xl font-extrabold text-slate-900 mt-1.5 tracking-tight">{value}</p>
        {subtext && <p className="text-xs text-slate-500 mt-1">{subtext}</p>}
      </div>
      {Icon && (
        <div className={`p-2.5 rounded-xl border ${ACCENTS[accent] || ACCENTS.torch}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
