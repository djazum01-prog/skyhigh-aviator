
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameStatus, HistoryItem, AIAdvice, AutoBetConfig, GameSettings, User as UserType } from './types';
import { INITIAL_BALANCE, HOUSE_EDGE } from './constants';
import GameCanvas from './components/GameCanvas';
import BettingPanel from './components/BettingPanel';
import HistoryBar from './components/HistoryBar';
import TransactionModal from './components/TransactionModal';
import SettingsModal from './components/SettingsModal';
import AuthScreen from './components/AuthScreen';
import OwnerPanel from './components/OwnerPanel';
import { getAIAdvice } from './services/geminiService';
import { soundService } from './services/soundService';
import { 
  BrainCircuit, 
  Wallet, 
  Trophy, 
  Info, 
  Settings, 
  MessageSquare, 
  LogOut, 
  User as UserIcon, 
  ShieldAlert, 
  Facebook, 
  Phone
} from 'lucide-react';

const STORAGE_KEY_SETTINGS = 'skyhigh_aviator_settings';
const SESSION_KEY = 'aviator_session';

const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  masterVolume: 0.5,
  animationsEnabled: true,
  showLiveFeed: true
};

const App: React.FC = () => {
  const [user, setUser] = useState<UserType | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [multiplier, setMultiplier] = useState<number>(1.00);
  const [currentBet, setCurrentBet] = useState<number>(0);
  const [autoCashOutAt, setAutoCashOutAt] = useState<number | undefined>();
  const [hasCashedOut, setHasCashedOut] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [aiAdvice, setAIAdvice] = useState<AIAdvice | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState<boolean>(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState<boolean>(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);
  const [isOwnerPanelOpen, setIsOwnerPanelOpen] = useState<boolean>(false);
  
  // Game Configuration State (for the Back Office)
  const [houseEdge, setHouseEdge] = useState<number>(HOUSE_EDGE);

  const [settings, setSettings] = useState<GameSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [autoBetConfig, setAutoBetConfig] = useState<AutoBetConfig>({
    enabled: false,
    baseAmount: 10,
    rounds: 0
  });
  const [autoBetStartBalance, setAutoBetStartBalance] = useState<number>(INITIAL_BALANCE);

  const multiplierRef = useRef<number>(1.00);
  const statusRef = useRef<GameStatus>(GameStatus.IDLE);
  const crashPointRef = useRef<number>(1.00);

  useEffect(() => {
    const savedSession = localStorage.getItem(SESSION_KEY);
    if (savedSession) {
      const users = JSON.parse(localStorage.getItem('aviator_users') || '{}');
      const userData = users[savedSession];
      if (userData) {
        setUser({
          username: savedSession,
          balance: userData.balance,
          history: userData.history || [],
          role: userData.role || 'pilot'
        });
        setBalance(userData.balance);
        setHistory(userData.history || []);
      }
    }
  }, []);

  useEffect(() => {
    if (user) {
      const users = JSON.parse(localStorage.getItem('aviator_users') || '{}');
      if (users[user.username]) {
        users[user.username].balance = balance;
        users[user.username].history = history;
        localStorage.setItem('aviator_users', JSON.stringify(users));
      }
    }
  }, [balance, history, user]);

  useEffect(() => {
    soundService.updateSettings(settings.soundEnabled, settings.masterVolume);
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  }, [settings]);

  const generateCrashPoint = useCallback(() => {
    // Uses the houseEdge from state, which can be adjusted in the Back Office
    if (Math.random() < houseEdge) return 1.00;
    const random = Math.random();
    const point = 1 / (1 - random);
    return Math.min(1000000, point);
  }, [houseEdge]);

  const startNextRound = useCallback(() => {
    setStatus(GameStatus.FLYING);
    statusRef.current = GameStatus.FLYING;
    setMultiplier(1.00);
    multiplierRef.current = 1.00;
    setHasCashedOut(false);
    crashPointRef.current = generateCrashPoint();
    
    soundService.playTakeOff();

    const startTime = Date.now();
    const interval = setInterval(() => {
      if (statusRef.current !== GameStatus.FLYING) {
        clearInterval(interval);
        return;
      }

      const elapsed = (Date.now() - startTime) / 1000;
      const nextMultiplier = Math.pow(Math.E, 0.1 * elapsed);
      
      if (nextMultiplier >= crashPointRef.current) {
        handleCrash(crashPointRef.current);
        clearInterval(interval);
      } else {
        setMultiplier(nextMultiplier);
        multiplierRef.current = nextMultiplier;
      }
    }, 50);

    return () => clearInterval(interval);
  }, [generateCrashPoint]);

  useEffect(() => {
    if (status === GameStatus.FLYING && !hasCashedOut && autoCashOutAt && multiplier >= autoCashOutAt) {
      handleCashOut();
    }
  }, [multiplier, status, autoCashOutAt, hasCashedOut]);

  const handleCrash = (finalMultiplier: number) => {
    setStatus(GameStatus.CRASHED);
    statusRef.current = GameStatus.CRASHED;
    setMultiplier(finalMultiplier);
    soundService.playCrash();
    
    const newItem: HistoryItem = {
      id: Math.random().toString(36).substr(2, 9),
      multiplier: finalMultiplier,
      timestamp: Date.now()
    };
    setHistory(prev => [newItem, ...prev].slice(0, 50));
    
    setCurrentBet(0);
    setAutoCashOutAt(undefined);
    refreshAIAdvice([newItem, ...history]);

    setTimeout(() => {
      setStatus(GameStatus.WAITING);
      statusRef.current = GameStatus.WAITING;

      setTimeout(() => {
        startNextRound();
      }, 3000);
    }, 4000);
  };

  const handlePlaceBet = (amount: number, auto?: number) => {
    if (balance >= amount && amount > 0) {
      setBalance(prev => prev - amount);
      setCurrentBet(amount);
      setAutoCashOutAt(auto);
      setHasCashedOut(false);
      soundService.playBet();
    } else if (balance < amount) {
      setIsTransactionModalOpen(true);
    }
  };

  const handleCashOut = () => {
    if (status === GameStatus.FLYING && currentBet > 0 && !hasCashedOut) {
      const winnings = currentBet * multiplier;
      setBalance(prev => prev + winnings);
      setHasCashedOut(true);
      soundService.playCashOut();
    }
  };

  useEffect(() => {
    if (status === GameStatus.WAITING && autoBetConfig.enabled) {
      const profitLoss = balance - autoBetStartBalance;
      
      let shouldStop = false;
      if (autoBetConfig.stopOnProfit && profitLoss >= autoBetConfig.stopOnProfit) shouldStop = true;
      if (autoBetConfig.stopOnLoss && Math.abs(profitLoss) >= autoBetConfig.stopOnLoss && profitLoss < 0) shouldStop = true;
      if (autoBetConfig.rounds > 0 && autoBetConfig.rounds <= 0) shouldStop = true;

      if (shouldStop) {
        setAutoBetConfig(prev => ({ ...prev, enabled: false }));
        return;
      }

      if (balance >= autoBetConfig.baseAmount) {
        handlePlaceBet(autoBetConfig.baseAmount, autoBetConfig.autoCashOut);
        
        if (autoBetConfig.rounds > 0) {
          setAutoBetConfig(prev => ({ 
            ...prev, 
            rounds: prev.rounds - 1,
            enabled: prev.rounds - 1 > 0 
          }));
        }
      } else {
        setAutoBetConfig(prev => ({ ...prev, enabled: false }));
      }
    }
  }, [status, autoBetConfig.enabled, balance, autoBetStartBalance, autoBetConfig]);

  const handleUpdateAutoBet = (config: AutoBetConfig) => {
    if (config.enabled && !autoBetConfig.enabled) {
      setAutoBetStartBalance(balance);
    }
    setAutoBetConfig(config);
  };

  const handleUpdateBalance = (amount: number) => {
    setBalance(prev => prev + amount);
    if (amount > 0) soundService.playCashOut();
  };

  const handleOverrideBalance = (newBalance: number) => {
    setBalance(newBalance);
    soundService.playCashOut();
  };

  const handleUpdateSettings = (newSettings: GameSettings) => {
    setSettings(newSettings);
  };

  const refreshAIAdvice = async (currentHistory: HistoryItem[]) => {
    setIsLoadingAI(true);
    const advice = await getAIAdvice(currentHistory);
    setAIAdvice(advice);
    setIsLoadingAI(false);
  };

  const handleLogin = (newUser: UserType) => {
    setUser(newUser);
    setBalance(newUser.balance);
    setHistory(newUser.history);
    localStorage.setItem(SESSION_KEY, newUser.username);
    startNextRound();
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
    statusRef.current = GameStatus.IDLE;
    setStatus(GameStatus.IDLE);
  };

  useEffect(() => {
    if (user) {
      refreshAIAdvice(history);
    }
  }, [user]);

  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col items-center bg-slate-950 p-4 md:p-8">
      <TransactionModal 
        isOpen={isTransactionModalOpen} 
        onClose={() => setIsTransactionModalOpen(false)} 
        balance={balance}
        onUpdateBalance={handleUpdateBalance}
      />

      <SettingsModal 
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      {user.role === 'owner' && (
        <OwnerPanel 
          isOpen={isOwnerPanelOpen}
          onClose={() => setIsOwnerPanelOpen(false)}
          currentBalance={balance}
          onSetBalance={handleOverrideBalance}
          history={history}
          houseEdge={houseEdge}
          onUpdateHouseEdge={setHouseEdge}
        />
      )}

      <header className="w-full max-w-6xl flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-red-900/40">
            <Trophy className="text-white" size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-black font-orbitron tracking-tighter text-white">SKYHIGH <span className="text-red-500 italic">AVIATOR</span></h1>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Premium Flight Experience</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user.role === 'owner' && (
            <button 
              onClick={() => setIsOwnerPanelOpen(true)}
              className="p-3 bg-red-500 border border-red-600 rounded-2xl text-white hover:bg-red-400 transition-all shadow-lg active:scale-95 group relative"
              title="Back Office"
            >
              <ShieldAlert size={20} />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-ping" />
            </button>
          )}

          <div className="flex items-center gap-2 bg-slate-900/50 px-3 py-2 rounded-2xl border border-slate-800">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-red-500 border border-slate-700 ${user.role === 'owner' ? 'bg-red-500/10' : 'bg-slate-800'}`}>
              <UserIcon size={16} />
            </div>
            <div className="flex flex-col">
               <span className="text-[10px] font-black text-white uppercase tracking-wider leading-tight">{user.username}</span>
               <span className={`text-[8px] font-bold uppercase tracking-widest ${user.role === 'owner' ? 'text-red-500' : 'text-slate-500'}`}>
                  {user.role === 'owner' ? 'Fleet Admiral' : 'Pilot'}
               </span>
            </div>
            <button 
              onClick={handleLogout}
              className="ml-2 p-1.5 hover:bg-red-500/10 rounded-lg text-slate-500 hover:text-red-500 transition-colors"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>

          <button 
            onClick={() => setIsSettingsModalOpen(true)}
            className="p-3 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 hover:text-white hover:border-slate-700 transition-all shadow-lg active:scale-95"
            title="Game Settings"
          >
            <Settings size={20} />
          </button>

          <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 p-2 rounded-2xl shadow-inner">
             <div className="flex flex-col items-end px-4">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Personal Balance</span>
                <div className="flex items-center gap-2">
                  <Wallet className="text-[#49B549]" size={18} />
                  <span className="text-xl font-black text-white">{balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  <span className="text-xs text-[#49B549] font-bold">KES</span>
                </div>
             </div>
             <button 
              onClick={() => setIsTransactionModalOpen(true)}
              className="h-full bg-[#49B549] hover:bg-[#3e9a3e] px-6 rounded-xl font-bold transition-all shadow-lg shadow-emerald-900/20 active:scale-95"
             >
                DEPOSIT
             </button>
          </div>
        </div>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-6 order-2 lg:order-1">
          {balance < 10 && (
            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-3xl animate-pulse flex items-center gap-4">
               <ShieldAlert className="text-red-500 shrink-0" />
               <p className="text-[10px] font-black uppercase text-red-500 leading-tight">
                  Low Balance detected. Deposit via M-Pesa to continue flying.
               </p>
            </div>
          )}

          <div className="bg-slate-900/50 p-5 rounded-3xl border border-slate-800 shadow-xl">
             <div className="flex items-center gap-2 mb-4">
                <BrainCircuit className="text-purple-500" size={20} />
                <h3 className="font-bold text-sm uppercase tracking-widest">AI Strategy Assistant</h3>
             </div>
             
             {isLoadingAI ? (
                <div className="flex flex-col items-center py-8 gap-3">
                   <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                   <span className="text-xs text-slate-500 animate-pulse">Analyzing trends...</span>
                </div>
             ) : aiAdvice ? (
               <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-400">Risk Profile:</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      aiAdvice.riskLevel === 'High' ? 'bg-red-500/20 text-red-400' :
                      aiAdvice.riskLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {aiAdvice.riskLevel}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
                    <p className="text-sm text-slate-300 italic leading-snug">"{aiAdvice.strategy}"</p>
                  </div>
                  <div className="px-1">
                     <p className="text-[10px] text-slate-500 leading-tight">
                        <span className="text-purple-400 font-bold">Prediction:</span> {aiAdvice.prediction}
                     </p>
                  </div>
               </div>
             ) : (
                <p className="text-xs text-slate-500">History needed for analysis.</p>
             )}
          </div>

          {settings.showLiveFeed && (
            <div className="bg-slate-900/50 p-5 rounded-3xl border border-slate-800 shadow-xl max-h-[400px] overflow-hidden flex flex-col animate-fadeIn">
              <div className="flex items-center gap-2 mb-4 shrink-0">
                  <MessageSquare className="text-blue-500" size={20} />
                  <h3 className="font-bold text-sm uppercase tracking-widest">Live Feed</h3>
               </div>
               <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scroll">
                  {history.slice(0, 10).map((h, i) => (
                     <div key={h.id} className="flex items-center gap-2 animate-fadeIn">
                        <div className="w-6 h-6 rounded bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold shrink-0">{i+1}</div>
                        <p className="text-[11px] text-slate-400">Round ended at <span className={`font-black ${h.multiplier > 2 ? 'text-emerald-400' : 'text-rose-500'}`}>{h.multiplier.toFixed(2)}x</span></p>
                     </div>
                  ))}
               </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-3 space-y-6 order-1 lg:order-2">
          <HistoryBar history={history} />
          <GameCanvas status={status} multiplier={multiplier} animationsEnabled={settings.animationsEnabled} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <BettingPanel 
              balance={balance} 
              onPlaceBet={handlePlaceBet} 
              onCashOut={handleCashOut}
              status={status}
              currentBetAmount={currentBet}
              multiplier={multiplier}
              hasCashedOut={hasCashedOut}
              autoBetConfig={autoBetConfig}
              onUpdateAutoBet={handleUpdateAutoBet}
            />
            <div className="hidden md:block">
              <BettingPanel 
                balance={balance} 
                onPlaceBet={() => {}} 
                onCashOut={() => {}}
                status={status}
                currentBetAmount={0}
                multiplier={multiplier}
                hasCashedOut={false}
                autoBetConfig={{ enabled: false, baseAmount: 10, rounds: 0 }}
                onUpdateAutoBet={() => {}}
              />
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-6 items-start">
             <div className="flex-1 bg-slate-900/30 border border-slate-800/50 p-4 rounded-xl flex items-start gap-4">
                <Info className="text-slate-500 shrink-0" size={24} />
                <div>
                  <h4 className="text-xs font-black uppercase text-slate-400 mb-1">PROVABLY FAIR</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Our flight paths are determined by a secure random seed generated before each round.
                    The integrity of the game is verified through high-grade cryptographic standards.
                  </p>
                </div>
             </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-6xl mt-12 py-8 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center text-slate-600 text-[10px] uppercase tracking-widest font-bold">
         <div className="flex flex-col items-center md:items-start gap-2 mb-4 md:mb-0">
            <p>© 2024 SKYHIGH AVIATOR. PLAY RESPONSIBLY.</p>
            <div className="flex items-center gap-2 text-slate-500">
               <Phone size={12} className="text-red-500" />
               <span>Contact Support: 0741708476</span>
            </div>
         </div>
         
         <div className="flex flex-col items-center gap-4">
            <div className="flex gap-4">
               <a 
                href="https://wa.me/254741708476" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-10 h-10 bg-[#49B549]/10 rounded-full flex items-center justify-center text-[#49B549] hover:bg-[#49B549] hover:text-white transition-all transform hover:scale-110 shadow-lg shadow-[#49B549]/10"
                title="WhatsApp Support"
               >
                  <MessageSquare size={20} />
               </a>
               <a 
                href="https://www.facebook.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-10 h-10 bg-blue-600/10 rounded-full flex items-center justify-center text-blue-500 hover:bg-blue-600 hover:text-white transition-all transform hover:scale-110 shadow-lg shadow-blue-900/10"
                title="Facebook Community"
               >
                  <Facebook size={20} />
               </a>
            </div>
            <div className="flex gap-6">
              <a href="#" className="hover:text-slate-400">Terms</a>
              <a href="#" className="hover:text-slate-400">Privacy</a>
              <a href="#" className="hover:text-slate-400">Fairness</a>
            </div>
         </div>
      </footer>
    </div>
  );
};

export default App;
