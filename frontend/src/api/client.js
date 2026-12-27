import fallbackMetrics from '../data/fallbackMetrics.json';
import fallbackWeights from '../data/fallbackWeights.json';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const STORAGE_KEY = 'edutorch_phase3_students_v1';

export const DEFAULT_FEATURES = {
  Hours_Studied: 22,
  Attendance: 85,
  Parental_Involvement: 'Medium',
  Access_to_Resources: 'Medium',
  Extracurricular_Activities: 'Yes',
  Sleep_Hours: 7,
  Previous_Scores: 76,
  Motivation_Level: 'Medium',
  Internet_Access: 'Yes',
  Tutoring_Sessions: 1,
  Family_Income: 'Medium',
  Teacher_Quality: 'Medium',
  School_Type: 'Public',
  Peer_Influence: 'Positive',
  Physical_Activity: 3,
  Learning_Disabilities: 'No',
  Parental_Education_Level: 'College',
  Distance_from_Home: 'Near',
  Gender: 'Female',
};

const SEED_STUDENTS = [
  {
    id: 1,
    roll_number: 'WOF-301',
    full_name: 'Amina Tariq',
    email: 'amina.tariq@wingsoffreedom.edu',
    grade_level: 'Grade 12',
    Hours_Studied: 29,
    Attendance: 95,
    Parental_Involvement: 'High',
    Access_to_Resources: 'High',
    Extracurricular_Activities: 'Yes',
    Sleep_Hours: 8,
    Previous_Scores: 91,
    Motivation_Level: 'High',
    Internet_Access: 'Yes',
    Tutoring_Sessions: 3,
    Family_Income: 'High',
    Teacher_Quality: 'High',
    School_Type: 'Private',
    Peer_Influence: 'Positive',
    Physical_Activity: 4,
    Learning_Disabilities: 'No',
    Parental_Education_Level: 'Postgraduate',
    Distance_from_Home: 'Near',
    Gender: 'Female',
  },
  {
    id: 2,
    roll_number: 'WOF-302',
    full_name: 'Bilal Hassan',
    email: 'bilal.hassan@wingsoffreedom.edu',
    grade_level: 'Grade 11',
    Hours_Studied: 21,
    Attendance: 86,
    Parental_Involvement: 'Medium',
    Access_to_Resources: 'Medium',
    Extracurricular_Activities: 'Yes',
    Sleep_Hours: 7,
    Previous_Scores: 78,
    Motivation_Level: 'Medium',
    Internet_Access: 'Yes',
    Tutoring_Sessions: 2,
    Family_Income: 'Medium',
    Teacher_Quality: 'Medium',
    School_Type: 'Public',
    Peer_Influence: 'Neutral',
    Physical_Activity: 3,
    Learning_Disabilities: 'No',
    Parental_Education_Level: 'College',
    Distance_from_Home: 'Moderate',
    Gender: 'Male',
  },
  {
    id: 3,
    roll_number: 'WOF-303',
    full_name: 'Zainab Malik',
    email: 'zainab.malik@wingsoffreedom.edu',
    grade_level: 'Grade 12',
    Hours_Studied: 10,
    Attendance: 66,
    Parental_Involvement: 'Low',
    Access_to_Resources: 'Low',
    Extracurricular_Activities: 'No',
    Sleep_Hours: 5,
    Previous_Scores: 58,
    Motivation_Level: 'Low',
    Internet_Access: 'No',
    Tutoring_Sessions: 0,
    Family_Income: 'Low',
    Teacher_Quality: 'Low',
    School_Type: 'Public',
    Peer_Influence: 'Negative',
    Physical_Activity: 2,
    Learning_Disabilities: 'Yes',
    Parental_Education_Level: 'High School',
    Distance_from_Home: 'Far',
    Gender: 'Female',
  },
  {
    id: 4,
    roll_number: 'WOF-304',
    full_name: 'Usman Farooq',
    email: 'usman.farooq@wingsoffreedom.edu',
    grade_level: 'Grade 10',
    Hours_Studied: 26,
    Attendance: 92,
    Parental_Involvement: 'High',
    Access_to_Resources: 'High',
    Extracurricular_Activities: 'Yes',
    Sleep_Hours: 7,
    Previous_Scores: 84,
    Motivation_Level: 'High',
    Internet_Access: 'Yes',
    Tutoring_Sessions: 2,
    Family_Income: 'Medium',
    Teacher_Quality: 'High',
    School_Type: 'Private',
    Peer_Influence: 'Positive',
    Physical_Activity: 5,
    Learning_Disabilities: 'No',
    Parental_Education_Level: 'College',
    Distance_from_Home: 'Near',
    Gender: 'Male',
  },
  {
    id: 5,
    roll_number: 'WOF-305',
    full_name: 'Hira Nawaz',
    email: 'hira.nawaz@wingsoffreedom.edu',
    grade_level: 'Grade 11',
    Hours_Studied: 18,
    Attendance: 80,
    Parental_Involvement: 'Medium',
    Access_to_Resources: 'High',
    Extracurricular_Activities: 'No',
    Sleep_Hours: 7,
    Previous_Scores: 73,
    Motivation_Level: 'Medium',
    Internet_Access: 'Yes',
    Tutoring_Sessions: 1,
    Family_Income: 'Medium',
    Teacher_Quality: 'High',
    School_Type: 'Public',
    Peer_Influence: 'Positive',
    Physical_Activity: 3,
    Learning_Disabilities: 'No',
    Parental_Education_Level: 'College',
    Distance_from_Home: 'Near',
    Gender: 'Female',
  },
  {
    id: 6,
    roll_number: 'WOF-306',
    full_name: 'Hamza Qureshi',
    email: 'hamza.qureshi@wingsoffreedom.edu',
    grade_level: 'Grade 10',
    Hours_Studied: 13,
    Attendance: 71,
    Parental_Involvement: 'Low',
    Access_to_Resources: 'Medium',
    Extracurricular_Activities: 'No',
    Sleep_Hours: 6,
    Previous_Scores: 62,
    Motivation_Level: 'Low',
    Internet_Access: 'Yes',
    Tutoring_Sessions: 0,
    Family_Income: 'Low',
    Teacher_Quality: 'Medium',
    School_Type: 'Public',
    Peer_Influence: 'Negative',
    Physical_Activity: 2,
    Learning_Disabilities: 'No',
    Parental_Education_Level: 'High School',
    Distance_from_Home: 'Far',
    Gender: 'Male',
  },
];

const LMH = { Low: 0, Medium: 1, High: 2 };
const EDU = { 'High School': 0, College: 1, Postgraduate: 2 };
const DIST = { Near: 0, Moderate: 1, Far: 2 };

function encodeFeaturesTo26(f) {
  const numKeys = [
    'Hours_Studied',
    'Attendance',
    'Sleep_Hours',
    'Previous_Scores',
    'Tutoring_Sessions',
    'Physical_Activity',
  ];
  const scaledNums = numKeys.map(
    (k) => (Number(f[k]) - fallbackWeights.num_means[k]) / (fallbackWeights.num_scales[k] || 1)
  );
  const ordinals = [
    LMH[f.Parental_Involvement] ?? 1,
    LMH[f.Access_to_Resources] ?? 1,
    LMH[f.Motivation_Level] ?? 1,
    LMH[f.Family_Income] ?? 1,
    LMH[f.Teacher_Quality] ?? 1,
    EDU[f.Parental_Education_Level] ?? 1,
    DIST[f.Distance_from_Home] ?? 1,
  ];
  const nominals = [
    f.Extracurricular_Activities === 'No' ? 1 : 0,
    f.Extracurricular_Activities === 'Yes' ? 1 : 0,
    f.Internet_Access === 'No' ? 1 : 0,
    f.Internet_Access === 'Yes' ? 1 : 0,
    f.School_Type === 'Private' ? 1 : 0,
    f.School_Type === 'Public' ? 1 : 0,
    f.Peer_Influence === 'Negative' ? 1 : 0,
    f.Peer_Influence === 'Neutral' ? 1 : 0,
    f.Peer_Influence === 'Positive' ? 1 : 0,
    f.Learning_Disabilities === 'No' ? 1 : 0,
    f.Learning_Disabilities === 'Yes' ? 1 : 0,
    f.Gender === 'Female' ? 1 : 0,
    f.Gender === 'Male' ? 1 : 0,
  ];
  return [...scaledNums, ...ordinals, ...nominals];
}

export function predictLocalPyTorchMLP(features) {
  let vec = encodeFeaturesTo26(features);
  const layers = fallbackWeights.layers;
  for (let l = 0; l < layers.length; l++) {
    const { weight, bias } = layers[l];
    const isLast = l === layers.length - 1;
    const next = new Array(weight.length);
    for (let i = 0; i < weight.length; i++) {
      let sum = bias[i];
      const row = weight[i];
      for (let j = 0; j < row.length; j++) {
        sum += row[j] * vec[j];
      }
      next[i] = isLast ? sum : Math.max(0, sum);
    }
    vec = next;
  }

  const score = Math.round(Math.max(50, Math.min(100, vec[0])) * 100) / 100;
  const risk_level = score >= 72 ? 'Low Risk' : score >= 65 ? 'Moderate' : 'At Risk';
  const performance_band =
    score >= 72 ? 'Distinction / High' : score >= 65 ? 'On Track' : 'Needs Intervention';

  const recommendations = [];
  if (features.Attendance < 80)
    recommendations.push(
      'Increase class attendance above 85% — attendance is one of the strongest positive drivers of exam scores.'
    );
  if (features.Hours_Studied < 18)
    recommendations.push('Add 4–6 structured weekly study hours with spaced practice to lift projected performance.');
  if (features.Tutoring_Sessions === 0 && score < 68)
    recommendations.push('Schedule 1–2 weekly tutoring sessions to close conceptual gaps before exams.');
  if (features.Sleep_Hours < 6)
    recommendations.push('Target 7–8 hours of sleep per night to improve retention and exam-day focus.');
  if (features.Access_to_Resources === 'Low')
    recommendations.push('Provide digital study guides, past papers, or library access to offset low resource availability.');
  if (features.Parental_Involvement === 'Low')
    recommendations.push('Share bi-weekly progress updates with parents/guardians to strengthen home support.');
  if (recommendations.length === 0)
    recommendations.push('Maintain current study rhythm and attendance; consider enrichment or peer-mentoring activities.');

  return {
    predicted_score: score,
    risk_level,
    performance_band,
    recommendations,
    model_engine: 'PyTorch StudentMLP (Exported Weights)',
  };
}

function loadLocalStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  const seeded = SEED_STUDENTS.map((s) => {
    const p = predictLocalPyTorchMLP(s);
    return { ...s, predicted_score: p.predicted_score, risk_level: p.risk_level };
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    // ignore
  }
  return seeded;
}

function saveLocalStudents(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

async function fetchJson(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
      signal: controller.signal,
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const err = new Error(errBody.detail || `HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return await res.json();
  } finally {
    clearTimeout(timeout);
  }
}

export async function checkBackendHealth() {
  try {
    const data = await fetchJson('/api/health');
    return { live: true, ...data };
  } catch {
    return {
      live: false,
      framework: 'PyTorch + Optuna + MLflow',
      device: 'browser-weights',
      mlflow_experiment: fallbackMetrics.experiment_name,
      mlflow_final_run_id: fallbackMetrics.mlflow_final_run_id,
    };
  }
}

export async function getMetrics() {
  try {
    return await fetchJson('/api/metrics');
  } catch {
    return fallbackMetrics;
  }
}

export async function predictPerformance(features) {
  try {
    return await fetchJson('/api/predict', {
      method: 'POST',
      body: JSON.stringify(features),
    });
  } catch {
    return predictLocalPyTorchMLP(features);
  }
}

export async function listStudents(search = '', riskLevel = 'All') {
  try {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (riskLevel && riskLevel !== 'All') params.set('risk_level', riskLevel);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return await fetchJson(`/api/students${qs}`);
  } catch {
    let rows = loadLocalStudents();
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter(
        (r) =>
          r.full_name.toLowerCase().includes(q) ||
          r.roll_number.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q)
      );
    }
    if (riskLevel && riskLevel !== 'All') {
      rows = rows.filter((r) => r.risk_level === riskLevel);
    }
    return rows;
  }
}

export async function createStudent(payload) {
  try {
    return await fetchJson('/api/students', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    if (err.status === 409) throw err;
    const rows = loadLocalStudents();
    if (rows.some((r) => r.roll_number.toLowerCase() === payload.roll_number.toLowerCase())) {
      throw new Error(`Roll number '${payload.roll_number}' already exists.`);
    }
    const pred = predictLocalPyTorchMLP(payload);
    const nextId = rows.reduce((m, r) => Math.max(m, r.id), 0) + 1;
    const created = { ...payload, id: nextId, predicted_score: pred.predicted_score, risk_level: pred.risk_level };
    saveLocalStudents([created, ...rows]);
    return created;
  }
}

export async function updateStudent(id, payload) {
  try {
    return await fetchJson(`/api/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    if (err.status === 409 || err.status === 404) throw err;
    const rows = loadLocalStudents();
    const pred = predictLocalPyTorchMLP(payload);
    const updated = { ...payload, id, predicted_score: pred.predicted_score, risk_level: pred.risk_level };
    saveLocalStudents(rows.map((r) => (r.id === id ? updated : r)));
    return updated;
  }
}

export async function deleteStudent(id) {
  try {
    return await fetchJson(`/api/students/${id}`, { method: 'DELETE' });
  } catch {
    const rows = loadLocalStudents().filter((r) => r.id !== id);
    saveLocalStudents(rows);
    return { deleted: true, id };
  }
}
