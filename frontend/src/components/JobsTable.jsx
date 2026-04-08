import React from 'react';
import { format } from 'date-fns';

const JobsTable = ({ jobs }) => {
  return (
    <div className="bg-slate-800/50 backdrop-blur-md rounded-2xl border border-slate-700 shadow-xl overflow-hidden mt-8">
      <div className="p-6 border-b border-slate-700/50">
        <h2 className="text-xl font-bold text-white">Reconciliation Job Logs</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-slate-800/30 text-slate-400 border-b border-slate-700 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4 font-medium">Started At</th>
              <th className="px-6 py-4 font-medium">Duration</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">Processed</th>
              <th className="px-6 py-4 font-medium text-red-400">Discrepancies</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50 text-slate-300">
            {jobs.map((job) => {
               const duration = job.completedAt ? Math.abs(new Date(job.completedAt) - new Date(job.startedAt)) / 1000 : null;
               return (
                <tr key={job._id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4">{format(new Date(job.startedAt), 'MMM dd, yyyy HH:mm:ss')}</td>
                  <td className="px-6 py-4 text-slate-500">{duration ? `${duration}s` : '-'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${job.status === 'COMPLETED' ? 'text-green-400 bg-green-500/10' : (job.status === 'RUNNING' ? 'text-blue-400 bg-blue-500/10' : 'text-red-400 bg-red-500/10')}`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">{job.recordsProcessed}</td>
                  <td className="px-6 py-4 text-red-400 font-medium">{job.discrepanciesFound}</td>
                </tr>
               )
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default JobsTable;
