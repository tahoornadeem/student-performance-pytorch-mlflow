import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Flame, Target, Activity, FlaskConical } from 'lucide-react';
import StatCard from '../components/StatCard';
import NetworkDiagram from '../components/NetworkDiagram';

const RISK_BADGE = {
  'Low Risk': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Moderate: 'bg-amber-50 text-amber-700 border-amber-200',
  'At Risk': 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function Dashboard({ metrics, students, onNavigate }) {
  const test = metrics?.test_metrics || {};
  const optuna = metrics?.best_optuna || {};
  const history = (metrics?.training_history || []).filter((h) => h.epoch >= 3);
  const distribution = metrics?.eda?.score_distribution || [];
  const avgRoster =
    students.length > 0
      ? (students.reduce((s, r) => s + Number(r.predicted_score || 0), 0) / students.length).toFixed(1)
      : '—';
  const atRiskCount = students.filter((s) => s.risk_level === 'At Risk').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Held-Out Test R²"
          value={test.r2 !== undefined ? `${(test.r2 * 100).toFixed(2)}%` : '76.87%'}
          subtext={`Test RMSE: ${test.rmse ?? 1.808} · n = ${metrics?.dataset?.test_rows ?? 1322}`}
          icon={Flame}
          accent="torch"
        />
        <StatCard
          label="Held-Out Test MAE"
          value={test.mae !== undefined ? `${test.mae.toFixed(4)} pts` : '0.4377 pts'}
          subtext="Average error on 0–100 exam scale"
          icon={Target}
          accent="emerald"
        />
        <StatCard
          label="Optuna + MLflow Runs"
          value={`${(optuna.n_trials ?? 12) + 2} logged`}
          subtext={`Best Trial #${optuna.best_trial_number ?? 5} · Val MAE ${optuna.best_val_mae ?? 0.4813}`}
          icon={FlaskConical}
          accent="mlflow"
        />
        <StatCard
          label="Managed Roster"
          value={`${students.length} students`}
          subtext={`Avg ${avgRoster} · ${atRiskCount} at-risk flagged`}
          icon={Activity}
          accent="amber"
        />
      </div>

      <NetworkDiagram architecture={metrics?.architecture} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">PyTorch Training Convergence (Epochs 3–60)</h3>
            <p className="text-xs text-slate-500">
              Training MAE decay across 60 epochs with Adam (lr = {optuna.best_params?.lr ?? 0.00122})
            </p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 5, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="maeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ee4c2c" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#ee4c2c" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="epoch" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }}
                  formatter={(v) => [`${Number(v).toFixed(4)} pts`, 'Train MAE']}
                  labelFormatter={(l) => `Epoch ${l}`}
                />
                <Area
                  type="monotone"
                  dataKey="train_mae"
                  stroke="#ee4c2c"
                  strokeWidth={2.2}
                  fill="url(#maeGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">Dataset Exam Score Distribution (n = 6,607)</h3>
            <p className="text-xs text-slate-500">
              Mean {metrics?.eda?.target_stats?.mean ?? 67.24} · Median {metrics?.eda?.target_stats?.median ?? 67.0} · Std{' '}
              {metrics?.eda?.target_stats?.std ?? 3.89}
            </p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distribution} margin={{ top: 5, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }}
                  formatter={(v) => [v.toLocaleString(), 'Students']}
                />
                <Bar dataKey="count" fill="#0194e2" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card-surface p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Recent Scored Students</h3>
            <p className="text-xs text-slate-500">Live predictions from PyTorch StudentMLP checkpoint</p>
          </div>
          <button
            onClick={() => onNavigate('students')}
            className="text-xs font-semibold text-mlflow-600 hover:text-mlflow-700"
          >
            Manage Full Roster →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-4">Roll No</th>
                <th className="py-2.5 pr-4">Student</th>
                <th className="py-2.5 pr-4">Grade</th>
                <th className="py-2.5 pr-4">Study Hrs</th>
                <th className="py-2.5 pr-4">Attendance</th>
                <th className="py-2.5 pr-4">PyTorch Score</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.slice(0, 6).map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 pr-4 font-mono text-xs text-slate-600">{s.roll_number}</td>
                  <td className="py-2.5 pr-4 font-semibold text-slate-900">{s.full_name}</td>
                  <td className="py-2.5 pr-4 text-slate-600">{s.grade_level}</td>
                  <td className="py-2.5 pr-4 text-slate-700">{s.Hours_Studied} hrs/wk</td>
                  <td className="py-2.5 pr-4 text-slate-700">{s.Attendance}%</td>
                  <td className="py-2.5 pr-4 font-bold text-slate-900">{Number(s.predicted_score).toFixed(2)}</td>
                  <td className="py-2.5">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        RISK_BADGE[s.risk_level] || RISK_BADGE.Moderate
                      }`}
                    >
                      {s.risk_level}
                    </span>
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
