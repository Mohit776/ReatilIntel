import React from 'react'
import { useState, useRef, useEffect } from 'react';
import * as api from '../apiService';

import CheckoutCamera from '../CheckoutCamera';
import CashierAction from '../CashierAction';
import ManagerAnalytics from '../ManagerAnalytics';
import LiveVIPAlerts from '../LiveVIPAlerts';
import { Link } from 'react-router-dom';

export default function Home() {

  const [analyticsData, setAnalyticsData] = useState([]);
  const [activeCustomer, setActiveCustomer] = useState(null);

  const [mobileNumber, setMobileNumber] = useState("");
  const [transactionAmount, setTransactionAmount] = useState("");

  const [vipAlerts, setVipAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const webcamRef = useRef(null);

  // -----------------------------
  // FETCH ANALYTICS
  // -----------------------------
  const fetchAnalytics = async () => {
    try {
      const res = await api.getAnalytics();
      setAnalyticsData(res.data);
    } catch (err) {
      setError("Failed to fetch analytics");
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  // -----------------------------
  // HANDLE CUSTOMER DETECTED
  // (Shared by manual + auto)
  // -----------------------------
  const handleCustomerDetected = (customerData) => {
    setActiveCustomer(customerData);

    // VIP Alerts (High or Medium tier)
    if (customerData.tier === 'High Value' || customerData.tier === 'Medium Value') {
      const newAlert = {
        id: Date.now(),
        time: new Date().toLocaleTimeString(),
        customer_id: customerData.customer_id,
        tier: customerData.tier,
        mobile_number: customerData.mobile_number
      };

      setVipAlerts(prev => [newAlert, ...prev]);
    }

    // Pre-fill mobile if available
    setMobileNumber(customerData.mobile_number || "");
  };

  // -----------------------------
  // OLD MANUAL DETECTION (still works)
  // -----------------------------
  const handleDetectCustomer = async () => {
    setIsLoading(true);
    setError("");
    setActiveCustomer(null);

    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) {
      setError("Could not get webcam image.");
      setIsLoading(false);
      return;
    }

    try {
      const res = await api.detectCustomer(imageSrc);
      handleCustomerDetected(res.data);
    } catch (err) {
      setError("Failed to detect customer. (Is backend running?)");
    }

    setIsLoading(false);
  };

  // -----------------------------
  // AUTO-DETECTION LOGIC
  // -----------------------------
  const handleAutoDetect = async (imageSrc) => {
    try {
      const res = await api.detectCustomer(imageSrc);

      if (res.data && res.data.customer_id) {
        handleCustomerDetected(res.data);
      }
    } catch (err) {
      console.log("Auto detect failed", err);
    }
  };

  // -----------------------------
  // SUBMIT TRANSACTION
  // -----------------------------
  const handleSubmitTransaction = async () => {
    if (!activeCustomer || !transactionAmount) {
      setError("No customer or amount set.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await api.postTransaction(
        activeCustomer.customer_id,
        transactionAmount,
        mobileNumber
      );

      setActiveCustomer(null);
      setTransactionAmount("");
      setMobileNumber("");

      await fetchAnalytics();
    } catch (err) {
      setError("Failed to submit transaction.");
    }

    setIsLoading(false);
  };

  // -----------------------------
  // RENDER UI
  // -----------------------------
  return (
    <div className="min-h-screen bg-slate-900 text-cyan-50 p-6 font-mono selection:bg-cyan-500 selection:text-slate-900">

      {/* HEADER */}
      <header className="flex justify-between items-center mb-8 border-b border-cyan-900/50 pb-4">
        <div className="flex items-center gap-4">
          <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]"></div>
          <h1 className="text-3xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 uppercase">
            RetailIntel <span className="text-slate-500 text-xl">| Control Room</span>
          </h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right hidden md:block">
            <p className="text-xs text-cyan-500 uppercase tracking-widest">System Status</p>
            <p className="text-sm font-bold text-emerald-400">ONLINE</p>
          </div>
          <Link to="/" className="bg-cyan-900/30 hover:bg-cyan-500/20 border border-cyan-500/50 text-cyan-400 hover:text-cyan-300 font-bold py-2 px-6 rounded transition-all duration-300 uppercase text-sm tracking-wider hover:shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            Switch to Cashier
          </Link>
        </div>
      </header>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">

        {/* LEFT COLUMN - CAMERA & ACTIONS */}
        <div className="lg:col-span-8 flex flex-col gap-6 h-full overflow-y-auto pr-2 custom-scrollbar">

          {/* CAMERA FEED */}
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg opacity-30 group-hover:opacity-50 transition duration-500 blur"></div>
            <div className="relative bg-slate-900 rounded-lg border border-cyan-900/50 p-1">
              <CheckoutCamera
                webcamRef={webcamRef}
                onDetect={handleDetectCustomer}
                onAutoDetect={handleAutoDetect}
                isLoading={isLoading}
                cameraHeight="h-[600px]"
                cameraWidth="w-full"
              />
            </div>
          </div>

          {/* ACTION PANEL */}
          <div className="relative">
            <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-500"></div>
            <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-cyan-500"></div>
            <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-cyan-500"></div>
            <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-500"></div>

            <CashierAction
              activeCustomer={activeCustomer}
              transactionAmount={transactionAmount}
              setTransactionAmount={setTransactionAmount}
              mobileNumber={mobileNumber}
              setMobileNumber={setMobileNumber}
              onSubmit={handleSubmitTransaction}
              isLoading={isLoading}
            />
          </div>

          {error && (
            <div className="bg-red-900/20 border border-red-500/50 text-red-400 p-4 rounded-lg flex items-center gap-3 animate-pulse">
              <span className="text-xl">⚠️</span> {error}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN - VIP FEED */}
        <div className="lg:col-span-4 h-full flex flex-col">
          <div className="flex-1 bg-slate-800/50 backdrop-blur-sm rounded-lg border border-slate-700 overflow-hidden flex flex-col">
            <LiveVIPAlerts alerts={vipAlerts} />
          </div>
        </div>

      </div>
    </div>
  );
}
