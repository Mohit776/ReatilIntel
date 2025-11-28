import React from 'react';

const LiveVIPAlerts = ({ alerts = [] }) => {
  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-slate-700 bg-slate-900/50 backdrop-blur flex justify-between items-center">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 uppercase tracking-wider">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
          </span>
          Live VIP Feed
        </h2>
        <span className="text-xs text-cyan-500 font-mono border border-cyan-500/30 px-2 py-1 rounded bg-cyan-900/20">
          STREAMING
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar bg-black/20">
        {alerts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 italic opacity-50">
            <div className="animate-pulse mb-2 text-4xl">📡</div>
            <p>Scanning for VIP activity...</p>
          </div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded border-l-4 shadow-lg animate-fade-in-down relative overflow-hidden group transition-all hover:scale-[1.02] ${alert.tier === 'High Value'
                  ? 'bg-red-900/10 border-red-500 border-t border-r border-b border-t-red-900/50 border-r-red-900/50 border-b-red-900/50'
                  : 'bg-blue-900/10 border-blue-500 border-t border-r border-b border-t-blue-900/50 border-r-blue-900/50 border-b-blue-900/50'
                }`}
            >
              {/* Background Glow */}
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 ${alert.tier === 'High Value' ? 'bg-red-500' : 'bg-blue-500'
                }`}></div>

              <div className="flex justify-between items-start relative z-10">
                <div>
                  <h3
                    className={`font-bold text-sm uppercase tracking-widest mb-1 ${alert.tier === 'High Value'
                        ? 'text-red-400 drop-shadow-[0_0_5px_rgba(248,113,113,0.5)]'
                        : 'text-blue-400 drop-shadow-[0_0_5px_rgba(96,165,250,0.5)]'
                      }`}
                  >
                    {alert.tier === 'High Value'
                      ? '🚨 HIGH VALUE DETECTED'
                      : '🔹 MEDIUM VALUE DETECTED'}
                  </h3>

                  <p className="text-slate-300 text-xs font-mono mt-1">
                    <span className="text-slate-500">ID:</span>{' '}
                    {alert.customer_id?.substring(0, 8) || 'Unknown'}...
                  </p>

                  {alert.mobile_number && (
                    <p className="text-emerald-400 text-xs font-mono mt-1 flex items-center gap-1">
                      <span>📞</span> {alert.mobile_number}
                    </p>
                  )}
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-mono block">
                    {alert.time}
                  </span>
                  <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded mt-2 inline-block border border-slate-700">
                    CAM-01
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LiveVIPAlerts;
