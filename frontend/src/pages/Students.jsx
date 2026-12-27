import React, { useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import StudentModal from '../components/StudentModal';

const RISK_BADGE = {
  'Low Risk': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Moderate: 'bg-amber-50 text-amber-700 border-amber-200',
  'At Risk': 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function Students({ students, onCreate, onUpdate, onDelete }) {
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const filtered = students.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchText =
      !q ||
      s.full_name.toLowerCase().includes(q) ||
      s.roll_number.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q);
    const matchRisk = riskFilter === 'All' || s.risk_level === riskFilter;
    return matchText && matchRisk;
  });

  const handleOpenAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (student) => {
    setEditing(student);
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    if (editing) {
      await onUpdate(editing.id, payload);
    } else {
      await onCreate(payload);
    }
  };

  return (
    <div className="space-y-5">
      <div className="card-surface p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, roll number, or email..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-torch-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5">
            {['All', 'Low Risk', 'Moderate', 'At Risk'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setRiskFilter(lvl)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  riskFilter === lvl
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-torch-500 hover:bg-torch-600 text-white text-sm font-semibold shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Enroll Student
        </button>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4">Roll No</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Grade</th>
                <th className="py-3 px-4">Study / Att.</th>
                <th className="py-3 px-4">Prev. Score</th>
                <th className="py-3 px-4">PyTorch Prediction</th>
                <th className="py-3 px-4">Risk Tier</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500 text-sm">
                    No student records match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs text-slate-600">{s.roll_number}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{s.full_name}</div>
                      <div className="text-xs text-slate-500">{s.email}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{s.grade_level}</td>
                    <td className="py-3 px-4 text-slate-700">
                      {s.Hours_Studied}h · {s.Attendance}%
                    </td>
                    <td className="py-3 px-4 text-slate-700">{s.Previous_Scores}</td>
                    <td className="py-3 px-4">
                      <span className="text-base font-extrabold text-slate-900">
                        {Number(s.predicted_score).toFixed(2)}
                      </span>
                      <span className="text-xs text-slate-400"> / 100</span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          RISK_BADGE[s.risk_level] || RISK_BADGE.Moderate
                        }`}
                      >
                        {s.risk_level}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(s)}
                          title="Edit"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-mlflow-600 hover:bg-mlflow-50"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDelete(s.id)}
                          title="Delete"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <StudentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        initialData={editing}
      />
    </div>
  );
}
