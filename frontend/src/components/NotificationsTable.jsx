import React from 'react';
import { format } from 'date-fns';

const NotificationsTable = ({ notifications }) => {
  return (
    <div className="bg-slate-800/50 backdrop-blur-md rounded-2xl border border-slate-700 shadow-xl overflow-hidden mt-8">
      <div className="p-6 border-b border-slate-700/50">
        <h2 className="text-xl font-bold text-white">Notification Delivery Logs</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-slate-800/30 text-slate-400 border-b border-slate-700 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4 font-medium">Discovered At</th>
              <th className="px-6 py-4 font-medium">Merchant ID</th>
              <th className="px-6 py-4 font-medium">AWB</th>
              <th className="px-6 py-4 font-medium">Discrepancy (Payload summary)</th>
              <th className="px-6 py-4 font-medium">Status (Attempts)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50 text-slate-300">
            {notifications.map((n) => (
                <tr key={n._id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4">{format(new Date(n.createdAt), 'HH:mm:ss')}</td>
                  <td className="px-6 py-4 font-medium">{n.merchantId}</td>
                  <td className="px-6 py-4 font-mono text-slate-400">{n.awbNumber}</td>
                  <td className="px-6 py-4">
                    <span className="text-red-300 bg-red-400/10 px-2 py-0.5 rounded text-xs border border-red-500/20">{n.discrepancies.join(', ')}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${n.status === 'SENT' ? 'text-green-400 bg-green-500/10' : (n.status === 'PENDING' ? 'text-blue-400 bg-blue-500/10' : 'text-red-400 bg-red-500/10')}`}>
                      {n.status} {n.attempts > 1 ? `(${n.attempts} attempts)` : ''}
                    </span>
                  </td>
                </tr>
               ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default NotificationsTable;
