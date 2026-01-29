
import React, { useState } from 'react';
import { Trophy, Lock, User, ArrowRight, Loader2, ShieldCheck } from 'lucide-react';
import { User as UserType } from '../types';
import { INITIAL_BALANCE } from '../constants';

interface AuthScreenProps {
  onLogin: (user: UserType) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');

    // Simulate network delay
    setTimeout(() => {
      const users = JSON.parse(localStorage.getItem('aviator_users') || '{}');
      
      // Default Admin/Owner check
      if (username.toLowerCase() === 'admin' && password === 'skyhigh') {
         if (!users['admin']) {
            users['admin'] = {
               username: 'admin',
               password: 'skyhigh',
               balance: 1000000,
               history: [],
               role: 'owner'
            };
            localStorage.setItem('aviator_users', JSON.stringify(users));
         }
         onLogin({
            username: 'admin',
            balance: users['admin'].balance,
            history: users['admin'].history || [],
            role: 'owner'
         });
         setLoading(false);
         return;
      }

      if (isLogin) {
        if (users[username] && users[username].password === password) {
          onLogin({
            username,
            balance: users[username].balance,
            history: users[username].history || [],
            role: users[username].role || 'pilot'
          });
        } else {
          setError('Invalid username or password');
        }
      } else {
        if (users[username]) {
          setError('User already exists');
        } else {
          const newUser = {
            username,
            password,
            balance: INITIAL_BALANCE,
            history: [],
            role: 'pilot'
          };
          users[username] = newUser;
          localStorage.setItem('aviator_users', JSON.stringify(users));
          onLogin({
            username,
            balance: INITIAL_BALANCE,
            history: [],
            role: 'pilot'
          });
        }
      }
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 blur-[120px] rounded-full" />
      
      <div className="w-full max-w-md z-10">
        <div className="flex flex-col items-center mb-10 space-y-4">
          <div className="w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-red-900/40 transform rotate-3">
            <Trophy className="text-white" size={32} />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-black font-orbitron tracking-tighter text-white">SKYHIGH <span className="text-red-500 italic">AVIATOR</span></h1>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Command your destiny</p>
          </div>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-xl p-8 rounded-[2.5rem] border border-slate-800 shadow-2xl">
          <h2 className="text-xl font-black font-orbitron text-white mb-6 uppercase tracking-tight flex items-center gap-2">
            {isLogin ? 'Pilot Login' : 'Create Account'}
            {username.toLowerCase() === 'admin' && <ShieldCheck className="text-red-500 animate-pulse" size={20} />}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Username</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-white transition-colors">
                  <User size={18} />
                </div>
                <input 
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-700 outline-none focus:border-red-500/50 transition-all font-bold"
                  placeholder="e.g. Maverick88"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Secure Password</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-white transition-colors">
                  <Lock size={18} />
                </div>
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-700 outline-none focus:border-red-500/50 transition-all font-bold"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs font-bold text-red-500 text-center animate-pulse">{error}</p>
            )}

            <button 
              disabled={loading}
              className="w-full py-5 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl shadow-red-900/20 transition-all flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  {isLogin ? 'Engage Engines' : 'Join Fleet'}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-800 text-center">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-xs font-bold text-slate-500 hover:text-white transition-colors"
            >
              {isLogin ? "Don't have wings yet? Sign up here" : "Already a pilot? Sign in to your hangar"}
            </button>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-[9px] text-slate-700 font-bold uppercase tracking-[0.3em]">Secure Flight Control System v4.2</p>
          <p className="text-[9px] text-slate-800 font-bold mt-2">Owner Login: admin / skyhigh</p>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
