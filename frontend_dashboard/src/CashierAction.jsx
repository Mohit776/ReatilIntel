import React from 'react';



const CashierAction = ({ activeCustomer, transactionAmount, setTransactionAmount, mobileNumber,     // NEW PROP: Value of the phone number
  setMobileNumber, onSubmit, isLoading }) => {
  // If no customer is active, don't show this pane
  if (!activeCustomer) return null;

  return (
    <div className="bg-slate-900/80 backdrop-blur-md p-6 rounded-lg border border-cyan-900/50 shadow-lg relative overflow-hidden">

      {/* DECORATIVE ELEMENTS */}
      <div className="absolute top-0 right-0 p-2 opacity-20">
        <div className="flex gap-1">
          <div className="w-1 h-1 bg-cyan-500 rounded-full"></div>
          <div className="w-1 h-1 bg-cyan-500 rounded-full"></div>
          <div className="w-1 h-1 bg-cyan-500 rounded-full"></div>
        </div>
      </div>

      <h2 className="text-xl font-bold text-cyan-400 mb-6 flex items-center gap-2 uppercase tracking-wider border-b border-cyan-900/30 pb-2">
        <span className="text-2xl">⌨️</span> Action Console
      </h2>

      {/* --- New Customer Alert --- */}
      {activeCustomer.is_new && (
        <div className="bg-emerald-900/30 border border-emerald-500/50 text-emerald-400 p-4 rounded-lg mb-6 animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.2)]">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🆕</span>
            <div>
              <p className="font-bold uppercase tracking-wider">New Customer Detected</p>
              <p className="text-xs font-mono opacity-80">ID: {activeCustomer.customer_id.substring(0, 8)}...</p>
            </div>
          </div>
        </div>
      )}

      {/* --- Returning Customer Alert (WITH TIER INFO) --- */}
      {!activeCustomer.is_new && (
        <div className={`p-4 rounded-lg mb-6 border ${activeCustomer.tier === 'High Value'
          ? 'bg-red-900/30 border-red-500/50 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
          : activeCustomer.tier === 'Medium Value'
            ? 'bg-blue-900/30 border-blue-500/50 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
            : 'bg-yellow-900/30 border-yellow-500/50 text-yellow-400'
          }`}>
          <div className="flex items-center gap-3">
            <span className="text-2xl">
              {activeCustomer.tier === 'High Value' ? '👑' : activeCustomer.tier === 'Medium Value' ? '💎' : '👋'}
            </span>
            <div>
              <p className="font-bold uppercase tracking-wider">
                {activeCustomer.tier === 'High Value' ? 'High Value Client' : activeCustomer.tier === 'Medium Value' ? 'Medium Value Client' : 'Returning Customer'}
              </p>
              <p className="text-xs font-mono opacity-80">Visits: {activeCustomer.visits}</p>
            </div>
          </div>
        </div>
      )}

      {/* --- NEW: Mobile Number Input --- */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-cyan-500 mb-1 uppercase tracking-wider">Mobile Number</label>
          <div className="relative group">
            <input
              type="text"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="Enter customer mobile"
              className="w-full bg-slate-800/50 border border-slate-600 text-cyan-100 p-3 rounded focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-mono placeholder:text-slate-600"
            />
            <div className="absolute inset-0 border border-cyan-500/0 group-hover:border-cyan-500/30 rounded pointer-events-none transition-all"></div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-cyan-500 mb-1 uppercase tracking-wider">Transaction Amount</label>
          <div className="relative group">
            <input
              type="number"
              value={transactionAmount}
              onChange={(e) => setTransactionAmount(e.target.value)}
              placeholder="0.00"
              className="w-full bg-slate-800/50 border border-slate-600 text-cyan-100 p-3 rounded focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-mono placeholder:text-slate-600"
            />
            <div className="absolute inset-0 border border-cyan-500/0 group-hover:border-cyan-500/30 rounded pointer-events-none transition-all"></div>
          </div>
        </div>

        <button
          onClick={onSubmit}
          disabled={isLoading}
          className="w-full bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-500/50 text-emerald-400 font-bold py-4 px-4 rounded-lg mt-6 disabled:opacity-50 transition-all duration-300 uppercase tracking-widest hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] group relative overflow-hidden"
        >
          <span className="relative z-10 flex items-center justify-center gap-2">
            {isLoading ? "Processing..." : "[ SUBMIT TRANSACTION ]"}
          </span>
          <div className="absolute inset-0 bg-emerald-500/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
        </button>
      </div>
    </div>
  );
};

export default CashierAction;