import React, { useState } from 'react';
import { 
  Shield, Flame, Car, Users, Box, AlertTriangle, 
  Mic, Siren, Phone, Activity, Search, Video, Lock 
} from 'lucide-react';
import { ModelType, LogEntry, Visitor } from '../types';
import { Button } from '../components/ui/Button';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

// Mock Data
const MOCK_VISITORS: Visitor[] = [
  { id: '1', name: 'John Doe', role: 'Staff', status: 'In', entryTime: '09:00 AM' },
  { id: '2', name: 'Jane Smith', role: 'Family', status: 'Out', entryTime: '10:30 AM', exitTime: '12:00 PM' },
  { id: '3', name: 'Unknown #42', role: 'Unknown', status: 'Out', entryTime: '01:15 PM', exitTime: '01:20 PM' },
  { id: '4', name: 'Alice Brown', role: 'Guest', status: 'In', entryTime: '02:45 PM' },
];

const ANALYTICS_DATA = [
  { name: 'Mon', entries: 12 },
  { name: 'Tue', entries: 19 },
  { name: 'Wed', entries: 15 },
  { name: 'Thu', entries: 22 },
  { name: 'Fri', entries: 30 },
  { name: 'Sat', entries: 45 },
  { name: 'Sun', entries: 10 },
];

const THREAT_HISTORY = [
  { name: 'Week 1', fire: 0, animal: 1 },
  { name: 'Week 2', fire: 1, animal: 0 },
  { name: 'Week 3', fire: 0, animal: 3 },
  { name: 'Week 4', fire: 0, animal: 0 },
];

// Reusable Camera Component
const CameraFeed: React.FC<{ 
  model: ModelType; 
  title: string; 
  isActive: boolean;
  children?: React.ReactNode 
}> = ({ model, title, isActive, children }) => {
  if (!isActive) return null;

  return (
    <div className="bg-zinc-900 rounded-xl overflow-hidden shadow-lg border border-zinc-800 flex flex-col h-[400px]">
      <div className="p-3 bg-zinc-800 flex justify-between items-center border-b border-zinc-700">
        <div className="flex items-center gap-2 text-zinc-100 font-semibold">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse-fast"></div>
          LIVE - {title}
        </div>
        <div className="text-xs text-zinc-400 font-mono">CAM-01 FEED</div>
      </div>
      <div className="relative flex-1 bg-black group">
        {/* Simulated Feed Image */}
        <img 
          src={
            model === ModelType.DASHCAM ? "https://picsum.photos/800/452" :
            model === ModelType.ASSETS ? "https://picsum.photos/800/451" :
            "https://picsum.photos/800/450"
          } 
          alt="Camera Feed" 
          className="w-full h-full object-cover opacity-80"
        />
        
        {/* Overlays based on Model */}
        <div className="absolute inset-0 p-4 pointer-events-none">
           {children}
        </div>
      </div>
    </div>
  );
};

export const Dashboard = () => {
  const [activeModels, setActiveModels] = useState<Set<ModelType>>(new Set([ModelType.SECURITY]));
  const [sirenActive, setSirenActive] = useState(false);
  const [expandedModel, setExpandedModel] = useState<ModelType | null>(ModelType.SECURITY);

  const toggleModel = (model: ModelType) => {
    const newSet = new Set(activeModels);
    if (newSet.has(model)) {
      newSet.delete(model);
    } else {
      newSet.add(model);
    }
    setActiveModels(newSet);
  };

  const isModelActive = (model: ModelType) => activeModels.has(model);

  const triggerSiren = () => {
    setSirenActive(!sirenActive);
    // Simulate API call
    if (!sirenActive) alert("Siren Activated at Location!");
  };

  const triggerSOS = () => {
    alert("SOS TRIGGERED: Location and Video sent to emergency contacts. AI Voice Agent activated.");
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Live Operations Center</h1>
          <p className="text-zinc-500 dark:text-zinc-400">Monitor all active AI security layers in real-time.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button 
            size="sm" 
            variant={isModelActive(ModelType.SECURITY) ? 'primary' : 'outline'}
            onClick={() => toggleModel(ModelType.SECURITY)}
          >
            <Shield size={16} className="mr-2" /> Security
          </Button>
          <Button 
            size="sm" 
            variant={isModelActive(ModelType.THREAT) ? 'primary' : 'outline'}
            onClick={() => toggleModel(ModelType.THREAT)}
          >
            <Flame size={16} className="mr-2" /> Threat
          </Button>
          <Button 
            size="sm" 
            variant={isModelActive(ModelType.DASHCAM) ? 'primary' : 'outline'}
            onClick={() => toggleModel(ModelType.DASHCAM)}
          >
            <Car size={16} className="mr-2" /> Dashcam
          </Button>
          <Button 
            size="sm" 
            variant={isModelActive(ModelType.ANALYTICS) ? 'primary' : 'outline'}
            onClick={() => toggleModel(ModelType.ANALYTICS)}
          >
            <Users size={16} className="mr-2" /> Analytics
          </Button>
          <Button 
            size="sm" 
            variant={isModelActive(ModelType.ASSETS) ? 'primary' : 'outline'}
            onClick={() => toggleModel(ModelType.ASSETS)}
          >
            <Box size={16} className="mr-2" /> Assets
          </Button>
        </div>
      </div>

      {/* Camera Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Model 1: Security */}
        <CameraFeed model={ModelType.SECURITY} title="Home Security" isActive={isModelActive(ModelType.SECURITY)}>
          {/* Simulation Overlay */}
          <div className="absolute top-1/2 left-1/3 border-2 border-green-500 w-24 h-48 rounded-md">
            <div className="absolute -top-6 left-0 bg-green-500 text-black text-xs px-1 font-bold">John Doe</div>
          </div>
          <div className="absolute bottom-1/2 right-1/4 border-2 border-red-500 w-24 h-48 rounded-md animate-pulse">
            <div className="absolute -top-6 left-0 bg-red-500 text-white text-xs px-1 font-bold">UNKNOWN</div>
          </div>
          
          <div className="absolute bottom-4 left-4 right-4 flex gap-2 pointer-events-auto">
            <Button size="sm" variant="secondary" className="bg-black/50 backdrop-blur text-white border border-white/20">
              <Mic size={16} className="mr-2" /> Talk
            </Button>
            <Button 
              size="sm" 
              variant={sirenActive ? "danger" : "secondary"} 
              className={`${sirenActive ? 'animate-pulse' : 'bg-black/50 backdrop-blur text-white border border-white/20'}`}
              onClick={triggerSiren}
            >
              <Siren size={16} className="mr-2" /> {sirenActive ? 'SIREN ON' : 'Siren'}
            </Button>
          </div>
        </CameraFeed>

        {/* Model 2: Threat */}
        <CameraFeed model={ModelType.THREAT} title="Threat Detection" isActive={isModelActive(ModelType.THREAT)}>
           <div className="absolute top-4 right-4 bg-red-600/90 text-white px-3 py-1 rounded-full text-sm font-bold animate-pulse flex items-center gap-2">
             <Flame size={14} /> NO THREATS
           </div>
           <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur px-3 py-2 rounded text-xs text-white">
             <div>Audio Level: Normal</div>
             <div>Crowd Density: Low</div>
           </div>
        </CameraFeed>

        {/* Model 3: Dashcam */}
        <CameraFeed model={ModelType.DASHCAM} title="Road Safety Mode" isActive={isModelActive(ModelType.DASHCAM)}>
          <div className="absolute top-4 right-4 bg-black/60 text-white p-2 rounded text-right font-mono">
            <div className="text-2xl font-bold">64 <span className="text-sm font-normal">km/h</span></div>
            <div className="text-xs text-zinc-300">San Francisco, CA</div>
          </div>
          <div className="absolute bottom-1/2 left-1/2 w-48 h-24 border-b-2 border-yellow-400 -translate-x-1/2 opacity-50"></div>
          <div className="absolute bottom-20 left-1/2 -translate-x-1/2 text-green-400 font-mono text-xs bg-black/70 px-2 py-1 rounded">
            Follow Dist: 12m (Safe)
          </div>
          <div className="absolute bottom-4 left-4 pointer-events-auto">
             <Button variant="danger" size="sm" onClick={triggerSOS} className="shadow-lg shadow-red-900/50">
               SOS TRIGGER
             </Button>
          </div>
        </CameraFeed>

        {/* Model 4: Analytics */}
        <CameraFeed model={ModelType.ANALYTICS} title="Human Analytics" isActive={isModelActive(ModelType.ANALYTICS)}>
           <div className="absolute inset-0 bg-brand-500/10 mix-blend-overlay"></div>
           <div className="absolute top-4 left-4 bg-white/90 text-zinc-900 px-2 py-1 rounded text-xs font-bold shadow">
             Occupancy: 4 / 20
           </div>
        </CameraFeed>

        {/* Model 5: Assets */}
        <CameraFeed model={ModelType.ASSETS} title="Asset Monitor" isActive={isModelActive(ModelType.ASSETS)}>
          <div className="absolute top-1/4 left-1/4 border-2 border-blue-400 border-dashed w-32 h-32 rounded flex items-center justify-center">
             <span className="text-blue-400 bg-black/50 text-xs px-1">Package Zone</span>
          </div>
          <div className="absolute bottom-10 right-10 border-2 border-purple-400 w-16 h-12 rounded">
             <span className="absolute -top-5 left-0 text-purple-400 bg-black/50 text-xs px-1">Dog</span>
          </div>
        </CameraFeed>

      </div>

      {/* Detailed Sections */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mt-12 mb-6">Live Insights & Logs</h2>
        
        {/* Accordion / Expansion Style */}
        <div className="space-y-4">
          
          {/* M1 Details */}
          {isModelActive(ModelType.SECURITY) && (
             <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-900">
               <div 
                 className="p-4 flex justify-between items-center cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                 onClick={() => setExpandedModel(expandedModel === ModelType.SECURITY ? null : ModelType.SECURITY)}
               >
                 <div className="flex items-center gap-3">
                   <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 rounded-lg"><Shield size={20} /></div>
                   <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">Security Logs (Today)</h3>
                 </div>
                 <span>{expandedModel === ModelType.SECURITY ? '−' : '+'}</span>
               </div>
               {expandedModel === ModelType.SECURITY && (
                 <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
                   <div className="text-sm text-zinc-500 mb-2">Recent Detections</div>
                   <ul className="space-y-2">
                     <li className="flex justify-between p-2 bg-zinc-50 dark:bg-zinc-950 rounded border border-zinc-100 dark:border-zinc-800">
                       <span className="text-zinc-700 dark:text-zinc-300">John Doe (Known)</span>
                       <span className="text-zinc-400 text-xs">10:42 AM</span>
                     </li>
                     <li className="flex justify-between p-2 bg-red-50 dark:bg-red-900/10 rounded border border-red-100 dark:border-red-900/20">
                       <span className="text-red-700 dark:text-red-400 font-medium">Unknown Person Alert</span>
                       <span className="text-red-500 text-xs">11:05 AM</span>
                     </li>
                   </ul>
                 </div>
               )}
             </div>
          )}

          {/* M2 Details */}
          {isModelActive(ModelType.THREAT) && (
            <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-900">
              <div 
                className="p-4 flex justify-between items-center cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                onClick={() => setExpandedModel(expandedModel === ModelType.THREAT ? null : ModelType.THREAT)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-lg"><Flame size={20} /></div>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">Threat History</h3>
                </div>
                <span>{expandedModel === ModelType.THREAT ? '−' : '+'}</span>
              </div>
              {expandedModel === ModelType.THREAT && (
                <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium mb-3 text-zinc-500">System Status</h4>
                    <div className="flex items-center gap-2 text-green-500 bg-green-500/10 p-3 rounded-lg border border-green-500/20">
                      <Shield size={16} /> All Systems Normal. No active threats.
                    </div>
                  </div>
                  <div className="h-40 w-full">
                     <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={THREAT_HISTORY}>
                         <XAxis dataKey="name" fontSize={10} stroke="#71717a" />
                         <YAxis fontSize={10} stroke="#71717a" />
                         <Tooltip 
                            contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#f4f4f5' }}
                         />
                         <Bar dataKey="animal" fill="#fbbf24" name="Wild Animal" radius={[4, 4, 0, 0]} />
                         <Bar dataKey="fire" fill="#ef4444" name="Fire/Smoke" radius={[4, 4, 0, 0]} />
                       </BarChart>
                     </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}

           {/* M3 Details */}
           {isModelActive(ModelType.DASHCAM) && (
            <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-900">
              <div 
                className="p-4 flex justify-between items-center cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                onClick={() => setExpandedModel(expandedModel === ModelType.DASHCAM ? null : ModelType.DASHCAM)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 dark:bg-orange-900/30 text-orange-600 rounded-lg"><Car size={20} /></div>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">Trip History & Safety Score</h3>
                </div>
                <span>{expandedModel === ModelType.DASHCAM ? '−' : '+'}</span>
              </div>
              {expandedModel === ModelType.DASHCAM && (
                <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
                   <div className="flex justify-between items-center mb-4">
                     <div>
                       <div className="text-3xl font-bold text-zinc-900 dark:text-white">98%</div>
                       <div className="text-xs text-zinc-500">Safety Score (This Month)</div>
                     </div>
                     <div className="text-right">
                       <div className="text-xl font-bold text-zinc-900 dark:text-white">1,240 km</div>
                       <div className="text-xs text-zinc-500">Total Distance</div>
                     </div>
                   </div>
                   <div className="space-y-2">
                     <div className="p-3 border border-zinc-200 dark:border-zinc-800 rounded bg-zinc-50 dark:bg-zinc-950 flex justify-between">
                       <span>Trip to Downtown</span>
                       <span className="text-zinc-500">Yesterday, 45m duration</span>
                     </div>
                     <div className="p-3 border border-zinc-200 dark:border-zinc-800 rounded bg-zinc-50 dark:bg-zinc-950 flex justify-between">
                       <span>Commute to Work</span>
                       <span className="text-zinc-500">Today, 22m duration</span>
                     </div>
                   </div>
                </div>
              )}
            </div>
          )}

          {/* M4 Details */}
          {isModelActive(ModelType.ANALYTICS) && (
            <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-900">
              <div 
                className="p-4 flex justify-between items-center cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                onClick={() => setExpandedModel(expandedModel === ModelType.ANALYTICS ? null : ModelType.ANALYTICS)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg"><Users size={20} /></div>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">Pro Human Analytics</h3>
                </div>
                <span>{expandedModel === ModelType.ANALYTICS ? '−' : '+'}</span>
              </div>
              {expandedModel === ModelType.ANALYTICS && (
                <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-zinc-500 mb-4">Visitor Log</h4>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead className="text-xs text-zinc-500 uppercase bg-zinc-50 dark:bg-zinc-800">
                            <tr>
                              <th className="px-3 py-2">Name</th>
                              <th className="px-3 py-2">Role</th>
                              <th className="px-3 py-2">Status</th>
                              <th className="px-3 py-2">Time</th>
                            </tr>
                          </thead>
                          <tbody>
                            {MOCK_VISITORS.map((v) => (
                              <tr key={v.id} className="border-b dark:border-zinc-800">
                                <td className="px-3 py-2 font-medium">{v.name}</td>
                                <td className="px-3 py-2">{v.role}</td>
                                <td className="px-3 py-2">
                                  <span className={`px-2 py-0.5 rounded-full text-xs ${v.status === 'In' ? 'bg-green-100 text-green-800' : 'bg-zinc-100 text-zinc-800'}`}>
                                    {v.status}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-zinc-500">{v.entryTime}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="mt-4">
                        <Button size="sm" variant="outline" className="w-full">View Full History</Button>
                      </div>
                    </div>
                    <div>
                       <h4 className="font-medium text-zinc-500 mb-4">Weekly Entry/Exit Trend</h4>
                       <div className="h-60">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={ANALYTICS_DATA}>
                             <XAxis dataKey="name" fontSize={10} stroke="#71717a" />
                             <YAxis fontSize={10} stroke="#71717a" />
                             <Tooltip 
                                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#f4f4f5' }}
                             />
                             <Line type="monotone" dataKey="entries" stroke="#6366f1" strokeWidth={2} />
                          </LineChart>
                        </ResponsiveContainer>
                       </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

           {/* M5 Details */}
           {isModelActive(ModelType.ASSETS) && (
            <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-900">
              <div 
                className="p-4 flex justify-between items-center cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                onClick={() => setExpandedModel(expandedModel === ModelType.ASSETS ? null : ModelType.ASSETS)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-lg"><Box size={20} /></div>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">Asset & Pet Monitoring</h3>
                </div>
                <span>{expandedModel === ModelType.ASSETS ? '−' : '+'}</span>
              </div>
              {expandedModel === ModelType.ASSETS && (
                <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
                   <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-3 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded">
                        <h4 className="text-red-700 dark:text-red-400 font-bold mb-2 flex items-center gap-2">
                          <AlertTriangle size={16} /> Restricted Area Alerts
                        </h4>
                        <ul className="text-sm space-y-1 text-zinc-600 dark:text-zinc-400">
                          <li>• "Rex" (Dog) crossed South Gate at 09:12 AM</li>
                        </ul>
                      </div>
                      <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 rounded">
                         <h4 className="font-bold mb-2 text-zinc-700 dark:text-zinc-300">Object Movement</h4>
                         <ul className="text-sm space-y-1 text-zinc-600 dark:text-zinc-400">
                           <li>• Red Bicycle moved by Unknown Person (02:00 PM)</li>
                           <li>• Package delivered to Porch (10:30 AM)</li>
                         </ul>
                      </div>
                   </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};