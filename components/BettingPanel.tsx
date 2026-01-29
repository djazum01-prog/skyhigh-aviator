
import React, { useState, useEffect } from 'react';
import { GameStatus, AutoBetConfig } from '../types';
import { Play, Square, Settings2, RotateCcw } from 'lucide-react';

interface BettingPanelProps {
  balance: number;
  onPlaceBet: (amount: number, autoCashOut?: number) => void;
  onCashOut: () => void;
  status: GameStatus;
  currentBetAmount: number;
  multiplier: number;
  hasCashedOut: boolean;
  autoBetConfig: AutoBetConfig;
  onUpdateAutoBet: (config: AutoBetConfig) => void;
}

const BettingPanel: React.FC<BettingPanelProps> = ({ 
  balance, 
  onPlaceBet, 
  onCashOut, 
  status, 
  currentBetAmount,
  multiplier,
  hasCashedOut,
  autoBetConfig,
  onUpdateAutoBet
}) => {
  const [tab, setTab] = useState<'manual' | 'auto'>('manual');
  const [amount, setAmount] = useState<number>(10);
  const [autoCashOut, setAutoCashOut] = useState<string>('');
  
  // Auto-bet specific local state
  const [rounds, setRounds] = useState<string>('10');
  const [stopProfit, setStopProfit] = useState<string>('');
  const [stopLoss, setStopLoss] = useState<string>('');

  const isFlying = status === GameStatus.FLYING;
  const isBettingDisabled = status === GameStatus.FLYING || status === GameStatus.CRASHED;
  const canCashOut = isFlying && currentBetAmount > 0 && !hasCashedOut;

  const currentWinnings = currentBetAmount * multiplier;

  const toggleAutoBet = () => {
    if (autoBetConfig.enabled) {
      onUpdateAutoBet({ ...autoBetConfig, enabled: false });
    } else {
      onUpdateAutoBet({
        enabled: true,
        baseAmount: amount,
        autoCashOut: autoCashOut ? parseFloat(autoCashOut) : undefined,
        rounds: parseInt(rounds) || 0,
        stopOnProfit: stopProfit ? parseFloat(stopProfit) : undefined,
        stopOnLoss: stopLoss ? parseFloat(stopLoss) : undefined
      });
    }
  };

  return (
    <div className={`bg-slate-800 p-4 md:p-6 rounded-3xl border ${autoBetConfig.enabled ? 'border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.1)]' : 'border-slate-700'} shadow-xl transition-all duration-500`}>
      {/* Tab Switcher */}
      <div className="flex bg-slate-900/50 p-1 rounded-2xl mb-6 border border-slate-700/30">
        <button 
          onClick={() => setTab('manual')}
          className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${tab === 'manual' ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'}`}
        >
          Manual
        </button>
        <button 
          onClick={() => setTab('auto')}
          className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${tab === 'auto' ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'}`}
        >
          Auto
        </button>
      </div>

      <div className="space-y-4">
        {/* Bet Amount Input (Shared) */}
        <div className="space-y-2">
          <label className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] ml-1">Bet Amount</label>
          <div className="flex bg-slate-900 rounded-2xl p-1 border border-slate-700 focus-within:border-emerald-500 transition-colors">
            <button onClick={() => setAmount(prev => Math.max(1, prev - 10))} className="px-4 py-2 text-slate-400 hover:text-white">-</button>
            <input 
              type="number" 
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              disabled={autoBetConfig.enabled}
              className="w-full bg-transparent text-center font-black text-xl outline-none text-white disabled:opacity-50"
            />
            <button onClick={() => setAmount(prev => Math.min(balance, prev + 10))} className="px-4 py-2 text-slate-400 hover:text-white">+</button>
          </div>
        </div>

        {tab === 'manual' ? (
          <div className="space-y-4 animate-fadeIn">
            <div className="grid grid-cols-4 gap-2">
              {[10, 50, 100, 500].map(v => (
                <button 
                  key={v}
                  onClick={() => setAmount(v)}
                  className="bg-slate-700/50 hover:bg-slate-700 py-2 rounded-xl text-[10px] font-black text-slate-300 transition-colors"
                >
                  {v}
                </button>
              ))}
            </div>
            
            <div className="space-y-2">
              <label className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] ml-1">Auto Cash Out</label>
              <div className="flex bg-slate-900 rounded-2xl p-1 border border-slate-700 focus-within:border-emerald-500 transition-colors">
                 <input 
                  type="text" 
                  placeholder="None"
                  value={autoCashOut}
                  onChange={(e) => setAutoCashOut(e.target.value)}
                  className="w-full bg-transparent text-center font-black text-xl outline-none placeholder:text-slate-800 text-white"
                />
                <span className="px-4 py-2 text-slate-600 font-bold">x</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4 animate-fadeIn">
            {/* Auto Bet Configuration */}
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                  <label className="text-slate-500 text-[9px] font-black uppercase tracking-widest ml-1">Rounds</label>
                  <input 
                    type="number"
                    value={rounds}
                    onChange={(e) => setRounds(e.target.value)}
                    placeholder="∞"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 text-center font-bold text-sm text-white focus:border-emerald-500 outline-none"
                  />
               </div>
               <div className="space-y-2">
                  <label className="text-slate-500 text-[9px] font-black uppercase tracking-widest ml-1">Auto Cash Out</label>
                  <input 
                    type="number"
                    value={autoCashOut}
                    onChange={(e) => setAutoCashOut(e.target.value)}
                    placeholder="1.50x"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 text-center font-bold text-sm text-white focus:border-emerald-500 outline-none"
                  />
               </div>
            </div>

            <div className="space-y-3 bg-slate-900/40 p-4 rounded-2xl border border-slate-700/30">
               <div className="flex items-center gap-2 mb-1">
                  <Settings2 size={14} className="text-slate-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Stop Conditions</span>
               </div>
               <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <input 
                      type="number"
                      value={stopProfit}
                      onChange={(e) => setStopProfit(e.target.value)}
                      placeholder="Profit >"
                      className="w-full bg-slate-900/80 border border-slate-700/50 rounded-xl py-2 px-3 text-xs font-bold text-emerald-400 outline-none focus:border-emerald-500/50 placeholder:text-slate-700"
                    />
                  </div>
                  <div className="relative">
                    <input 
                      type="number"
                      value={stopLoss}
                      onChange={(e) => setStopLoss(e.target.value)}
                      placeholder="Loss >"
                      className="w-full bg-slate-900/80 border border-slate-700/50 rounded-xl py-2 px-3 text-xs font-bold text-red-400 outline-none focus:border-red-500/50 placeholder:text-slate-700"
                    />
                  </div>
               </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="mt-6 space-y-3">
        {canCashOut ? (
          <button 
            onClick={onCashOut}
            className="w-full py-6 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white rounded-[2rem] shadow-xl shadow-red-900/20 transform transition active:scale-95 group overflow-hidden relative"
          >
            <div className="text-[10px] font-black opacity-80 uppercase tracking-[0.2em] mb-1">Cash Out</div>
            <div className="text-3xl font-black font-orbitron">
              {currentWinnings.toFixed(2)}
            </div>
            <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12" />
          </button>
        ) : (
          <div className="flex flex-col gap-3">
             {tab === 'manual' ? (
                <button 
                  disabled={isBettingDisabled || balance < amount}
                  onClick={() => onPlaceBet(amount, autoCashOut ? parseFloat(autoCashOut) : undefined)}
                  className={`w-full py-6 rounded-[2rem] font-black text-xl uppercase tracking-[0.2em] shadow-xl transition-all transform active:scale-95 ${
                    isBettingDisabled || balance < amount 
                      ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                      : 'bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white shadow-emerald-900/20'
                  }`}
                >
                  {status === GameStatus.FLYING ? 'Wait Round' : 'Place Bet'}
                </button>
             ) : (
                <button 
                  onClick={toggleAutoBet}
                  className={`w-full py-6 rounded-[2rem] font-black text-xl uppercase tracking-[0.2em] shadow-xl transition-all transform active:scale-95 flex items-center justify-center gap-3 ${
                    autoBetConfig.enabled
                      ? 'bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-red-900/30'
                      : 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-indigo-900/30'
                  }`}
                >
                  {autoBetConfig.enabled ? (
                    <>
                      <Square size={20} fill="currentColor" />
                      Stop Auto
                    </>
                  ) : (
                    <>
                      <Play size={20} fill="currentColor" />
                      Auto Play
                    </>
                  )}
                </button>
             )}
          </div>
        )}
      </div>

      {currentBetAmount > 0 && isFlying && !hasCashedOut && (
        <div className="mt-4 flex justify-between items-center bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl animate-pulse">
          <span className="text-[10px] font-black uppercase text-emerald-500 tracking-widest">In Flight</span>
          <span className="text-sm font-black text-emerald-400 font-orbitron">${currentWinnings.toFixed(2)}</span>
        </div>
      )}

      {autoBetConfig.enabled && (
        <div className="mt-4 flex items-center justify-center gap-2 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400 font-black text-[10px] uppercase tracking-widest">
           <RotateCcw size={12} className="animate-spin" />
           Auto-Betting Active
           {autoBetConfig.rounds > 0 && <span className="ml-2 bg-indigo-500 text-white px-2 py-0.5 rounded-full">{autoBetConfig.rounds} left</span>}
        </div>
      )}
    </div>
  );
};

export default BettingPanel;
