import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { DEFAULT_FEATURES } from '../api/client';

const EMPTY_FORM = {
  roll_number: '',
  full_name: '',
  email: '',
  grade_level: 'Grade 12',
  ...DEFAULT_FEATURES,
};

export default function StudentModal({ isOpen, onClose, onSave, initialData }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setError('');
      setForm(initialData ? { ...EMPTY_FORM, ...initialData } : EMPTY_FORM);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        Hours_Studied: Number(form.Hours_Studied),
        Attendance: Number(form.Attendance),
        Sleep_Hours: Number(form.Sleep_Hours),
        Previous_Scores: Number(form.Previous_Scores),
        Tutoring_Sessions: Number(form.Tutoring_Sessions),
        Physical_Activity: Number(form.Physical_Activity),
      };
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save student.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {initialData ? 'Edit Student Profile' : 'Enroll New Student'}
            </h3>
            <p className="text-xs text-slate-500">
              PyTorch StudentMLP automatically scores the student upon saving.
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Roll Number</span>
              <input
                required
                value={form.roll_number}
                onChange={(e) => setField('roll_number', e.target.value)}
                placeholder="WOF-311"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-torch-500 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Full Name</span>
              <input
                required
                value={form.full_name}
                onChange={(e) => setField('full_name', e.target.value)}
                placeholder="Fatima Noor"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-torch-500 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Email</span>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                placeholder="fatima@wingsoffreedom.edu"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-torch-500 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Grade Level</span>
              <select
                value={form.grade_level}
                onChange={(e) => setField('grade_level', e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-torch-500 focus:outline-none"
              >
                <option>Grade 10</option>
                <option>Grade 11</option>
                <option>Grade 12</option>
              </select>
            </label>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Numeric Academic Indicators
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                ['Hours_Studied', 'Hours Studied / Wk', 1, 45],
                ['Attendance', 'Attendance (%)', 50, 100],
                ['Previous_Scores', 'Previous Scores', 40, 100],
                ['Sleep_Hours', 'Sleep Hours / Night', 4, 10],
                ['Tutoring_Sessions', 'Tutoring / Month', 0, 8],
                ['Physical_Activity', 'Physical Activity / Wk', 0, 6],
              ].map(([key, label, min, max]) => (
                <label key={key} className="block">
                  <span className="text-xs font-medium text-slate-700">{label}</span>
                  <input
                    type="number"
                    min={min}
                    max={max}
                    required
                    value={form[key]}
                    onChange={(e) => setField(key, e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-1.5 text-sm focus:border-torch-500 focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Environment & Support Factors
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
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
                  <span className="text-xs font-medium text-slate-700">{label}</span>
                  <select
                    value={form[key]}
                    onChange={(e) => setField(key, e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-1.5 text-sm bg-white focus:border-torch-500 focus:outline-none"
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

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-torch-500 hover:bg-torch-600 text-white text-sm font-semibold shadow-sm disabled:opacity-50"
            >
              {saving ? 'Scoring & Saving...' : initialData ? 'Update Student' : 'Save & Predict'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
