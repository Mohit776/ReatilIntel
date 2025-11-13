import React from 'react';

const CashierAction = ({ activeCustomer, transactionAmount, setTransactionAmount, mobileNumber,     // NEW PROP: Value of the phone number
  setMobileNumber, onSubmit, isLoading }) => {
  // If no customer is active, don't show this pane
  if (!activeCustomer) return null;

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg animate-pulse">
      <h2 className="text-2xl font-semibold mb-4">Pane 2: Cashier Action</h2>

      {/* --- New Customer Alert --- */}
      {activeCustomer.is_new && (
        <div className="bg-green-600 text-white p-3 rounded-lg mb-4">
          New Customer Detected! ID: {activeCustomer.customer_id.substring(0, 8)}...
        </div>
      )}

      {/* --- Returning Customer Alert (WITH TIER INFO) --- */}
      {!activeCustomer.is_new && (
        <div className="bg-yellow-500 text-black p-3 rounded-lg mb-4">
          Welcome Back, Customer (Visits: {activeCustomer.visits})

          {activeCustomer.tier === 'High Value' && (
            <span className="block font-bold text-red-700 text-lg mt-2">
              !! HIGH VALUE CUSTOMER !!
            </span>
          )}
          {activeCustomer.tier === 'Medium Value' && (
            <span className="block font-bold text-blue-700 text-lg mt-2">
              Medium Value Customer
            </span>
          )}
        </div>
      )}

      {/* --- NEW: Mobile Number Input --- */}
      {/* This input allows the cashier to enter or see the pre-filled number */}
      <label className="block text-sm font-medium mb-2">Mobile Number:</label>
      <input
        type="text"
        value={mobileNumber}
        onChange={(e) => setMobileNumber(e.target.value)}
        placeholder="Enter customer mobile (Optional)"
        className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 mb-4"
      />

      <label className="block text-sm font-medium mb-2">Transaction Amount:</label>
      <input
        type="number"
        value={transactionAmount}
        onChange={(e) => setTransactionAmount(e.target.value)}
        placeholder="Enter amount (e.g., 150.0)"
        className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600"
      />
      <button
        onClick={onSubmit}
        disabled={isLoading}
        className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg mt-4 disabled:opacity-50"
      >
        {isLoading ? "Submitting..." : "2. Submit"}
      </button>
    </div>
  );
};

export default CashierAction;