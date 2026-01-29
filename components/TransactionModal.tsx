
import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, DollarSign, Phone, Loader2, Smartphone, ShieldCheck } from 'lucide-react';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  balance: number;
  onUpdateBalance: (amount: number) => void;
}

const TransactionModal: React.FC<TransactionModalProps> = ({ isOpen, onClose, balance, onUpdateBalance }) => {
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [amount, setAmount] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'waiting' | 'success'>('idle');

  useEffect(() => {
    if (status === 'success') {
      const timer = setTimeout(() => {
        setStatus('idle');
        setAmount('');
        onClose();
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [status, onClose]);

  if (!isOpen) return null;

  const handleAction = () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;
    if (activeTab === 'withdraw' && numAmount > balance) return;
    if (phone.length < 9) return;

    if (activeTab === 'deposit') {
      setStatus('sending');
      // Step 1: Simulated sending of STK push
      setTimeout(() => {
        setStatus('waiting');
        // Step 2: Simulated waiting for user to enter PIN
        setTimeout(() => {
          onUpdateBalance(numAmount);
          setStatus('success');
        }, 3000);
      }, 1500);
    } else {
      setStatus('sending');
      setTimeout(() => {
        onUpdateBalance(-numAmount);
        setStatus('success');
      }, 2000);
    }
  };

  const quickAmounts = [50, 100, 500, 1000];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-xl animate-fadeIn">
      <div className="bg-slate-900 w-full max-w-md rounded-[2.5rem] border border-slate-800 shadow-[0_0_80px_rgba(0,0,0,0.6)] overflow-hidden relative">
        
        {/* Modal Header */}
        <div className="px-8 pt-8 pb-4 flex justify-between items-center bg-gradient-to-b from-slate-800/20 to-transparent">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-[#49B549] rounded-xl flex items-center justify-center shadow-lg">
                <Smartphone size={24} className="text-white" />
             </div>
             <h2 className="text-xl font-black font-orbitron tracking-tighter text-white">
               M-PESA <span className={activeTab === 'deposit' ? 'text-[#49B549]' : 'text-red-500'}>GATEWAY</span>
             </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex px-8 gap-8 border-b border-slate-800/50">
          <button 
            onClick={() => { setActiveTab('deposit'); setStatus('idle'); }}
            className={`pb-4 text-xs font-black uppercase tracking-[0.2em] transition-all relative ${
              activeTab === 'deposit' ? 'text-[#49B549]' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            Deposit
            {activeTab === 'deposit' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#49B549] rounded-full" />}
          </button>
          <button 
            onClick={() => { setActiveTab('withdraw'); setStatus('idle'); }}
            className={`pb-4 text-xs font-black uppercase tracking-[0.2em] transition-all relative ${
              activeTab === 'withdraw' ? 'text-red-500' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            Withdraw
            {activeTab === 'withdraw' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-500 rounded-full" />}
          </button>
        </div>

        <div className="p-8">
          {status === 'success' ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-6 text-center animate-fadeIn">
              <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center animate-bounce">
                <CheckCircle2 size={48} className="text-emerald-500" />
              </div>
              <div>
                <p className="text-2xl font-black font-orbitron text-white mb-2 uppercase">Success!</p>
                <p className="text-slate-400 text-sm leading-relaxed px-4">
                  M-Pesa transaction confirmed. Your wallet has been updated.
                </p>
              </div>
            </div>
          ) : status === 'waiting' ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-8 text-center animate-pulse">
               <div className="relative">
                  <Smartphone size={64} className="text-[#49B549]" />
                  <div className="absolute -top-1 -right-1">
                     <div className="w-4 h-4 bg-red-500 rounded-full animate-ping" />
                  </div>
               </div>
               <div className="space-y-3">
                  <p className="text-xl font-black text-white font-orbitron uppercase">STK Push Sent</p>
                  <p className="text-slate-400 text-sm italic">Please enter your M-Pesa PIN on your phone to complete the payment...</p>
               </div>
               <div className="w-full bg-slate-800/50 p-4 rounded-2xl border border-slate-700">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Transaction Ref:</span>
                  <p className="font-orbitron text-white text-xs mt-1">SAY_AVI_{Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
               </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Phone Input */}
              <div className="space-y-2">
                <label className="text-slate-500 text-[10px] font-black uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Phone size={12} />
                  M-Pesa Phone Number
                </label>
                <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">
                    +254
                  </div>
                  <input 
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))}
                    placeholder="712345678"
                    className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl py-4 pl-16 pr-6 text-lg font-bold text-white focus:border-[#49B549]/50 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Amount Input */}
              <div className="space-y-2">
                <label className="text-slate-500 text-[10px] font-black uppercase tracking-widest ml-1 flex items-center gap-2">
                  <DollarSign size={12} />
                  Transaction Amount (KES)
                </label>
                <input 
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl py-5 px-6 text-3xl font-black font-orbitron text-white focus:border-[#49B549]/50 outline-none transition-all placeholder:text-slate-800"
                />
              </div>

              {/* Quick Select */}
              <div className="grid grid-cols-4 gap-2">
                {quickAmounts.map(val => (
                  <button 
                    key={val}
                    onClick={() => setAmount(val.toString())}
                    className="bg-slate-800/50 hover:bg-slate-800 py-3 rounded-xl text-[10px] font-black text-slate-400 hover:text-white transition-all"
                  >
                    {val}
                  </button>
                ))}
              </div>

              {/* Summary */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/50 flex justify-between items-center">
                 <div className="flex flex-col">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Available Wallet</span>
                    <span className="text-lg font-black font-orbitron text-white">{balance.toFixed(2)} KES</span>
                 </div>
                 <div className="text-right">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Carrier</span>
                    <p className="text-xs font-bold text-[#49B549]">Safaricom M-Pesa</p>
                 </div>
              </div>

              {/* Action Button */}
              <button 
                disabled={status === 'sending' || !amount || !phone || (activeTab === 'withdraw' && parseFloat(amount) > balance)}
                onClick={handleAction}
                className={`w-full py-6 rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-2xl transition-all transform active:scale-[0.98] flex items-center justify-center gap-3 ${
                  activeTab === 'deposit' 
                    ? 'bg-[#49B549] hover:bg-[#3e9a3e] text-white shadow-emerald-900/30' 
                    : 'bg-red-600 hover:bg-red-500 text-white shadow-red-900/30'
                } disabled:opacity-30 disabled:cursor-not-allowed`}
              >
                {status === 'sending' ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    {activeTab === 'deposit' ? 'Initiate Deposit' : 'Request Withdrawal'}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
        
        <div className="px-8 py-5 bg-slate-950/50 border-t border-slate-800/50 flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
             <ShieldCheck size={14} className="text-[#49B549]" />
             <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">SSL Secured Payment Gateway</span>
          </div>
          <p className="text-[8px] text-slate-700 font-bold uppercase text-center px-4 leading-relaxed">
            Transactions are processed instantly via Safaricom STK Push technology. Ensure you have sufficient M-Pesa balance.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TransactionModal;
