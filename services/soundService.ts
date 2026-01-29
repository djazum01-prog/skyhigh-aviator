
class SoundService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isEnabled: boolean = true;
  private volume: number = 0.5;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
      this.updateMasterGain();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  updateSettings(enabled: boolean, volume: number) {
    this.isEnabled = enabled;
    this.volume = volume;
    if (this.masterGain) {
      this.updateMasterGain();
    }
  }

  private updateMasterGain() {
    if (this.masterGain && this.ctx) {
      const targetGain = this.isEnabled ? this.volume : 0;
      this.masterGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.05);
    }
  }

  private createGain(start: number, duration: number) {
    const gain = this.ctx!.createGain();
    gain.gain.setValueAtTime(start, this.ctx!.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx!.currentTime + duration);
    return gain;
  }

  playBet() {
    if (!this.isEnabled) return;
    this.init();
    const osc = this.ctx!.createOscillator();
    const gain = this.createGain(0.1, 0.1);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, this.ctx!.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, this.ctx!.currentTime + 0.1);
    
    osc.connect(gain);
    gain.connect(this.masterGain!);
    
    osc.start();
    osc.stop(this.ctx!.currentTime + 0.1);
  }

  playTakeOff() {
    if (!this.isEnabled) return;
    this.init();
    const osc = this.ctx!.createOscillator();
    const gain = this.ctx!.createGain();
    
    gain.gain.setValueAtTime(0, this.ctx!.currentTime);
    gain.gain.linearRampToValueAtTime(0.1, this.ctx!.currentTime + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx!.currentTime + 2);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, this.ctx!.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, this.ctx!.currentTime + 2);
    
    osc.connect(gain);
    gain.connect(this.masterGain!);
    
    osc.start();
    osc.stop(this.ctx!.currentTime + 2);
  }

  playCashOut() {
    if (!this.isEnabled) return;
    this.init();
    const osc1 = this.ctx!.createOscillator();
    const osc2 = this.ctx!.createOscillator();
    const gain = this.createGain(0.1, 0.5);

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(523.25, this.ctx!.currentTime); // C5
    osc1.frequency.setValueAtTime(659.25, this.ctx!.currentTime + 0.1); // E5
    
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(783.99, this.ctx!.currentTime + 0.2); // G5

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain!);

    osc1.start();
    osc2.start(this.ctx!.currentTime + 0.1);
    osc1.stop(this.ctx!.currentTime + 0.5);
    osc2.stop(this.ctx!.currentTime + 0.5);
  }

  playCrash() {
    if (!this.isEnabled) return;
    this.init();
    const bufferSize = this.ctx!.sampleRate * 0.5;
    const buffer = this.ctx!.createBuffer(1, bufferSize, this.ctx!.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx!.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx!.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, this.ctx!.currentTime);
    filter.frequency.exponentialRampToValueAtTime(40, this.ctx!.currentTime + 0.5);

    const gain = this.createGain(0.3, 0.5);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);

    noise.start();
    noise.stop(this.ctx!.currentTime + 0.5);
  }
}

export const soundService = new SoundService();
