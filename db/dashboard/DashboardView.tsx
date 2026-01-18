import React from 'react';
import ModuleRegistry from './components/ModuleRegistry';
import { TianganModule } from '../../types';

interface DashboardViewProps {
  modules: TianganModule[];
  onMerge: (id: string) => void;
}

const DashboardView: React.FC<DashboardViewProps> = ({ modules, onMerge }) => {
  const stats = [
    { label: 'Active Nodes', value: modules.length.toString(), status: 'DISCOVERED', color: 'text-cyan-500' },
    { label: 'Sync Strength', value: '100%', status: 'STABILIZED', color: 'text-emerald-500' },
    { label: 'Manifold Status', value: 'UNIFIED', status: 'READY_TO_MERGE', color: 'text-purple-500' },
    { label: 'GitHub State', value: 'SYNCED', status: 'VERIFIED', color: 'text-blue-500' },
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-slate-900/40 border border-slate-800 p-6 rounded-[1.5rem] relative overflow-hidden group hover:border-slate-700 transition-all">
            <div className="flex flex-col">
              <span className="text-[8px] mono text-slate-500 uppercase tracking-widest mb-1">{stat.label}</span>
              <span className={`text-3xl font-black italic ${stat.color}`}>{stat.value}</span>
              <span className="text-[7px] mono text-slate-600 mt-2 uppercase tracking-tighter">Status: {stat.status}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-8 backdrop-blur-md relative overflow-hidden shadow-[inset_0_0_20px_rgba(0,0,0,0.2)]">
          <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6 flex items-center">
            <span className="w-1 h-3 bg-cyan-500 mr-2 rounded-full" /> GENESIS_SEED_HEALTH
          </h3>
          <div className="space-y-6">
             {[
               { name: 'Node 0 (Master)', val: 100, color: 'bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]' },
               { name: 'Consensus Registry', val: 100, color: 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' }
             ].map(node => (
               <div key={node.name} className="space-y-2">
                 <div className="flex justify-between text-[9px] mono uppercase">
                   <span className="text-slate-400">{node.name}</span>
                   <span className="text-slate-200">{node.val}%</span>
                 </div>
                 <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                   <div className={`h-full ${node.color}`} style={{ width: `${node.val}%` }} />
                 </div>
               </div>
             ))}
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-8 backdrop-blur-md">
           <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6 flex items-center">
            <span className="w-1 h-3 bg-blue-500 mr-2 rounded-full" /> SYSTEM_INTEGRITY_CHECK
          </h3>
          <div className="grid grid-cols-2 gap-4">
             <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800/50">
                <span className="text-[8px] mono text-slate-600 block mb-1">PURGE_VERIFICATION</span>
                <span className="text-sm mono text-blue-400 font-bold tracking-widest uppercase">Stable</span>
             </div>
             <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800/50">
                <span className="text-[8px] mono text-slate-600 block mb-1">GHOST_NODES</span>
                <span className="text-sm mono text-emerald-400 font-bold">0 DETECTED</span>
             </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-10 backdrop-blur-md shadow-2xl relative overflow-hidden">
         <div className="absolute top-0 right-0 p-8">
            <span className="text-[9px] mono text-slate-700 uppercase tracking-[0.3em]">Ready_For_Unified_Merge</span>
         </div>
         <ModuleRegistry modules={modules} onMerge={onMerge} />
      </div>
    </div>
  );
};

export default DashboardView;