
import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, AlertCircle, Loader2 } from 'lucide-react';
import { EntryType, Transaction } from '../types';
import { processVoiceTranscript } from '../services/geminiService';

interface EntryFormProps {
  type: EntryType;
  onSubmit: (t: Omit<Transaction, 'id'>) => void;
  onCancel: () => void;
}

const EntryForm: React.FC<EntryFormProps> = ({ type, onSubmit, onCancel }) => {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Speech Recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'hi-IN'; // Default to Hindi, also handles Hinglish/English well

      recognitionRef.current.onresult = async (event: any) => {
        const transcript = event.results[0][0].transcript;
        setIsListening(false);
        handleVoiceProcessing(transcript);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
        setError("Mic error. Kripya firse koshish karein.");
      };
    }
  }, []);

  const handleVoiceProcessing = async (transcript: string) => {
    setIsProcessing(true);
    setError(null);
    try {
      const data = await processVoiceTranscript(transcript);
      if (data) {
        setAmount(data.amount.toString());
        setCategory(data.category);
        setNote(data.note);
        // We keep the current type from props unless the model strongly suggests otherwise, 
        // but for UX consistency, we stick to the button the user clicked.
      } else {
        setError("Samajh nahi aaya. Manual entry bharein.");
      }
    } catch (e) {
      setError("Kuch galti hui. Try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const startListening = () => {
    if (!recognitionRef.current) {
      alert("Aapka browser voice input support nahi karta.");
      return;
    }
    setError(null);
    setIsListening(true);
    recognitionRef.current.start();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) {
      setError("Kripya sahi amount bharein.");
      return;
    }
    
    onSubmit({
      amount: Number(amount),
      type,
      category: category || (type === EntryType.INCOME ? 'Sale' : 'General'),
      note,
      date: new Date(date).toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="p-3 bg-red-50 text-red-600 rounded-xl flex items-center gap-2 text-sm font-medium animate-in fade-in zoom-in duration-200">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="relative group">
        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1 mb-1 block">Rakam (Amount)</label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-gray-400">₹</span>
          <input 
            autoFocus
            type="number" 
            placeholder="0"
            className="w-full pl-10 pr-4 py-4 text-3xl font-bold bg-gray-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none transition-all placeholder:text-gray-200"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1 mb-1 block">Category</label>
          <input 
            type="text" 
            placeholder="eg. Chai, Rashan, Udhaar"
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </div>
        <div>
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1 mb-1 block">Tarikh (Date)</label>
          <input 
            type="date" 
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1 mb-1 block">Details (Optional)</label>
        <textarea 
          placeholder="Dukan ka naam ya koi baat..."
          rows={2}
          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-3 pt-2">
        <div className="flex gap-3">
          <button 
            type="button"
            onClick={startListening}
            disabled={isListening || isProcessing}
            className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-bold transition-all active:scale-95 ${
              isListening 
              ? 'bg-red-500 text-white animate-pulse' 
              : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
            }`}
          >
            {isProcessing ? <Loader2 className="animate-spin" /> : <Mic size={22} />}
            {isListening ? 'Bolie... (Listening)' : isProcessing ? 'Soch raha hai...' : 'Bol kar likhein'}
          </button>
          
          <button 
            type="submit"
            className="flex-[1.5] flex items-center justify-center gap-2 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold shadow-lg shadow-blue-100 transition-all active:scale-95"
          >
            <Send size={20} />
            Jama Karein (Save)
          </button>
        </div>
        
        <button 
          type="button"
          onClick={onCancel}
          className="w-full py-3 text-gray-400 font-semibold hover:text-gray-600 transition-colors"
        >
          Cancle
        </button>
      </div>
    </form>
  );
};

export default EntryForm;
