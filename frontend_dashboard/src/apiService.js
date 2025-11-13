import axios from 'axios';

// Mohit's backend URL
const API_URL = 'http://127.0.0.1:8000';

export const detectCustomer = (image_base64) => {
  return axios.post(`${API_URL}/detect_customer`, { image_base64 });
};

// UPDATED: Now accepts mobile_number
export const postTransaction = (customer_id, amount, mobile_number) => {
  const numericAmount = parseFloat(amount);
  return axios.post(`${API_URL}/transaction`, { 
    customer_id, 
    amount: numericAmount,
    mobile_number // Send it to backend
  });
};

export const getAnalytics = () => {
  return axios.get(`${API_URL}/analytics`);
}; 