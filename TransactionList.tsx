
import React, { useMemo } from 'react';
import { Trash2, TrendingUp, TrendingDown, ReceiptText } from 'lucide-react';
import { Transaction, EntryType, FilterRange } from '../types';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  searchQuery: string;
  filterRange: FilterRange;
}

const TransactionList: React.FC<TransactionListProps> = ({ transactions, onDelete, searchQuery, filterRange }) => {
  const filteredTransactions = useMemo(() => {
    let list = transactions;

    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(t => 
        t.category.toLowerCase().includes(q) || 
        t.note.toLowerCase().includes(q) || 
        t.amount.toString().includes(q)
      );
    }

    // Range filter
    const now = new Date();
    if (filterRange === 'TODAY') {
      const today = now.toLocaleDateString();
      list = list.filter(t => new Date(t.date).toLocaleDateString() === today);
    } else if (filterRange === 'WEEK') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      list = list.filter(t => new Date(t.date) >= weekAgo);
    } else if (filterRange === 'MONTH') {
      const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
      list = list.filter(t => new Date(t.date) >= monthAgo);
    }

    return list;
  }, [transactions, searchQuery, filterRange]);

  // Group by date
  const grouped = useMemo(() => {
    const groups: { [date: string]: Transaction[] } = {};
    filteredTransactions.forEach(t => {
      const dateKey = new Date(t.date).toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(t);
    });
    return groups;
  }, [filteredTransactions]);

  if (filteredTransactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400 bg-white rounded-3xl border border-dashed border-gray-200">
        <ReceiptText size={48} className="mb-4 opacity-20" />
        <p className="text-lg font-medium">Koi entry nahi mili</p>
        <p className="text-sm">Abhi tak koi len-den nahi likha gaya hai.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Fix: Cast Object.entries to correct type to avoid 'unknown' errors on 'items' */}
      {(Object.entries(grouped) as [string, Transaction[]][]).map(([date, items]) => {
        const dayTotal = items.reduce((sum, item) => 
          item.type === EntryType.INCOME ? sum + item.amount : sum - item.amount, 0
        );

        return (
          <div key={date} className="space-y-3">
            <div className="flex justify-between items-center px-1">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">{date}</h3>
              <div className={`text-xs font-bold ${dayTotal >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                Day Net: ₹{dayTotal.toLocaleString('en-IN')}
              </div>
            </div>
            
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {items.map((t, idx) => (
                <div 
                  key={t.id} 
                  className={`flex items-center justify-between p-4 hover:bg-gray-50 transition-colors ${idx !== items.length - 1 ? 'border-b border-gray-50' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2.5 rounded-xl ${t.type === EntryType.INCOME ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                      {t.type === EntryType.INCOME ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 leading-tight capitalize">{t.category}</h4>
                      <p className="text-xs text-gray-500 line-clamp-1">{t.note || 'No note added'}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className={`font-bold ${t.type === EntryType.INCOME ? 'text-green-600' : 'text-red-600'}`}>
                        {t.type === EntryType.INCOME ? '+' : '-'} ₹{t.amount.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[10px] text-gray-400">{new Date(t.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <button 
                      onClick={() => onDelete(t.id)}
                      className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all no-print"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TransactionList;
