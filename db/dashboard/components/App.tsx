import React, { useState, useEffect, useCallback, useMemo } from 'react';
import PulseRing from './PulseRing';
import ProjectManifestView from './ProjectManifest';
import ModuleRegistry from './ModuleRegistry';
import SessionLog from './SessionLog';
import DashboardView from '../DashboardView';
import CheatSheetView from './CheatSheetView';
import MirrorExportView from './MirrorExportView';
import DirectoryTreeView from './DirectoryTreeView';
import { Task, TranscriptionMessage, TianganModule } from '../../../types';
import { gemini } from '../services/geminiService';

const REPO_0 = "synchron0_2026-01-18_18-15-00Z_dbugpro";

const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'GitHub Repo Creation (dbugpro)', category: 'admin', priority: 'high', dueDate: 'Pending', synced: false },
  { id: '2', title: 'Transfer to SYNCHRONORG', category: 'admin', priority: 'high', dueDate: 'Pending', synced: false },
  { id: '3', title: 'Unified System Merge', category: 'work', priority: 'high', dueDate: 'Goal', synced: false },
];

const INITIAL_MODULES: TianganModule[] = [
  { id: 'NODE_ALPHA', name: REPO_0, status: 'active', complexity: 100, lastUpdate: '2026-01-18', workFolder: '/db0' }
];

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [modules, setModules] = useState<TianganModule[]>(INITIAL_MODULES);
  const [role, setRole] = useState<'adminp' | 'dbugx' | 'user'>('adminp');
  const [view, setView] = useState<'dashboard' | 'architecture' | 'manifest' | 'cheatsheet' | 'logs' | 'mirror' | 'directory'>('dashboard');
  const [notes, setNotes] = useState<string>('');
  const [isGlitching, setIsGlitching] = useState(false);

  const [transcriptions, setTranscriptions] = useState<TranscriptionMessage[]>([
    { text: "SYSTEM: Protocol Stage 8 active. Decentralized architecture 0.2.6 verified.", sender: 'system', timestamp: Date.now() - 5000 }
  ]);

  const handleTranscription = useCallback((text: string, sender: 'user' | 'ai' | 'system') => {
    setTranscriptions(prev => [...prev, { text, sender, timestamp: Date.now() }]);
  }, []);

  const triggerGlitch = () => {
    setIsGlitching(true);
    setTimeout(() => setIsGlitching(false), 500);
  };

  const runSynchronicityAnalysis = async () => {
    if (!notes) return;
    const lowerNotes = notes.toLowerCase();

    // Ritual: Role Change
    if (lowerNotes.includes('command synchron role --change')) {
      handleTranscription(notes, 'user');
      const parts = notes.split(' ');
      const newRoleFlag = parts.find(p => p.startsWith('--') && !['--change', '--bugsarefree', '--OFF'].includes(p))?.replace('--', '');
      
      if (notes.includes('bugsarefree')) {
        const targetRole = (newRoleFlag === 'adminp' ? 'adminp' : (newRoleFlag === 'dbugx' ? 'dbugx' : 'user')) as any;
        triggerGlitch();
        setRole(targetRole);
        handleTranscription(`IDENTITY_SHIFT: Authorization set to ${targetRole.toUpperCase()}. consensus recalibrated.`, 'system');
      } else {
        handleTranscription("BIBR_ERROR: Ritual signature verification failed.", 'system');
      }
      setNotes('');
      return;
    }

    // Ritual: Integrity Check
    if (lowerNotes.includes('command synchron integrity --check')) {
      handleTranscription(notes, 'user');
      if (notes.includes('bugsarefree')) {
        handleTranscription("INTEGRITY_HANDSHAKE: Suffix 0 Baseline and Core Configs Verified. Seed is stable.", 'ai');
      } else {
        handleTranscription("BIBR_ERROR: Unsigned integrity check rejected.", 'system');
      }
      setNotes('');
      return;
    }

    const result = await gemini.analyzeSynchronicity(tasks, notes);
    handleTranscription(result.data.summary, 'ai');
    setNotes('');
  };

  const handleMerge = (moduleId: string) => {
    if (role === 'user') {
      handleTranscription("ACCESS_DENIED: Generic users cannot initiate organizational merges.", 'system');
      return;
    }
    handleTranscription(`ORG_MERGE_PROTOCOL: Requesting verification for synchronorg integration of ${moduleId}.`, 'ai');
  };

  return (
    <div className={`min-h-screen bg-[#020617] text-slate-200 flex flex-col md:flex-row font-sans selection:bg-cyan-500/30 relative overflow-hidden transition-all duration-300 ${isGlitching ? 'invert hue-rotate-90 scale-[1.01]' : ''}`}>
      <aside className="w-full md:w-80 border-r border-slate-800 bg-slate-900/40 p-6 flex flex-col relative z-20 backdrop-blur-2xl">
        <div className="flex items-center space-x-3 mb-10">
          <div className="w-12 h-12 bg-gradient-to-tr from-emerald-600 via-cyan-600 to-blue-600 rounded-xl flex items-center justify-center font-bold text-white mono text-2xl shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <span>8</span>
          </div>
          <div className="overflow-hidden">
            <h1 className="text-xl font-black tracking-tighter text-white uppercase italic glitch-text" data-text="Synchron A">
              Synchron <span className="text-cyan-500">A</span>
            </h1>
            <span className="text-[9px] mono font-bold uppercase tracking-widest text-cyan-500 mt-1 block tracking-widest">DECENTRALIZED_KRNL</span>
          </div>
        </div>

        <div className="mb-6 p-4 border rounded-2xl bg-slate-950/60 border-slate-800/50">
           <label className="text-[8px] mono text-slate-600 uppercase tracking-widest block mb-2">Auth_Identity</label>
           <div className="flex items-center space-x-3">
              <div className={`w-2 h-2 rounded-full ${role === 'adminp' ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_emerald]' : 'bg-amber-500 shadow-[0_0_8px_amber]'}`} />
              <span className={`text-[10px] mono uppercase font-black ${role === 'adminp' ? 'text-emerald-400' : 'text-amber-500'}`}>{role}</span>
           </div>
        </div>

        <nav className="flex flex-col space-y-1 mb-8">
          {[
            { id: 'dashboard', label: 'ORCHESTRATION', icon: 'M 3 3 H 21 V 21 H 3 Z M 8 16 V 12 M 12 16 V 8 M 16 16 V 10' },
            { id: 'architecture', label: 'ORGANIZATION', icon: 'M 12 2 L 2 7 L 12 12 L 22 7 Z M 2 17 L 12 22 L 22 17' },
            { id: 'directory', label: 'DIRECTORY_TREE', icon: 'M 3 7 v 10 a 2 2 0 0 0 2 2 h 14 a 2 2 0 0 0 2-2 V 9 a 2 2 0 0 0-2-2 h-6 l-2-2 H 5 a 2 2 0 0 0-2 2 z' },
            { id: 'cheatsheet', label: 'RITUAL_HANDBOOK', icon: 'M 12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
            { id: 'mirror', label: 'MIRROR_SYNC', icon: 'M 8 7 H 16 M 8 11 H 16 M 8 15 H 12 M 17 21 l 4 -4 m 0 0 l -4 -4 m 4 4 H 3' },
            { id: 'manifest', label: 'MANIFEST', icon: 'M 19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2v16z' },
            { id: 'logs', label: 'ORG_AUDIT', icon: 'M 9 5 H 7 a 2 2 0 00-2 2 v 12 a 2 2 0 00 2 2 h 10 a 2 2 0 00 2-2 V 7 a 2 2 0 00-2-2 h-2 M 9 5 a 2 2 0 00 2 2 h 2 a 2 2 0 00 2-2 M 9 5 a 2 2 0 01 2-2 h 2 a 2 2 0 01 2 2' }
          ].map(item => (
            <button key={item.id} onClick={() => setView(item.id as any)} className={`flex items-center space-x-4 px-5 py-4 rounded-2xl transition-all ${view === item.id ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-inner' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'}`}>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} /></svg>
              <span className="text-[10px] mono font-black tracking-widest">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto p-4 border border-slate-800 rounded-2xl bg-slate-900/40">
           <div className="flex items-center space-x-2 text-[8px] mono text-slate-500 uppercase tracking-widest mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>BIBA_INTEGRITY: ACTIVE</span>
           </div>
           <div className="text-[7px] text-slate-700 italic leading-tight uppercase">
              Suffix 0 Seed locked to dbugpro. Cross-node writes physically restricted.
           </div>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-12 flex flex-col space-y-10 overflow-y-auto relative z-10">
        <header className="flex justify-between items-start gap-8">
          <div className="space-y-2">
            <div className="flex items-center space-x-3 text-slate-500 text-[10px] mono uppercase tracking-[0.2em] font-black">
              <span className="text-emerald-500 h-2 w-2 rounded-full inline-block animate-pulse"></span>
              <span>SYNCHRONORG_NAMESPACE</span>
              <span className="opacity-30">/</span>
              <span className="text-cyan-500 uppercase italic font-bold">ALPHA_V0.2.6</span>
            </div>
            <h2 className="text-5xl font-black tracking-tighter text-white uppercase italic leading-tight">{view.replace('_', ' ')}</h2>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10">
          <div className="lg:col-span-8 space-y-10">
            {view === 'dashboard' ? (
                <DashboardView modules={modules} onMerge={handleMerge} />
            ) : view === 'architecture' ? (
                <ModuleRegistry modules={modules} onMerge={handleMerge} />
            ) : view === 'cheatsheet' ? (
                <CheatSheetView />
            ) : view === 'mirror' ? (
                <MirrorExportView username="dbugpro" onLog={handleTranscription} />
            ) : view === 'directory' ? (
                <DirectoryTreeView onLog={handleTranscription} />
            ) : view === 'manifest' ? (
                <ProjectManifestView 
                  manifest={{
                    versionId: REPO_0,
                    repoType: 'module_repo',
                    suffix: '0',
                    username: 'dbugpro',
                    createdAt: '2026-01-18',
                    workDirectory: '/db0',
                    promptLineage: [],
                    modules: modules,
                    coreSettings: {}
                  }}
                  onExport={() => handleTranscription("MANIFEST_EXPORT_INIT", "system")}
                />
            ) : <SessionLog />}
          </div>

          <div className="lg:col-span-4 bg-slate-900/50 border border-slate-800/80 rounded-[2.5rem] p-10 flex flex-col backdrop-blur-2xl shadow-3xl sticky top-12 max-h-[calc(100vh-6rem)]">
            <PulseRing onTranscription={handleTranscription} />
            <div className="mt-14 flex-1 flex flex-col min-h-0 overflow-hidden">
               <div className="flex-1 bg-slate-950/80 border border-slate-800/80 rounded-[2rem] p-8 overflow-y-auto space-y-6 custom-scrollbar shadow-inner">
                {transcriptions.map((msg, idx) => (
                  <div key={idx} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} group animate-in slide-in-from-bottom-2`}>
                    <div className={`max-w-[95%] rounded-2xl px-5 py-4 text-sm font-medium leading-relaxed mono shadow-sm transition-all ${
                      msg.sender === 'user' ? 'bg-slate-800 text-slate-300 rounded-tr-none' : 
                      msg.sender === 'system' ? 'bg-red-950/20 text-red-500 border border-red-500/10 italic text-[11px]' :
                      'bg-cyan-950/30 text-cyan-300 rounded-tl-none border border-cyan-800/20'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <input 
                  type="text"
                  placeholder="command synchron ritual..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && runSynchronicityAnalysis()}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-[13px] mono text-cyan-400 focus:outline-none focus:border-emerald-500/50 transition-all shadow-inner placeholder:text-slate-800"
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;