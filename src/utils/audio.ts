// Audio & Speech Utilities for Prof. RK Sir Gemini AI Studio Voice

export type GeminiVoiceName = 'Fenrir' | 'Puck' | 'Charon' | 'Zephyr' | 'Kore' | 'Aoede';

class VoiceSynthesizer {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private audioCtx: AudioContext | null = null;
  private currentPcmSource: AudioBufferSourceNode | null = null;
  private isPcmPlaying: boolean = false;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  // Play High-Definition 24kHz PCM from Gemini AI Studio TTS with custom speed rate
  async playPcmBase64(
    base64: string,
    sampleRate = 24000,
    callbacks?: {
      rate?: number;
      onStart?: () => void;
      onEnd?: () => void;
      onError?: () => void;
    }
  ): Promise<void> {
    try {
      this.stop();
      const ctx = this.getAudioContext();
      const binaryString = atob(base64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Convert 16-bit PCM little endian to Float32 array
      const numSamples = Math.floor(len / 2);
      const float32Data = new Float32Array(numSamples);
      const dataView = new DataView(bytes.buffer);
      for (let i = 0; i < numSamples; i++) {
        const int16 = dataView.getInt16(i * 2, true);
        float32Data[i] = int16 / 32768.0;
      }

      const audioBuffer = ctx.createBuffer(1, numSamples, sampleRate);
      audioBuffer.copyToChannel(float32Data, 0);

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;

      // Voice playback rate (default natural 1.0x)
      const playbackRate = callbacks?.rate || 1.0;
      source.playbackRate.value = playbackRate;

      source.connect(ctx.destination);

      this.currentPcmSource = source;
      this.isPcmPlaying = true;

      callbacks?.onStart?.();

      return new Promise((resolve) => {
        source.onended = () => {
          this.isPcmPlaying = false;
          this.currentPcmSource = null;
          callbacks?.onEnd?.();
          resolve();
        };
        source.start(0);
      });
    } catch (e) {
      console.warn('Gemini Studio PCM audio playback issue:', e);
      this.isPcmPlaying = false;
      this.currentPcmSource = null;
      callbacks?.onError?.();
    }
  }

  // Main Speak Function: Calls Gemini AI Studio Voice API with automatic fallback
  async speak(
    text: string,
    options?: {
      voice?: GeminiVoiceName;
      rate?: number;
      pitch?: number;
      onStart?: () => void;
      onEnd?: () => void;
      onError?: () => void;
      lang?: string;
    }
  ): Promise<void> {
    this.stop();

    // Clean text of markdown, math symbols, and asterisks for smooth teacher vocal delivery
    const cleanText = text
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/#+/g, '')
      .replace(/\[.*?\]/g, '')
      .replace(/\{.*?\}/g, '')
      .replace(/`/g, '')
      .replace(/[\\_{}]/g, '')
      .trim();

    if (!cleanText) {
      options?.onEnd?.();
      return;
    }

    const voiceName = options?.voice || 'Fenrir';
    const speedRate = options?.rate || 1.0;

    // Step 1: Call Gemini AI Studio TTS API
    try {
      options?.onStart?.();
      const res = await fetch('/api/gemini/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanText,
          voice: voiceName,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.audioBase64) {
          // Play crystal clear Gemini Studio voice
          await this.playPcmBase64(data.audioBase64, data.sampleRate || 24000, {
            rate: speedRate,
            onStart: options?.onStart,
            onEnd: options?.onEnd,
            onError: options?.onError,
          });
          return;
        }
      }
    } catch (apiErr) {
      console.warn('Gemini TTS fetch error, falling back to local voice:', apiErr);
    }

    // Step 2: Fallback to local Web Speech API
    this.speakLocalWebSpeech(cleanText, { ...options, rate: speedRate });
  }

  // Instant playback using pre-rendered audio returned directly from chat response
  async speakWithPreloadedAudio(
    text: string,
    audioBase64?: string,
    sampleRate = 24000,
    options?: {
      voice?: GeminiVoiceName;
      rate?: number;
      pitch?: number;
      onStart?: () => void;
      onEnd?: () => void;
      onError?: () => void;
      lang?: string;
    }
  ): Promise<void> {
    this.stop();
    const speedRate = options?.rate || 1.0;

    if (audioBase64) {
      await this.playPcmBase64(audioBase64, sampleRate, {
        rate: speedRate,
        onStart: options?.onStart,
        onEnd: options?.onEnd,
        onError: options?.onError,
      });
      return;
    }

    // If audioBase64 wasn't bundled, use speak fallback
    await this.speak(text, options);
  }

  // Local Web Speech Fallback
  public speakLocalWebSpeech(
    cleanText: string,
    options?: {
      rate?: number;
      pitch?: number;
      onStart?: () => void;
      onEnd?: () => void;
      onError?: () => void;
      lang?: string;
    }
  ): void {
    if (!this.synth) {
      options?.onEnd?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    this.currentUtterance = utterance;

    const hasHindi = /[\u0900-\u097F]/.test(cleanText);
    const voices = this.synth.getVoices();

    if (hasHindi) {
      utterance.lang = 'hi-IN';
      const hindiVoice = voices.find(
        (v) => v.lang.includes('hi') || v.name.toLowerCase().includes('hindi')
      );
      if (hindiVoice) utterance.voice = hindiVoice;
    } else {
      utterance.lang = options?.lang || 'en-IN';
      const indianVoice = voices.find(
        (v) =>
          v.lang.includes('en-IN') ||
          v.name.toLowerCase().includes('india') ||
          v.name.toLowerCase().includes('ravi') ||
          v.name.toLowerCase().includes('heera')
      );
      const maleVoice = voices.find(
        (v) => v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('guy')
      );
      if (indianVoice) {
        utterance.voice = indianVoice;
      } else if (maleVoice) {
        utterance.voice = maleVoice;
      }
    }

    utterance.rate = options?.rate || 1.05;
    utterance.pitch = options?.pitch || 0.95;

    utterance.onstart = () => {
      options?.onStart?.();
    };

    utterance.onend = () => {
      this.currentUtterance = null;
      options?.onEnd?.();
    };

    utterance.onerror = (err) => {
      console.warn('Speech synthesis error:', err);
      this.currentUtterance = null;
      options?.onError?.();
      options?.onEnd?.();
    };

    this.synth.speak(utterance);
  }

  stop(): void {
    // Stop Web Speech
    if (this.synth) {
      this.synth.cancel();
    }
    this.currentUtterance = null;

    // Stop Gemini Studio PCM Stream
    if (this.currentPcmSource) {
      try {
        this.currentPcmSource.stop();
        this.currentPcmSource.disconnect();
      } catch {
        // Source might already be stopped
      }
      this.currentPcmSource = null;
    }
    this.isPcmPlaying = false;
  }

  isSpeaking(): boolean {
    const isWebSpeechSpeaking = this.synth ? this.synth.speaking : false;
    return isWebSpeechSpeaking || this.isPcmPlaying;
  }

  // Sound Effects
  playChalkSound(): void {
    try {
      const ctx = this.getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800 + Math.random() * 400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch {
      // Ignore
    }
  }

  playBellSound(): void {
    try {
      const ctx = this.getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.8);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch {
      // Ignore
    }
  }

  playAlertSound(isPositive = true): void {
    try {
      const ctx = this.getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = isPositive ? 'sine' : 'sawtooth';
      if (isPositive) {
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.3);
      } else {
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.3);
      }

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      // Ignore
    }
  }
}

export const teacherVoice = new VoiceSynthesizer();

// Speech Recognition (Web Speech API mic capture)
export function createSpeechRecognizer(
  onResult: (transcript: string, isFinal: boolean) => void,
  onError?: (err: any) => void,
  onEnd?: () => void
): any {
  if (typeof window === 'undefined') return null;

  const SpeechRecognitionClass =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognitionClass) {
    console.warn('SpeechRecognition not supported in this browser.');
    return null;
  }

  const recognition = new SpeechRecognitionClass();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-IN'; // Works great for Indian English, Hindi & Hinglish

  recognition.onresult = (event: any) => {
    let interim = '';
    let final = '';

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        final += transcript;
      } else {
        interim += transcript;
      }
    }

    if (final) {
      onResult(final.trim(), true);
    } else if (interim) {
      onResult(interim.trim(), false);
    }
  };

  recognition.onerror = (event: any) => {
    if (event.error !== 'no-speech') {
      console.warn('Recognition error:', event.error);
      onError?.(event);
    }
  };

  recognition.onend = () => {
    onEnd?.();
  };

  return recognition;
}
