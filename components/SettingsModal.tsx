
import React from 'react';
import { X, Volume2, VolumeX, Monitor, Eye, EyeOff, ShieldCheck, Headphones } from 'lucide-react';
import { GameSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (settings: GameSettings) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, onUpdateSettings }) => {
  if (!isOpen) return null;

  const toggleSound = () => {
    onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled });
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateSettings({ ...settings, masterVolume: parseFloat(e.target.value) });
  };

  const toggleAnimations = () => {
    onUpdateSettings({ ...settings, animationsEnabled: !settings.animationsEnabled });
  };

  const toggleLiveFeed = () => {
    onUpdateSettings({ ...settings, showLiveFeed: !settings.showLiveFeed });
  };

  return (
    <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 w-full max-w-md rounded-[2.5rem] border border-slate-800 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden relative">
        
        {/* Header */}
        <div className="px-8 pt-8 pb-4 flex justify-between items-center">
          <h2 className="text-xl font-black font-orbitron tracking-tighter text-white uppercase">
            Game <span className="text-red-500">Settings</span>
          </h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8 space-y-8">
          {/* Audio Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 px-1">
              <Headphones size={14} className="text-red-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Audio Configuration</span>
            </div>
            
            <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800/50 space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white">Sound Effects</span>
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">In-game events</span>
                </div>
                <button 
                  onClick={toggleSound}
                  className={`w-12 h-6 rounded-full relative transition-colors ${settings.soundEnabled ? 'bg-red-500' : 'bg-slate-800'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.soundEnabled ? 'right-1' : 'left-1'}`} />
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-400">Master Volume</span>
                  <span className="text-xs font-orbitron text-white">{Math.round(settings.masterVolume * 100)}%</span>
                </div>
                <div className="flex items-center gap-4">
                  {settings.masterVolume === 0 ? <VolumeX size={18} className="text-slate-600" /> : <Volume2 size={18} className="text-slate-400" />}
                  <input 
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={settings.masterVolume}
                    onChange={handleVolumeChange}
                    className="flex-1 accent-red-500 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Visuals Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 px-1">
              <Monitor size={14} className="text-red-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Visual Experience</span>
            </div>
            
            <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800/50 space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white">Animations</span>
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Visual trail & particles</span>
                </div>
                <button 
                  onClick={toggleAnimations}
                  className={`w-12 h-6 rounded-full relative transition-colors ${settings.animationsEnabled ? 'bg-red-500' : 'bg-slate-800'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.animationsEnabled ? 'right-1' : 'left-1'}`} />
                </button>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white">Live History Feed</span>
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Show real-time events</span>
                </div>
                <button 
                  onClick={toggleLiveFeed}
                  className={`w-12 h-6 rounded-full relative transition-colors ${settings.showLiveFeed ? 'bg-red-500' : 'bg-slate-800'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.showLiveFeed ? 'right-1' : 'left-1'}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Info */}
          <div className="pt-2 flex flex-col items-center gap-4">
            <div className="flex items-center gap-2 bg-slate-950/80 px-4 py-2 rounded-xl border border-slate-800/50">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Provably Fair Encryption: Active</span>
            </div>
            <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest text-center px-8 leading-relaxed">
              Your preferences are saved locally to your browser and will persist between sessions.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-slate-950/50 border-t border-slate-800/50 flex justify-center">
          <button 
            onClick={onClose}
            className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] transition-all"
          >
            Save & Exit
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
