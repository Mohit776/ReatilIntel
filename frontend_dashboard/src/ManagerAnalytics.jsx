import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer } from 'recharts';

const ManagerAnalytics = ({ data }) => {
  return (
    <div className="flex-1 bg-gray-800 p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-semibold mb-4">Pane 3: Manager's Analytics</h2>
      <p className="mb-4">Total Customers: {data.length}</p>

      {/* The Chart */}
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="id" tickFormatter={(id) => id.substring(0, 4) + '...'} stroke="#888" />
            <YAxis stroke="#888" />
            <Tooltip contentStyle={{ backgroundColor: '#333' }} />
            <Legend />
            <Bar dataKey="cltv" fill="#8884d8" name="Customer Value (CLTV)" />
            <Bar dataKey="total_spent" fill="#82ca9d" name="Total Spent" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* The Customer List */}
      <h3 className="text-xl font-semibold mt-8 mb-4">Customer Tiers</h3>
      <div className="flex flex-col gap-2">
        {[...data]
          .sort((a, b) => b.cltv - a.cltv) // Sort by highest CLTV
          .map((cust) => (
            <div key={cust.id} className="bg-gray-700 p-3 rounded-lg flex justify-between">
              <div>
                <span className="font-mono text-sm">ID: {cust.id.substring(0, 8)}...</span>
                {cust.tier === 'High Value' && <span className="ml-2 bg-red-500 px-2 py-1 text-xs rounded-full">High Value</span>}
                {cust.tier === 'Medium Value' && <span className="ml-2 bg-yellow-500 px-2 py-1 text-xs rounded-full">Medium</span>}
              </div>
              <span className="font-bold text-green-400">${cust.total_spent.toFixed(2)}</span>
            </div>
        ))}
      </div>
    </div>
  );
};

export default ManagerAnalytics;