
import React, { useMemo } from 'react';
import { 
  Plus, 
  Minus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Calendar,
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell
} from 'recharts';
import { Transaction, EntryType } from '../types';

interface DashboardProps {
  transactions: Transaction[];
  onAddIncome: () => void;
  onAddExpense: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ transactions, onAddIncome, onAddExpense }) => {
  const stats = useMemo(() => {
    const today = new Date().toLocaleDateString();
    
    const todayTx = transactions.filter(t => new Date(t.date).toLocaleDateString() === today);
    const todayIncome = todayTx.filter(t => t.type === EntryType.INCOME).reduce((sum, t) => sum + t.amount, 0);
    const todayExpense = todayTx.filter(t => t.type === EntryType.EXPENSE).reduce((sum, t) => sum + t.amount, 0);

    const totalIncome = transactions.filter(t => t.type === EntryType.INCOME).reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === EntryType.EXPENSE).reduce((sum, t) => sum + t.amount, 0);

    return {
      todayBalance: todayIncome - todayExpense,
      todayIncome,
      todayExpense,
      totalBalance: totalIncome - totalExpense,
      totalIncome,
      totalExpense
    };
  }, [transactions]);

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toLocaleDateString();
    }).reverse();

    return last7Days.map(dateStr => {
      const dayTx = transactions.filter(t => new Date(t.date).toLocaleDateString() === dateStr);
      return {
        name: dateStr.split('/')[0] + '/' + dateStr.split('/')[1],
        income: dayTx.filter(t => t.type === EntryType.INCOME).reduce((sum, t) => sum + t.amount, 0),
        expense: dayTx.filter(t => t.type === EntryType.EXPENSE).reduce((sum, t) => sum + t.amount, 0)
      };
    });
  }, [transactions]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Today's Summary Card */}
      <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-3xl p-6 text-white shadow-xl shadow-blue-200">
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-blue-100 text-sm font-medium mb-1">Aaj ka Hisaab (Today's Balance)</p>
            <h3 className="text-4xl font-bold">₹{stats.todayBalance.toLocaleString('en-IN')}</h3>
          </div>
          <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
            <Calendar size={24} />
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
            <div className="flex items-center gap-2 mb-1">
              <div className="p-1 bg-green-400/20 rounded-full">
                <ArrowUpRight size={14} className="text-green-300" />
              </div>
              <span className="text-xs text-blue-100 font-medium uppercase tracking-wider">Sale</span>
            </div>
            <p className="text-xl font-bold">₹{stats.todayIncome.toLocaleString('en-IN')}</p>
          </div>
          <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
            <div className="flex items-center gap-2 mb-1">
              <div className="p-1 bg-red-400/20 rounded-full">
                <ArrowDownLeft size={14} className="text-red-300" />
              </div>
              <span className="text-xs text-blue-100 font-medium uppercase tracking-wider">Kharch</span>
            </div>
            <p className="text-xl font-bold">₹{stats.todayExpense.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>

      {/* Large Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button 
          onClick={onAddIncome}
          className="group flex items-center justify-between bg-white p-6 rounded-2xl border-2 border-transparent hover:border-green-200 hover:bg-green-50 shadow-sm transition-all active:scale-95"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-2xl group-hover:scale-110 transition-transform">
              <Plus size={28} strokeWidth={3} />
            </div>
            <div className="text-left">
              <p className="text-lg font-bold text-gray-900">Nayi Sale / Income</p>
              <p className="text-sm text-gray-500">+ Kamai Jodein</p>
            </div>
          </div>
          <ArrowUpRight className="text-gray-300 group-hover:text-green-400 transition-colors" />
        </button>

        <button 
          onClick={onAddExpense}
          className="group flex items-center justify-between bg-white p-6 rounded-2xl border-2 border-transparent hover:border-red-200 hover:bg-red-50 shadow-sm transition-all active:scale-95"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-100 text-red-600 rounded-2xl group-hover:scale-110 transition-transform">
              <Minus size={28} strokeWidth={3} />
            </div>
            <div className="text-left">
              <p className="text-lg font-bold text-gray-900">Naya Kharcha</p>
              <p className="text-sm text-gray-500">- Kharch Likhein</p>
            </div>
          </div>
          <ArrowDownLeft className="text-gray-300 group-hover:text-red-400 transition-colors" />
        </button>
      </div>

      {/* Chart Section */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h4 className="font-bold text-gray-900">Hafte ka Report (Weekly)</h4>
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Last 7 Days</span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
              <Tooltip 
                cursor={{fill: '#f1f5f9'}}
                contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}}
              />
              <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={20} />
              <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
