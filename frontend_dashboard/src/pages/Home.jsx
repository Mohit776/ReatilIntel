import React from 'react'

import { useState, useRef, useEffect } from 'react';
import * as api from '../apiService';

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
          await api.postTransaction(activeCustomer.customer_id, transactionAmount,mobileNumber);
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
    <div>

         <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-4xl font-bold text-center mb-8">RetailIntel Dashboard</h1>

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* LEFT COLUMN: Camera & Cashier */}
        <div className="flex-1 flex flex-col gap-8">
          
          <CheckoutCamera 
            webcamRef={webcamRef} 
            onDetect={handleDetectCustomer} 
            isLoading={isLoading} 
          />

          {/* <CashierAction 
            activeCustomer={activeCustomer}
            transactionAmount={transactionAmount}
            setTransactionAmount={setTransactionAmount}
            mobileNumber={mobileNumber}       // Pass value down
            setMobileNumber={setMobileNumber} // Pass setter down
            onSubmit={handleSubmitTransaction}
            isLoading={isLoading}
          /> */}

          <Pos/>

          {error && <div className="bg-red-600 p-4 rounded-lg">{error}</div>}
        </div>
        
        {/* 1. THE NEW LIVE FEED (This is the "Control Room" view) */}
          {/* <LiveVIPAlerts alerts={vipAlerts} /> */}

        {/* RIGHT COLUMN: Analytics */}
        {/* <ManagerAnalytics data={analyticsData} /> */}

      </div>
    </div>
      
    </div>
  )
}
