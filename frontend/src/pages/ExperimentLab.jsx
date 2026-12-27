import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { Award, Terminal, CheckCircle2, FlaskConical } from 'lucide-react';

export default function ExperimentLab({ metrics }) {
  const trials = metrics?.optuna_trials || [];
  const bestTrial = metrics?.best_optuna?.best_trial_number ?? 5;
  const scatter = metrics?.actual_vs_predicted || [];
  const ckpt = metrics?.checkpoint_verification || {};

  return (
    <div className="space-y-6">
      <div className="card-surface p-5 bg-gradient-to-r from-slate-950 to-slate-900 text-white border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-mlflow-500">
              <FlaskConical className="w-4 h-4" />
              MLflow Experiment: {metrics?.experiment_name || 'student-performance-pytorch'}
            </div>
            <h3 className="text-lg font-bold">Launch Native MLflow UI Locally</h3>
            <p className="text-xs text-slate-400">
              All 12 Optuna child runs, the parent study run, and the final logged PyTorch model are saved in{' '}
              <code className="font-mono text-slate-200">backend/mlflow.db</code>.
            </p>
          </div>
          <div className="bg-slate-950/90 border border-slate-700 rounded-xl px-4 py-3 font-mono text-xs text-emerald-400 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-slate-400 shrink-0" />
            <span>mlflow ui --backend-store-uri sqlite:///mlflow.db</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">Optuna TPE Hyperparameter Search (12 Trials)</h3>
            <p className="text-xs text-slate-500">
              Validation MAE per trial (lower is better) · Best Trial #{bestTrial} highlighted in PyTorch coral
            </p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trials} margin={{ top: 5, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="trial" tickFormatter={(v) => `T${v}`} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }}
                  formatter={(v) => [`${Number(v).toFixed(4)} pts`, 'Val MAE']}
                  labelFormatter={(l) => `Optuna Trial #${l}`}
                />
                <Bar dataKey="val_mae" radius={[6, 6, 0, 0]}>
                  {trials.map((entry) => (
                    <Cell
                      key={`cell-${entry.trial}`}
                      fill={entry.trial === bestTrial ? '#ee4c2c' : '#0194e2'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">Held-Out Test Set: Actual vs. Predicted</h3>
            <p className="text-xs text-slate-500">
              Sample of {scatter.length} unseen test students · Test MAE {metrics?.test_metrics?.mae} · R²{' '}
              {metrics?.test_metrics?.r2}
            </p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 5, right: 12, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  dataKey="actual"
                  name="Actual"
                  domain={[55, 100]}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <YAxis
                  type="number"
                  dataKey="predicted"
                  name="Predicted"
                  domain={[55, 100]}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }}
                />
                <Scatter data={scatter} fill="#ee4c2c" fillOpacity={0.65} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">MLflow Experiment Run Ledger</h3>
            <p className="text-xs text-slate-500">
              Every Optuna trial logged via nested <code className="font-mono">mlflow.start_run(nested=True)</code>
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            state_dict Reload Verified: {ckpt.reload_verified ? 'PASSED' : 'PENDING'}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-3">Trial</th>
                <th className="py-2.5 pr-3">MLflow Run ID</th>
                <th className="py-2.5 pr-3">Hidden Size</th>
                <th className="py-2.5 pr-3">Layers</th>
                <th className="py-2.5 pr-3">Learning Rate</th>
                <th className="py-2.5 pr-3">Batch Size</th>
                <th className="py-2.5 pr-3">Val MAE</th>
                <th className="py-2.5 pr-3">Val RMSE</th>
                <th className="py-2.5">Val R²</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {trials.map((t) => {
                const isBest = t.trial === bestTrial;
                return (
                  <tr key={t.trial} className={isBest ? 'bg-torch-50/70 font-semibold' : 'hover:bg-slate-50'}>
                    <td className="py-2.5 pr-3">
                      <span className="inline-flex items-center gap-1">
                        #{t.trial}
                        {isBest && <Award className="w-3.5 h-3.5 text-torch-500" />}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-slate-600">{t.run_id}</td>
                    <td className="py-2.5 pr-3">{t.hidden_size}</td>
                    <td className="py-2.5 pr-3">{t.num_layers}</td>
                    <td className="py-2.5 pr-3 font-mono">{t.lr}</td>
                    <td className="py-2.5 pr-3">{t.batch_size}</td>
                    <td className="py-2.5 pr-3 text-slate-900">{t.val_mae.toFixed(4)}</td>
                    <td className="py-2.5 pr-3 text-slate-700">{t.val_rmse.toFixed(4)}</td>
                    <td className="py-2.5 text-slate-700">{t.val_r2.toFixed(4)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
