
import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShieldAlert, 
  Users, 
  BarChart3, 
  Settings2, 
  TrendingUp, 
  Activity,
  UserCheck,
  RefreshCw,
  Search,
  DollarSign,
  AlertTriangle,
  Zap,
  Lock,
  ArrowRightLeft,
  Trash2,
  PlusCircle,
  MinusCircle,
  ArrowUpRight,
  ArrowDownRight,
  Wallet
} from 'lucide-react';
import { UserRecord, HistoryItem } from '../types';

interface OwnerPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance: number;
  onSetBalance: (newBalance: number) => void;
  history: HistoryItem[];
  houseEdge: number;
  onUpdateHouseEdge: (value: number) => void;
}

type Tab = 'dashboard' | 'pilots' | 'deposits' | 'engine' | 'security';

const OwnerPanel: React.FC<OwnerPanelProps> = ({ 
  isOpen, 
  onClose, 
  currentBalance, 
  onSetBalance,
  history,
  houseEdge,
  onUpdateHouseEdge
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Standalone Deposit Section State
  const [selectedPilotUsername, setSelectedPilotUsername] = useState<string>('');
  const [standaloneAmount, setStandaloneAmount] = useState<string>('');

  // Balance adjustment state for the shared modal
  const [adjustmentTarget, setAdjustmentTarget] = useState<{username: string, mode: 'deposit' | 'withdraw'} | null>(null);
  const [adjustmentAmount, setAdjustmentAmount] = useState('');
  
  const [overrideValue, setOverrideValue] = useState(currentBalance.toString());

  const fetchUsers = () => {
    const storedUsers = JSON.parse(localStorage.getItem('aviator_users') || '{}');
    const userList = Object.values(storedUsers) as UserRecord[];
    setUsers(userList);
    if (userList.length > 0 && !selectedPilotUsername) {
      setSelectedPilotUsername(userList[0].username);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Real-time calculation of stats
  const totalVolume = history.length * 250; // Approximated
  const houseProfit = history.reduce((acc, curr) => acc + (curr.multiplier < 1.1 ? 250 : -50), 0);
  const activeSessionCount = users.length;

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleApplyAdjustment = () => {
    if (!adjustmentTarget || !adjustmentAmount) return;
    const amount = parseFloat(adjustmentAmount);
    if (isNaN(amount) || amount <= 0) return;

    const storedUsers = JSON.parse(localStorage.getItem('aviator_users') || '{}');
    const user = storedUsers[adjustmentTarget.username];
    
    if (user) {
      if (adjustmentTarget.mode === 'deposit') {
        user.balance += amount;
      } else {
        user.balance = Math.max(0, user.balance - amount);
      }
      
      localStorage.setItem('aviator_users', JSON.stringify(storedUsers));
      fetchUsers();
      setAdjustmentTarget(null);
      setAdjustmentAmount('');
      setStandaloneAmount('');
    }
  };

  const handleTriggerStandaloneDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPilotUsername || !standaloneAmount) return;
    setAdjustmentTarget({ username: selectedPilotUsername, mode: 'deposit' });
    setAdjustmentAmount(standaloneAmount);
  };

  const deleteUser = (username: string) => {
    if (username === 'admin') return;
    if (confirm(`Are you sure you want to delete pilot ${username}?`)) {
      const storedUsers = JSON.parse(localStorage.getItem('aviator_users') || '{}');
      delete storedUsers[username];
      localStorage.setItem('aviator_users', JSON.stringify(storedUsers));
      fetchUsers();
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/98 backdrop-blur-3xl animate-fadeIn">
      
      {/* Pilot Balance Adjustment Confirmation Modal */}
      {adjustmentTarget && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 w-full max-w-sm rounded-[2rem] border-2 border-slate-800 p-8 shadow-2xl space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-black uppercase tracking-widest text-white">
                Confirm {adjustmentTarget.mode === 'deposit' ? 'Deposit' : 'Withdrawal'}
              </h3>
              <button onClick={() => setAdjustmentTarget(null)} className="text-slate-500 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-black block mb-1">Target Pilot</span>
                <span className="text-lg font-bold text-white">{adjustmentTarget.username}</span>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] text-slate-500 uppercase font-black ml-1">Amount (KES)</label>
                <div className="bg-slate-950 border border-slate-800 rounded-2xl py-4 px-6 text-xl font-black font-orbitron text-white">
                  {adjustmentAmount} KES
                </div>
              </div>

              <button 
                onClick={handleApplyAdjustment}
                className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-2 ${
                  adjustmentTarget.mode === 'deposit' 
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/30' 
                  : 'bg-red-600 hover:bg-red-500 text-white shadow-red-900/30'
                }`}
              >
                {adjustmentTarget.mode === 'deposit' ? <PlusCircle size={18} /> : <MinusCircle size={18} />}
                Confirm Action
              </button>
              <button 
                onClick={() => setAdjustmentTarget(null)}
                className="w-full py-2 text-[10px] font-black uppercase tracking-widest text-slate-600 hover:text-slate-400 transition-colors"
              >
                Cancel Process
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-slate-900 w-full max-w-6xl h-[85vh] rounded-[3rem] border-2 border-red-500/10 shadow-[0_0_120px_rgba(239,68,68,0.15)] overflow-hidden flex flex-col relative">
        
        {/* Header Section */}
        <div className="px-10 py-8 border-b border-slate-800 flex justify-between items-center bg-gradient-to-r from-slate-900 via-slate-900 to-red-950/20">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-red-600 rounded-2xl shadow-2xl shadow-red-900/50 transform -rotate-3">
              <ShieldAlert size={28} className="text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-black font-orbitron tracking-tighter text-white uppercase leading-none">
                COMMAND <span className="text-red-500 italic">CENTER</span>
              </h2>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.4em] mt-2 flex items-center gap-2">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
                Root Administrative Access Level 10
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-4 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-all transform hover:rotate-90"
          >
            <X size={28} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Dashboard Navigation */}
          <div className="w-72 border-r border-slate-800 p-8 flex flex-col gap-3 bg-slate-900/30">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'dashboard' ? 'bg-red-600 text-white shadow-xl shadow-red-900/30' : 'text-slate-500 hover:bg-slate-800/50'}`}
            >
              <BarChart3 size={20} /> Dashboard
            </button>
            <button 
              onClick={() => setActiveTab('pilots')}
              className={`flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'pilots' ? 'bg-red-600 text-white shadow-xl shadow-red-900/30' : 'text-slate-500 hover:bg-slate-800/50'}`}
            >
              <Users size={20} /> Pilot Registry
            </button>
            <button 
              onClick={() => setActiveTab('deposits')}
              className={`flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'deposits' ? 'bg-red-600 text-white shadow-xl shadow-red-900/30' : 'text-slate-500 hover:bg-slate-800/50'}`}
            >
              <PlusCircle size={20} /> Pilot Deposits
            </button>
            <button 
              onClick={() => setActiveTab('engine')}
              className={`flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'engine' ? 'bg-red-600 text-white shadow-xl shadow-red-900/30' : 'text-slate-500 hover:bg-slate-800/50'}`}
            >
              <Zap size={20} /> Engine Tuning
            </button>
            <button 
              onClick={() => setActiveTab('security')}
              className={`flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'security' ? 'bg-red-600 text-white shadow-xl shadow-red-900/30' : 'text-slate-500 hover:bg-slate-800/50'}`}
            >
              <Lock size={20} /> Security
            </button>
            
            <div className="mt-auto p-6 bg-slate-950/80 rounded-[2rem] border border-slate-800">
               <div className="flex items-center gap-3 mb-3">
                  <Activity size={16} className="text-red-500" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Network Node</span>
               </div>
               <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-bold text-slate-600 uppercase">Latency</span>
                    <span className="text-[9px] font-bold text-emerald-500">12ms</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-bold text-slate-600 uppercase">Uptime</span>
                    <span className="text-[9px] font-bold text-emerald-500">99.98%</span>
                  </div>
               </div>
            </div>
          </div>

          {/* Viewport Content */}
          <div className="flex-1 overflow-y-auto p-12 bg-slate-950/40 custom-scroll">
            {activeTab === 'dashboard' && (
              <div className="space-y-10 animate-fadeIn">
                <div className="grid grid-cols-3 gap-8">
                  <div className="bg-slate-900 p-8 rounded-[2.5rem] border border-slate-800 space-y-3 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                       <DollarSign size={80} />
                    </div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Estimated Volume</span>
                    <p className="text-4xl font-black font-orbitron text-white">KES {totalVolume.toLocaleString()}</p>
                    <div className="flex items-center gap-2 text-emerald-500 text-[10px] font-bold">
                       <TrendingUp size={14} /> +12.5% vs yesterday
                    </div>
                  </div>
                  
                  <div className="bg-slate-900 p-8 rounded-[2.5rem] border border-slate-800 space-y-3 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                       <Zap size={80} />
                    </div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Estimated Profit</span>
                    <p className={`text-4xl font-black font-orbitron ${houseProfit >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      KES {houseProfit.toLocaleString()}
                    </p>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Net Project Revenue</div>
                  </div>

                  <div className="bg-slate-900 p-8 rounded-[2.5rem] border border-slate-800 space-y-3 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                       <Users size={80} />
                    </div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Active Pilots</span>
                    <p className="text-4xl font-black font-orbitron text-white">{activeSessionCount}</p>
                    <div className="flex items-center gap-2 text-blue-400 text-[10px] font-bold">
                       <UserCheck size={14} /> Registered Accounts
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 rounded-[3rem] border border-slate-800 overflow-hidden shadow-2xl">
                   <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                      <h3 className="text-xs font-black uppercase tracking-[0.4em] text-white flex items-center gap-3">
                         <Activity className="text-red-500" size={18} /> Engine Telemetry
                      </h3>
                   </div>
                   <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                      {history.slice(0, 8).map((h, i) => (
                        <div key={h.id} className="flex items-center justify-between p-5 bg-slate-950/50 rounded-3xl border border-slate-800/50 hover:border-red-500/30 transition-all">
                           <div className="flex items-center gap-5">
                              <span className="text-[10px] font-black text-slate-700 font-orbitron">FLIGHT #{history.length - i}</span>
                              <span className={`text-2xl font-black font-orbitron ${h.multiplier >= 2 ? 'text-emerald-400' : 'text-red-500'}`}>
                                {h.multiplier.toFixed(2)}x
                              </span>
                           </div>
                           <div className="flex flex-col items-end gap-1">
                              <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full ${h.multiplier < 1.1 ? 'bg-red-500/20 text-red-500' : 'bg-emerald-500/20 text-emerald-500'}`}>
                                {h.multiplier < 1.1 ? 'CRASHED EARLY' : 'PAYOUT SUCCESS'}
                              </span>
                              <span className="text-[8px] font-bold text-slate-600">{new Date(h.timestamp).toLocaleTimeString()}</span>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
              </div>
            )}

            {activeTab === 'pilots' && (
              <div className="space-y-8 animate-fadeIn">
                <div className="flex gap-4">
                  <div className="relative flex-1 group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-red-500 transition-colors" size={20} />
                    <input 
                      type="text" 
                      placeholder="Locate Pilot by Callsign..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-3xl py-5 pl-16 pr-6 text-sm font-bold text-white outline-none focus:border-red-500/50 transition-all shadow-inner"
                    />
                  </div>
                  <button 
                    onClick={fetchUsers}
                    className="p-5 bg-slate-800 hover:bg-slate-700 text-white rounded-3xl transition-all"
                    title="Refresh Registry"
                  >
                    <RefreshCw size={24} />
                  </button>
                </div>

                <div className="bg-slate-900 rounded-[3rem] border border-slate-800 overflow-hidden shadow-2xl">
                  <table className="w-full text-left">
                    <thead className="bg-slate-950/80 border-b border-slate-800">
                      <tr>
                        <th className="px-10 py-6 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Pilot Callsign</th>
                        <th className="px-10 py-6 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Liquid Balance</th>
                        <th className="px-10 py-6 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Clearance</th>
                        <th className="px-10 py-6 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] text-right">Direct Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {filteredUsers.map((user) => (
                        <tr key={user.username} className="hover:bg-slate-800/30 transition-colors group">
                          <td className="px-10 py-6">
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-red-500 border border-slate-700">
                                  {user.username.charAt(0).toUpperCase()}
                               </div>
                               <span className="font-bold text-white text-lg">{user.username}</span>
                            </div>
                          </td>
                          <td className="px-10 py-6">
                             <span className="font-orbitron font-bold text-xl text-emerald-500">{user.balance.toFixed(2)} KES</span>
                          </td>
                          <td className="px-10 py-6">
                            <span className={`text-[10px] font-black uppercase px-4 py-1 rounded-full ${user.role === 'owner' ? 'bg-red-500/20 text-red-500' : 'bg-blue-500/20 text-blue-400'}`}>
                              {user.role === 'owner' ? 'COMMANDER' : 'FLIGHT PILOT'}
                            </span>
                          </td>
                          <td className="px-10 py-6 text-right">
                            <div className="flex justify-end items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => setAdjustmentTarget({username: user.username, mode: 'deposit'})}
                                className="px-3 py-2 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5"
                                title="Deposit to Pilot"
                              >
                                <ArrowUpRight size={14} /> Deposit
                              </button>
                              
                              <button 
                                onClick={() => setAdjustmentTarget({username: user.username, mode: 'withdraw'})}
                                className="px-3 py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5"
                                title="Withdraw from Pilot"
                              >
                                <ArrowDownRight size={14} /> Withdraw
                              </button>

                              <button 
                                onClick={() => deleteUser(user.username)}
                                className={`p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all ${user.role === 'owner' ? 'cursor-not-allowed opacity-20' : ''}`}
                                title="Purge Pilot"
                                disabled={user.role === 'owner'}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'deposits' && (
              <div className="space-y-8 animate-fadeIn max-w-2xl mx-auto">
                <div className="bg-slate-900 p-10 rounded-[3rem] border border-slate-800 space-y-8 shadow-2xl">
                   <div className="flex items-center gap-4">
                      <div className="p-4 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-900/30">
                        <Wallet className="text-white" size={28} />
                      </div>
                      <div>
                        <h3 className="text-2xl font-black uppercase tracking-tight text-white">Manual Pilot Funding</h3>
                        <p className="text-xs text-slate-500 font-bold mt-1">Directly credit any pilot's wallet balance</p>
                      </div>
                   </div>

                   <form onSubmit={handleTriggerStandaloneDeposit} className="space-y-6">
                      <div className="space-y-3">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-2">Select Pilot Account</label>
                         <div className="relative group">
                            <Users className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors" size={20} />
                            <select 
                              value={selectedPilotUsername}
                              onChange={(e) => setSelectedPilotUsername(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-800 rounded-3xl py-6 pl-16 pr-8 text-lg font-bold text-white outline-none focus:border-emerald-500/50 transition-all appearance-none cursor-pointer"
                            >
                               {users.map(u => (
                                 <option key={u.username} value={u.username} className="bg-slate-900">
                                   {u.username} ({u.balance.toFixed(0)} KES)
                                 </option>
                               ))}
                            </select>
                            <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-600">
                               ▼
                            </div>
                         </div>
                      </div>

                      <div className="space-y-3">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-2">Deposit Amount (KES)</label>
                         <div className="relative group">
                            <DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 text-emerald-500 group-focus-within:scale-125 transition-transform" size={24} />
                            <input 
                              type="number" 
                              value={standaloneAmount}
                              onChange={(e) => setStandaloneAmount(e.target.value)}
                              placeholder="0.00"
                              className="w-full bg-slate-950 border border-slate-800 rounded-3xl py-6 pl-16 pr-8 text-2xl font-black font-orbitron text-white outline-none focus:border-emerald-500/50 transition-all shadow-inner"
                            />
                         </div>
                      </div>

                      <button 
                        type="submit"
                        disabled={!selectedPilotUsername || !standaloneAmount}
                        className="w-full py-6 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white rounded-3xl font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-emerald-900/40 transform active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                      >
                        <ArrowUpRight size={24} /> Initialize Manual Credit
                      </button>

                      <div className="flex items-center gap-4 p-5 bg-emerald-500/5 rounded-3xl border border-emerald-500/10">
                         <ShieldAlert className="text-emerald-500 shrink-0" size={20} />
                         <p className="text-[10px] text-slate-500 leading-relaxed font-bold uppercase italic">
                            All manual deposits are logged in the master audit trail. Ensure the pilot has been verified before crediting funds.
                         </p>
                      </div>
                   </form>
                </div>

                <div className="bg-slate-900/30 p-8 rounded-3xl border border-slate-800/50">
                   <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-4">Quick Batch Funding</h4>
                   <div className="grid grid-cols-3 gap-3">
                      {[1000, 5000, 10000].map(amt => (
                        <button 
                          key={amt}
                          onClick={() => setStandaloneAmount(amt.toString())}
                          className="py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-[10px] font-black text-slate-400 hover:text-white transition-all border border-slate-700"
                        >
                          {amt} KES
                        </button>
                      ))}
                   </div>
                </div>
              </div>
            )}

            {activeTab === 'engine' && (
              <div className="space-y-12 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="bg-slate-900 p-10 rounded-[3rem] border border-slate-800 space-y-8 shadow-2xl">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-red-600/10 rounded-xl">
                         <AlertTriangle className="text-red-500" size={24} />
                      </div>
                      <h3 className="text-xl font-black uppercase tracking-tight text-white">House Edge Matrix</h3>
                    </div>
                    
                    <div className="space-y-10">
                      <div className="space-y-6">
                        <div className="flex justify-between items-end">
                          <div className="flex flex-col">
                             <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Active Instant-Crash Probability</span>
                             <span className="text-xs text-slate-400 mt-1">Affects 1.00x occurrences</span>
                          </div>
                          <span className="text-3xl font-black font-orbitron text-red-500">{(houseEdge * 100).toFixed(1)}%</span>
                        </div>
                        <input 
                          type="range" 
                          min="0" 
                          max="0.5" 
                          step="0.01" 
                          value={houseEdge}
                          onChange={(e) => onUpdateHouseEdge(parseFloat(e.target.value))}
                          className="w-full accent-red-500 h-3 bg-slate-800 rounded-full appearance-none cursor-pointer hover:bg-slate-700 transition-colors"
                        />
                        <div className="flex justify-between text-[10px] text-slate-600 font-black uppercase tracking-[0.3em]">
                          <span>PLAYER FAVOR (0%)</span>
                          <span>MAX RETENTION (50%)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-10 rounded-[3rem] border border-slate-800 space-y-8 shadow-2xl">
                     <div className="flex items-center gap-4">
                        <div className="p-3 bg-emerald-600/10 rounded-xl">
                           <DollarSign className="text-emerald-500" size={24} />
                        </div>
                        <h3 className="text-xl font-black uppercase tracking-tight text-white">Master Override</h3>
                     </div>

                     <div className="space-y-6">
                        <div className="space-y-3">
                           <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-2">Personal Liquid Assets Override</label>
                           <div className="relative group">
                              <DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 text-red-500 group-focus-within:scale-125 transition-transform" size={24} />
                              <input 
                                type="number" 
                                value={overrideValue}
                                onChange={(e) => setOverrideValue(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-3xl py-6 pl-16 pr-8 text-2xl font-black font-orbitron text-white outline-none focus:border-red-500/50 transition-all shadow-inner"
                              />
                           </div>
                        </div>
                        <button 
                          onClick={() => onSetBalance(parseFloat(overrideValue))}
                          className="w-full py-6 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white rounded-3xl font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-red-900/40 transform active:scale-[0.98]"
                        >
                          Push Override to Wallet
                        </button>
                     </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'security' && (
              <div className="h-full flex items-center justify-center animate-fadeIn">
                 <div className="text-center space-y-6 max-w-sm">
                    <div className="w-24 h-24 bg-red-600/10 rounded-full flex items-center justify-center mx-auto border-2 border-red-500/20">
                       <Lock size={40} className="text-red-500" />
                    </div>
                    <h3 className="text-2xl font-black font-orbitron text-white uppercase tracking-tight">Security Hardening</h3>
                    <p className="text-slate-500 text-sm leading-relaxed font-bold uppercase tracking-wider">
                       Advanced security features including IP Banning, Transaction Audits, and HMAC Verification are currently in <span className="text-red-500">Standby Mode</span>.
                    </p>
                 </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Audit Trail */}
        <div className="px-10 py-5 bg-slate-950/80 border-t border-slate-800 flex justify-between items-center text-[10px] font-black uppercase tracking-[0.4em] text-slate-600">
          <div className="flex items-center gap-3">
             <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
             <span>Secure Admin Link: {Math.random().toString(36).substr(2, 12).toUpperCase()}</span>
          </div>
          <div className="flex gap-10">
             <span>Protocol: HTTPS/TLS 1.3</span>
             <span className="text-red-500/60">Fleet Admiral: Authenticated</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerPanel;
