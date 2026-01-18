import React, { useEffect, useState, useRef } from 'react';
import { gemini, createPcmBlob, decode, decodeAudioData, VoiceParameters } from '../services/geminiService';
import { LiveServerMessage, Modality } from '@google/genai';

interface PulseRingProps {
  onTranscription: (text: string, sender: 'user' | 'ai' | 'system') => void;
}

const VOICES = [
  { id: 'Kore', label: 'KORE (Optimistic)' },
  { id: 'Puck', label: 'PUCK (Playful)' },
  { id: 'Charon', label: 'CHARON (Analytical)' },
  { id: 'Fenrir', label: 'FENRIR (Deep)' },
  { id: 'Zephyr', label: 'ZEPHYR (Fluid)' }
];

const PulseRing: React.FC<PulseRingProps> = ({ onTranscription }) => {
  const [isActive, setIsActive] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'listening' | 'speaking'>('idle');
  const [showSettings, setShowSettings] = useState(false);
  
  const [voiceName, setVoiceName] = useState('Kore');
  const [sensitivity, setSensitivity] = useState(0.8);
  const [vp, setVp] = useState<VoiceParameters>({
    gender: 'neutral',
    age: 'mature',
    empathy: 0.7,
    country: 'Global',
    language: 'English',
    accent: 'Neutral',
    speed: 1.0
  });
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputContextRef = useRef<AudioContext | null>(null);
  const sessionPromiseRef = useRef<any>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);

  const startSession = async () => {
    try {
      setStatus('connecting');
      setIsActive(true);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Your browser does not support audio capture. Please use a modern browser over HTTPS.");
      }

      // Request stream first
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      streamRef.current = stream;

      // Initialize contexts
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      // Crucial: Resume contexts on user gesture
      await inputCtx.resume();
      await outputCtx.resume();
      
      audioContextRef.current = inputCtx;
      outputContextRef.current = outputCtx;

      const sessionPromise = gemini.connectLive({
        onOpen: () => {
          setStatus('listening');
          const source = inputCtx.createMediaStreamSource(stream);
          // ScriptProcessorNode must be connected to destination to trigger events
          const processor = inputCtx.createScriptProcessor(4096, 1, 1);
          
          processor.onaudioprocess = (e) => {
            if (status === 'idle') return;
            const inputData = e.inputBuffer.getChannelData(0);
            const processedData = new Float32Array(inputData.length);
            for(let i=0; i<inputData.length; i++) processedData[i] = inputData[i] * sensitivity;
            
            const blob = createPcmBlob(processedData);
            sessionPromise.then(session => {
              try {
                session.sendRealtimeInput({ media: blob });
              } catch (err) {
                console.error("Failed to send audio input:", err);
              }
            });
          };

          source.connect(processor);
          processor.connect(inputCtx.destination);
        },
        onMessage: async (message: LiveServerMessage) => {
          const audioBase64 = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (audioBase64 && outputContextRef.current) {
            setStatus('speaking');
            const ctx = outputContextRef.current;
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
            const buffer = await decodeAudioData(decode(audioBase64), ctx, 24000, 1);
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            source.connect(ctx.destination);
            source.onended = () => {
              sourcesRef.current.delete(source);
              if (sourcesRef.current.size === 0) setStatus('listening');
            };
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += buffer.duration;
            sourcesRef.current.add(source);
          }
          if (message.serverContent?.inputTranscription) onTranscription(message.serverContent.inputTranscription.text, 'user');
          if (message.serverContent?.outputTranscription) onTranscription(message.serverContent.outputTranscription.text, 'ai');
          if (message.serverContent?.interrupted) {
            sourcesRef.current.forEach(s => { try { s.stop(); } catch(e){} });
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
            setStatus('listening');
          }
        },
        onError: async (e: any) => {
            console.error("Gemini Live Error:", e);
            const aiMsg = await gemini.getAiErrorReport(e.message || "Unknown live connection error");
            onTranscription(aiMsg || "ERROR_DETECTED: Neural sync failed.", "system");
            stopSession();
        },
        onClose: () => stopSession()
      }, { voiceName, voiceParams: vp });

      sessionPromiseRef.current = sessionPromise;

    } catch (err: any) {
      console.error("Audio Initialization Error:", err);
      const errorMessage = err.name === 'NotAllowedError' 
        ? "Microphone access denied. Please check your browser permissions." 
        : (err.message || "Could not start audio source.");
      
      const aiMsg = await gemini.getAiErrorReport(errorMessage);
      onTranscription(aiMsg || `KRNL_ABORT: ${errorMessage}`, "system");
      
      setStatus('idle');
      setIsActive(false);
    }
  };

  const stopSession = () => {
    setIsActive(false);
    setStatus('idle');
    streamRef.current?.getTracks().forEach(t => t.stop());
    
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(console.error);
    }
    if (outputContextRef.current && outputContextRef.current.state !== 'closed') {
      outputContextRef.current.close().catch(console.error);
    }
    
    sessionPromiseRef.current?.then((s: any) => {
      try { s.close(); } catch(e){}
    });
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-6 relative">
      <button 
        onClick={() => setShowSettings(!showSettings)}
        className={`absolute top-0 right-0 p-2.5 rounded-2xl transition-all z-50 ${showSettings ? 'bg-cyan-500 text-slate-950 rotate-90 scale-110 shadow-[0_0_15px_rgba(6,182,212,0.4)]' : 'bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700'}`}
        title="Ritual Parameters"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>

      {showSettings && (
        <div className="absolute top-14 right-0 w-[340px] bg-slate-900/98 border border-slate-700/50 backdrop-blur-3xl p-8 rounded-[2rem] shadow-4xl z-40 animate-in fade-in zoom-in-95 duration-200 overflow-hidden border-t-cyan-500/30">
           <div className="flex justify-between items-center mb-8 border-b border-slate-800/50 pb-3">
              <h4 className="text-[10px] mono font-bold text-cyan-400 uppercase tracking-[0.2em]">Neural_Calibration</h4>
              <button onClick={() => setShowSettings(false)} className="text-slate-600 hover:text-white transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
           </div>
           
           <div className="space-y-6">
              <div className="space-y-2">
                 <label className="text-[8px] mono text-slate-500 uppercase tracking-widest">Voice_Signature</label>
                 <select 
                   value={voiceName}
                   onChange={(e) => setVoiceName(e.target.value)}
                   disabled={isActive}
                   className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-[10px] mono text-slate-300 focus:outline-none focus:border-cyan-500/50 appearance-none disabled:opacity-50"
                 >
                   {VOICES.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}
                 </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                   <label className="text-[8px] mono text-slate-500 uppercase tracking-widest">Gender</label>
                   <select value={vp.gender} onChange={(e) => setVp({...vp, gender: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-[10px] mono text-slate-300 focus:outline-none focus:border-cyan-500/30">
                     <option value="male">MALE</option>
                     <option value="female">FEMALE</option>
                     <option value="neutral">NEUTRAL</option>
                   </select>
                </div>
                <div className="space-y-2">
                   <label className="text-[8px] mono text-slate-500 uppercase tracking-widest">Age_Bias</label>
                   <select value={vp.age} onChange={(e) => setVp({...vp, age: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-[10px] mono text-slate-300 focus:outline-none focus:border-cyan-500/30">
                     <option value="youthful">YOUTHFUL</option>
                     <option value="mature">MATURE</option>
                     <option value="ancient">ANCIENT</option>
                   </select>
                </div>
              </div>

              <div className="space-y-2">
                 <label className="text-[8px] mono text-slate-500 uppercase tracking-widest flex justify-between">Empathy_Calibration <span>{Math.round((vp.empathy || 0) * 100)}%</span></label>
                 <input type="range" min="0" max="1" step="0.1" value={vp.empathy} onChange={(e) => setVp({...vp, empathy: parseFloat(e.target.value)})} className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                   <label className="text-[8px] mono text-slate-500 uppercase tracking-widest">Language</label>
                   <input type="text" value={vp.language} onChange={(e) => setVp({...vp, language: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-[10px] mono text-slate-300" />
                </div>
                <div className="space-y-2">
                   <label className="text-[8px] mono text-slate-500 uppercase tracking-widest">Accent</label>
                   <input type="text" value={vp.accent} onChange={(e) => setVp({...vp, accent: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-[10px] mono text-slate-300" />
                </div>
              </div>

              <div className="space-y-2">
                 <label className="text-[8px] mono text-slate-500 uppercase tracking-widest flex justify-between">Speech_Frequency <span>{vp.speed}x</span></label>
                 <input type="range" min="0.5" max="2" step="0.1" value={vp.speed} onChange={(e) => setVp({...vp, speed: parseFloat(e.target.value)})} className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500" />
              </div>

              <div className="pt-6 mt-2 border-t border-slate-800/50 flex justify-between items-center">
                 <div className="flex items-center space-x-2 text-[9px] mono text-slate-400 font-bold uppercase tracking-widest">
                    <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-700'}`}></span>
                    <span>AdminS: {isActive ? 'SYNCED' : 'READY'}</span>
                 </div>
                 {isActive && <span className="text-[7px] text-amber-500 font-black uppercase italic tracking-tighter">Handshake Locked</span>}
              </div>
           </div>
        </div>
      )}

      <div 
        className="relative group cursor-pointer"
        onClick={() => isActive ? stopSession() : startSession()}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className={`absolute -inset-10 bg-cyan-500/10 rounded-full blur-3xl transition-all duration-1000 ${isActive ? 'opacity-100 scale-125 animate-pulse' : 'opacity-0 scale-90'}`} />
        <div className={`absolute -inset-6 border border-cyan-500/20 rounded-full transition-all duration-700 ${isActive ? 'opacity-100 scale-110 rotate-180' : 'opacity-0 scale-75'}`} />
        
        <div className={`
          relative w-36 h-36 rounded-full flex items-center justify-center transition-all duration-500 border-2
          ${isActive ? 'bg-cyan-600 border-cyan-400 shadow-[0_0_60px_rgba(8,145,178,0.6)]' : 'bg-slate-900 border-slate-800 hover:border-cyan-500 hover:bg-slate-800 shadow-2xl'}
        `}>
          {status === 'connecting' ? (
            <div className="w-10 h-10 border-4 border-t-cyan-200 border-cyan-900 rounded-full animate-spin" />
          ) : status === 'speaking' ? (
            <div className="flex items-end space-x-1.5 h-10">
               {[...Array(6)].map((_, i) => (
                 <div key={i} className="w-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s`, height: `${40 + Math.random() * 60}%` }} />
               ))}
            </div>
          ) : (
            <svg 
              className={`w-14 h-14 transition-transform duration-500 ${isHovered ? 'scale-110 rotate-12' : 'scale-100'} ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-cyan-400'}`} 
              fill="none" viewBox="0 0 24 24" stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
            </svg>
          )}
        </div>
      </div>

      <div className="text-center">
        <h3 className="text-2xl font-black tracking-[0.2em] text-white uppercase italic glitch-text" data-text={isActive ? 'SYNCHRONOS ACTIVE' : 'ORCHESTRATE'}>
          {isActive ? 'SYNCHRONOS ACTIVE' : 'ORCHESTRATE'}
        </h3>
        <p className="text-slate-500 text-[10px] mt-2 uppercase tracking-[0.3em] font-bold">
          {status === 'listening' ? 'Hearing your thoughts...' : status === 'speaking' ? 'Sharing insight...' : 'Tap for neural handshake'}
        </p>
      </div>
    </div>
  );
};

export default PulseRing;