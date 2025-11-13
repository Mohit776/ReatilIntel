import React from 'react'
import { useState, useRef, useEffect } from 'react';
import * as api from '../apiService';

import CheckoutCamera from '../CheckoutCamera';
import CashierAction from '../CashierAction';
import ManagerAnalytics from '../ManagerAnalytics';
import LiveVIPAlerts from '../LiveVIPAlerts';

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
    <div className="min-h-screen bg-gray-900 text-white p-8">
      
      <h1 className="text-4xl font-bold text-center mb-8">
        RetailIntel Dashboard
      </h1>

      <div className="flex flex-col md:flex-row gap-8">

        {/* LEFT SIDE */}
        <div className="flex-1 flex flex-col gap-8">

          <CheckoutCamera 
            webcamRef={webcamRef}
            onDetect={handleDetectCustomer}
            onAutoDetect={handleAutoDetect}
            isLoading={isLoading}
          />

          <CashierAction 
            activeCustomer={activeCustomer}
            transactionAmount={transactionAmount}
            setTransactionAmount={setTransactionAmount}
            mobileNumber={mobileNumber}
            setMobileNumber={setMobileNumber}
            onSubmit={handleSubmitTransaction}
            isLoading={isLoading}
          />

          {error && (
            <div className="bg-red-600 p-4 rounded-lg">{error}</div>
          )}
        </div>

        {/* VIP FEED */}
        <LiveVIPAlerts alerts={vipAlerts} />

        {/* ANALYTICS (if needed) */}
        {/* <ManagerAnalytics data={analyticsData} /> */}
      </div>
    </div>
  );
}
