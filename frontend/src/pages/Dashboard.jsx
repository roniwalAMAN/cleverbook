import React, { useState, useEffect } from 'react';
import { Upload, RefreshCw } from 'lucide-react';
import StatCards from '../components/StatCards';
import SettlementsTable from '../components/SettlementsTable';
import JobsTable from '../components/JobsTable';
import NotificationsTable from '../components/NotificationsTable';
import UploadModal from '../components/UploadModal';
import { getStats, getSettlements, getJobs, getNotifications, triggerReconciliation } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({});
  const [settlements, setSettlements] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsData, settlementsData, jobsData, notificationsData] = await Promise.all([
        getStats(),
        getSettlements(statusFilter),
        getJobs(),
        getNotifications()
      ]);
      setStats(statsData);
      setSettlements(settlementsData);
      setJobs(jobsData);
      setNotifications(notificationsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const handleTriggerReconciliation = async () => {
    try {
      await triggerReconciliation();
      // Polling or just wait a few seconds and fetch
      setTimeout(fetchData, 2000);
      setTimeout(fetchData, 5000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen relative p-4 md:p-8">
      {/* Background Glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              CleverBooks Reconciliation
            </h1>
            <p className="text-slate-400 mt-1">Founding Engineer Assignment - Console</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={handleTriggerReconciliation} 
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-slate-300 bg-slate-800 border border-slate-700 hover:bg-slate-700 transition"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
              Run Recon
            </button>
            <button 
              onClick={() => setIsUploadOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-white bg-primary-600 hover:bg-primary-500 shadow-lg shadow-primary-600/20 transition-all"
            >
              <Upload size={18} />
              Upload Batch
            </button>
          </div>
        </header>

        <StatCards stats={stats} />

        <SettlementsTable 
          settlements={settlements} 
          activeFilter={statusFilter} 
          onFilterChange={setStatusFilter} 
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <JobsTable jobs={jobs} />
          <NotificationsTable notifications={notifications} />
        </div>

        <UploadModal 
          isOpen={isUploadOpen} 
          onClose={() => setIsUploadOpen(false)} 
          onUploadSuccess={() => {
            setIsUploadOpen(false);
            fetchData();
          }} 
        />
      </div>
    </div>
  );
};

export default Dashboard;
