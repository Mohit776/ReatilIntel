import React from 'react';

const LiveVIPAlerts = ({ alerts = [] }) => {
  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700 mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
          </span>
          Control Room: Live VIP Feed
        </h2>
        <span className="text-xs text-gray-400 uppercase tracking-wider">Real-time</span>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
        {alerts.length === 0 ? (
          <div className="text-gray-500 text-center italic py-8">
            No VIP activity detected yet...
          </div>
        ) : (
          alerts.map((alert) => (
            <div 
              key={alert.id}
              className={`p-4 rounded-l border-l-4 shadow-sm animate-fade-in-down ${
                alert.tier === 'High Value'
                  ? 'bg-gray-700 border-red-500'
                  : 'bg-gray-700 border-blue-500'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3
                    className={`font-bold text-lg ${
                      alert.tier === 'High Value'
                        ? 'text-red-400'
                        : 'text-blue-400'
                    }`}
                  >
                    {alert.tier === 'High Value'
                      ? '🚨 HIGH VALUE CLIENT'
                      : '🔹 MEDIUM VALUE CLIENT'}
                  </h3>

                  <p className="text-white text-sm mt-1">
                    <span className="text-gray-400">ID:</span>{' '}
                    {alert.customer_id?.substring(0, 8) || 'Unknown'}...
                  </p>

                  {alert.mobile_number && (
                    <p className="text-green-400 text-sm font-mono mt-1">
                      📞 {alert.mobile_number}
                    </p>
                  )}
                </div>

                <div className="text-right">
                  <span className="text-xs text-gray-400 block">
                    {alert.time}
                  </span>
                  <span className="text-xs bg-gray-900 text-gray-300 px-2 py-1 rounded mt-2 inline-block">
                    Checkout Cam 1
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
