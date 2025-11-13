import React, { useEffect } from 'react';
import Webcam from 'react-webcam';

const CheckoutCamera = ({ webcamRef, onDetect, onAutoDetect, isLoading }) => {

  // AUTO-DETECT LOOP
  useEffect(() => {
    if (!onAutoDetect) return; // prevent crash

    const interval = setInterval(() => {
      const imageSrc = webcamRef.current?.getScreenshot();
      if (!imageSrc) return;

      onAutoDetect(imageSrc);
    }, 3000);

    return () => clearInterval(interval);
  }, [webcamRef, onAutoDetect]);

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-semibold mb-4">Pane 1: Checkout Camera</h2>

      <Webcam
        audio={false}
        ref={webcamRef}
        screenshotFormat="image/jpeg"
        className="rounded-lg w-half"
      />

      <button
        onClick={onDetect}
        disabled={isLoading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg mt-4 disabled:opacity-50"
      >
        {isLoading ? "Detecting..." : "1. Detect Customer at Checkout"}
      </button>

    
    </div>
  );
};

export default CheckoutCamera;
