import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Predictor from './pages/Predictor';
import ExperimentLab from './pages/ExperimentLab';
import {
  checkBackendHealth,
  getMetrics,
  listStudents,
  createStudent,
  updateStudent,
  deleteStudent,
} from './api/client';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [backendStatus, setBackendStatus] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [students, setStudents] = useState([]);

  const refreshStudents = async () => {
    const rows = await listStudents();
    setStudents(rows);
  };

  useEffect(() => {
    (async () => {
      const [health, m, rows] = await Promise.all([
        checkBackendHealth(),
        getMetrics(),
        listStudents(),
      ]);
      setBackendStatus(health);
      setMetrics(m);
      setStudents(rows);
    })();
  }, []);

  const handleCreate = async (payload) => {
    await createStudent(payload);
    await refreshStudents();
  };

  const handleUpdate = async (id, payload) => {
    await updateStudent(id, payload);
    await refreshStudents();
  };

  const handleDelete = async (id) => {
    await deleteStudent(id);
    await refreshStudents();
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} backendStatus={backendStatus} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header activeTab={activeTab} metrics={metrics} />
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <Dashboard metrics={metrics} students={students} onNavigate={setActiveTab} />
          )}
          {activeTab === 'students' && (
            <Students
              students={students}
              onCreate={handleCreate}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          )}
          {activeTab === 'predictor' && <Predictor />}
          {activeTab === 'experiments' && <ExperimentLab metrics={metrics} />}
        </main>
      </div>
    </div>
  );
}
