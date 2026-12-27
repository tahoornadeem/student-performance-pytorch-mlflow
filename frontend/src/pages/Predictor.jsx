import React, { useEffect, useState } from 'react';
import { Sparkles, RotateCcw, CheckCircle2, Flame } from 'lucide-react';
import { DEFAULT_FEATURES, predictPerformance } from '../api/client';

const PRESETS = [
  {
    name: 'Top Achiever',
    values: {
      ...DEFAULT_FEATURES,
      Hours_Studied: 32,
      Attendance: 96,
      Previous_Scores: 92,
      Tutoring_Sessions: 3,
      Parental_Involvement: 'High',
      Access_to_Resources: 'High',
      Motivation_Level: 'High',
      Teacher_Quality: 'High',
      Peer_Influence: 'Positive',
    },
  },
  {
    name: 'Average Student',
    values: DEFAULT_FEATURES,
  },
  {
    name: 'Needs Support',
    values: {
      ...DEFAULT_FEATURES,
      Hours_Studied: 9,
      Attendance: 65,
      Previous_Scores: 56,
      Sleep_Hours: 5,
      Tutoring_Sessions: 0,
      Parental_Involvement: 'Low',
      Access_to_Resources: 'Low',
      Motivation_Level: 'Low',
      Internet_Access: 'No',
      Learning_Disabilities: 'Yes',
      Distance_from_Home: 'Far',
      Peer_Influence: 'Negative',
    },
  },
];

export default function Predictor() {
  const [features, setFeatures] = useState(DEFAULT_FEATURES);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runPrediction = async (input) => {
    setLoading(true);
    try {
      const res = await predictPerformance(input);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runPrediction(features);
  }, []);

  const updateField = (key, value) => {
    const next = { ...features, [key]: value };
    setFeatures(next);
    runPrediction(next);
  };

  const applyPreset = (vals) => {
    setFeatures(vals);
    runPrediction(vals);
  };

  const score = result?.predicted_score ?? 0;
  const gaugeColor =
    score >= 72 ? 'text-emerald-600' : score >= 65 ? 'text-amber-600' : 'text-rose-600';
  const barColor =
    score >= 72 ? 'bg-emerald-500' : score >= 65 ? 'bg-amber-500' : 'bg-rose-500';

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="xl:col-span-2 card-surface p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">19-Feature PyTorch Simulator</h3>
            <p className="text-xs text-slate-500">
              Adjust sliders or dropdowns to evaluate live forward-pass predictions
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                onClick={() => applyPreset(p.values)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
              >
                {p.name}
              </button>
            ))}
            <button
              onClick={() => applyPreset(DEFAULT_FEATURES)}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100"
              title="Reset"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            ['Hours_Studied', 'Hours Studied / Week', 1, 44, 'hrs'],
            ['Attendance', 'Class Attendance', 60, 100, '%'],
            ['Previous_Scores', 'Previous Exam Score', 50, 100, 'pts'],
            ['Sleep_Hours', 'Sleep Hours / Night', 4, 10, 'hrs'],
            ['Tutoring_Sessions', 'Tutoring Sessions / Month', 0, 8, ''],
            ['Physical_Activity', 'Physical Activity / Week', 0, 6, 'hrs'],
          ].map(([key, label, min, max, unit]) => (
            <div key={key} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
                <span>{label}</span>
                <span className="font-mono text-torch-600">
                  {features[key]} {unit}
                </span>
              </div>
              <input
                type="range"
                min={min}
                max={max}
                value={features[key]}
                onChange={(e) => updateField(key, Number(e.target.value))}
                className="w-full accent-torch-500 cursor-pointer"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200">
          {[
            ['Parental_Involvement', 'Parental Involvement', ['Low', 'Medium', 'High']],
            ['Access_to_Resources', 'Access to Resources', ['Low', 'Medium', 'High']],
            ['Motivation_Level', 'Motivation Level', ['Low', 'Medium', 'High']],
            ['Family_Income', 'Family Income', ['Low', 'Medium', 'High']],
            ['Teacher_Quality', 'Teacher Quality', ['Low', 'Medium', 'High']],
            ['Parental_Education_Level', 'Parent Education', ['High School', 'College', 'Postgraduate']],
            ['Distance_from_Home', 'Distance from Home', ['Near', 'Moderate', 'Far']],
            ['Extracurricular_Activities', 'Extracurriculars', ['Yes', 'No']],
            ['Internet_Access', 'Internet Access', ['Yes', 'No']],
            ['School_Type', 'School Type', ['Public', 'Private']],
            ['Peer_Influence', 'Peer Influence', ['Positive', 'Neutral', 'Negative']],
            ['Learning_Disabilities', 'Learning Disabilities', ['No', 'Yes']],
            ['Gender', 'Gender', ['Female', 'Male']],
          ].map(([key, label, opts]) => (
            <label key={key} className="block">
              <span className="text-xs font-medium text-slate-600">{label}</span>
              <select
                value={features[key]}
                onChange={(e) => updateField(key, e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-torch-500 focus:outline-none"
              >
                {opts.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-5">
        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-torch-600">
              <Flame className="w-4 h-4" />
              PyTorch Forward Pass
            </span>
            {loading && <span className="text-[11px] text-slate-400">Updating...</span>}
          </div>

          <div className="text-center py-5">
            <div className={`text-5xl font-black tracking-tight ${gaugeColor}`}>
              {result ? result.predicted_score.toFixed(2) : '—'}
            </div>
            <div className="text-xs text-slate-500 mt-1">Predicted Exam Score (out of 100)</div>

            <div className="mt-4 w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
              />
            </div>

            {result && (
              <div className="mt-4 flex items-center justify-center gap-2">
                <span className="px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold">
                  {result.performance_band}
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                  {result.risk_level}
                </span>
              </div>
            )}
          </div>

          <div className="mt-2 pt-3 border-t border-slate-100 text-[11px] text-slate-500 font-mono text-center">
            {result?.model_engine || 'PyTorch StudentMLP'}
          </div>
        </div>

        <div className="card-surface p-5">
          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-mlflow-500" />
            Actionable Coaching Tips
          </h4>
          <ul className="space-y-2.5">
            {(result?.recommendations || []).map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
