import React from 'react'

import { useState, useRef, useEffect } from 'react';
import * as api from '../apiService';
import { Link } from 'react-router-dom';

// Import your new sub-components
import CheckoutCamera from '../CheckoutCamera';
import CashierAction from '../CashierAction';
import ManagerAnalytics from '../ManagerAnalytics';
import LiveVIPAlerts from '../LiveVIPAlerts'; // <--- NEW IMPORT
import { RouterProvider, createBrowserRouter, Outlet } from "react-router-dom";
import Pos from '../pos.jsx';



export default function Home() {

  const [analyticsData, setAnalyticsData] = useState([]);
  const [activeCustomer, setActiveCustomer] = useState(null);

  // --- NEW STATE: Mobile Number ---
  const [mobileNumber, setMobileNumber] = useState("");
  const [transactionAmount, setTransactionAmount] = useState("");

  // --- NEW STATE: Live VIP Alerts ---
  const [vipAlerts, setVipAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const webcamRef = useRef(null);

  // --- DATA FETCHING ---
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

  // --- HANDLERS ---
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
      const customerData = res.data;
      setActiveCustomer(customerData);

      // --- NEW LOGIC: Add to Live Alert Feed ---
      // If the detected customer is High or Medium value, push them to the live feed!
      if (customerData.tier === 'High Value' || customerData.tier === 'Medium Value') {
        const newAlert = {
          id: Date.now(), // Unique ID for the list key
          time: new Date().toLocaleTimeString(),
          customer_id: customerData.customer_id,
          tier: customerData.tier,
          mobile_number: customerData.mobile_number
        };

        // Add new alert to the TOP of the list
        setVipAlerts(prevAlerts => [newAlert, ...prevAlerts]);
      }


      // --- NEW LOGIC: Pre-fill Mobile Number ---
      // If the backend remembers this customer's number, fill it in automatically.
      if (res.data.mobile_number) {
        setMobileNumber(res.data.mobile_number);
      } else {
        // If it's a new customer (or no number saved), clear the box.
        setMobileNumber("");
      }

    } catch (err) {
      setError("Failed to detect customer. (Is the backend running?)");
    }
    setIsLoading(false);
  };

  const handleSubmitTransaction = async () => {
    if (!activeCustomer || !transactionAmount) {
      setError("No customer or amount set.");
      return;
    }
    setIsLoading(true);
    setError("");

    try {
      await api.postTransaction(activeCustomer.customer_id, transactionAmount, mobileNumber);
      setActiveCustomer(null);
      setTransactionAmount("");
      setMobileNumber("");
      await fetchAnalytics();
    } catch (err) {
      setError("Failed to submit transaction.");
    }
    setIsLoading(false);
  };
  return (
    <div className="min-h-screen bg-slate-900 text-cyan-50 p-6 font-mono selection:bg-cyan-500 selection:text-slate-900">

      {/* HEADER */}
      <header className="flex justify-between items-center mb-8 border-b border-cyan-900/50 pb-4">
        <div className="flex items-center gap-4">
          <div className="h-3 w-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]"></div>
          <h1 className="text-3xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500 uppercase">
            RetailIntel <span className="text-slate-500 text-xl">| Cashier Station</span>
          </h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right hidden md:block">
            <p className="text-xs text-cyan-500 uppercase tracking-widest">System Status</p>
            <p className="text-sm font-bold text-emerald-400">ACTIVE</p>
          </div>
          <Link to="/control" className="bg-cyan-900/30 hover:bg-cyan-500/20 border border-cyan-500/50 text-cyan-400 hover:text-cyan-300 font-bold py-2 px-6 rounded transition-all duration-300 uppercase text-sm tracking-wider hover:shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            Open Control Room
          </Link>
        </div>
      </header>

      <div className="flex flex-col md:flex-row gap-8">

        {/* LEFT COLUMN: Camera & Cashier */}
        <div className="flex-1 flex flex-col gap-8">

          <div className="relative group">
            <div className="absolute flex flex-row gap-8 -inset-0.5 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-lg opacity-30 group-hover:opacity-50 transition duration-500 blur"></div>
            <div className="relative bg-slate-900 rounded-lg border border-cyan-900/50 p-1">
              <CheckoutCamera
                webcamRef={webcamRef}
                onDetect={handleDetectCustomer}
                isLoading={isLoading}
                cameraHeight="h-[600px]"
                cameraWidth="w-[800px]"
              />
            </div>
<div>
             {activeCustomer  && (
            <div className="animate-in fade-in slide-in-from-top-4 duration-500">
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
          )}</div>

          </div>

         
          <Pos />

          {error && (
            <div className="bg-red-900/20 border border-red-500/50 text-red-400 p-4 rounded-lg flex items-center gap-3 animate-pulse">
              <span className="text-xl">⚠️</span> {error}
            </div>
          )}
        </div>

      </div>

    </div>
  )
}
