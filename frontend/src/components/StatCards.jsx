import React from 'react';
import { IndianRupee, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const StatCards = ({ stats }) => {
  const cards = [
    { label: 'Discrepancy Value', value: `₹${stats?.totalDiscrepancyValue?.toLocaleString() || 0}`, icon: IndianRupee, color: 'text-red-400', bg: 'bg-red-500/10' },
    { label: 'Discrepancies Found', value: stats?.statuses?.DISCREPANCY || 0, icon: AlertTriangle, color: 'text-orange-400', bg: 'bg-orange-500/10' },
    { label: 'Pending Reviews', value: stats?.statuses?.PENDING_REVIEW || 0, icon: Clock, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Matched Safely', value: stats?.statuses?.MATCHED || 0, icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10' }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div key={idx} className="bg-slate-800/50 backdrop-blur-md rounded-2xl p-6 border border-slate-700 shadow-xl flex items-center justify-between overflow-hidden relative group">
            <div className="z-10">
              <p className="text-slate-400 text-sm font-medium mb-1">{card.label}</p>
              <h3 className="text-3xl font-bold text-slate-100">{card.value}</h3>
            </div>
            <div className={`p-4 rounded-xl ${card.bg} ${card.color} z-10 transition-transform group-hover:scale-110 duration-300`}>
              <Icon size={28} />
            </div>
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full ${card.bg} opacity-50 blur-2xl group-hover:bg-opacity-70 transition-all duration-500`} />
          </div>
        );
      })}
    </div>
  );
};

export default StatCards;
