import React, { useState } from 'react';
import { format } from 'date-fns';
import { CheckCircle2, AlertCircle, Clock, Search } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const map = {
    'MATCHED': { color: 'text-green-400 bg-green-500/10 border-green-500/20', icon: CheckCircle2 },
    'DISCREPANCY': { color: 'text-red-400 bg-red-500/10 border-red-500/20', icon: AlertCircle },
    'PENDING_REVIEW': { color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', icon: Clock }
  };
  const config = map[status] || map['PENDING_REVIEW'];
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${config.color}`}>
      <Icon size={14} />
      {status.replace('_', ' ')}
    </span>
  );
};

const SettlementsTable = ({ settlements, onFilterChange, activeFilter }) => {
  return (
    <div className="bg-slate-800/50 backdrop-blur-md rounded-2xl border border-slate-700 shadow-xl overflow-hidden">
      <div className="p-6 border-b border-slate-700/50 flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Settlement Records</h2>
        <div className="flex bg-slate-900/50 rounded-lg p-1 border border-slate-700">
          {['ALL', 'MATCHED', 'DISCREPANCY', 'PENDING_REVIEW'].map(f => (
            <button 
              key={f}
              onClick={() => onFilterChange(f === 'ALL' ? '' : f)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeFilter === (f === 'ALL' ? '' : f) ? 'bg-primary-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-slate-800/30 text-slate-400 border-b border-slate-700 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4 font-medium">Date</th>
              <th className="px-6 py-4 font-medium">AWB Number</th>
              <th className="px-6 py-4 font-medium">Batch ID</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium text-right">Settled Cod (INR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50 text-slate-300">
            {settlements.map((item) => (
              <tr key={item._id} className="hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-4">{format(new Date(item.settlementDate), 'MMM dd, yyyy')}</td>
                <td className="px-6 py-4 font-mono">{item.awbNumber}</td>
                <td className="px-6 py-4 text-slate-500">{item.batchId}</td>
                <td className="px-6 py-4"><StatusBadge status={item.status} /></td>
                <td className="px-6 py-4 text-right font-medium">₹{item.settledCodAmount}</td>
              </tr>
            ))}
            {settlements.length === 0 && (
              <tr>
                <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                  No records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SettlementsTable;
