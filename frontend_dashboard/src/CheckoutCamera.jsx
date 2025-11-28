import React, { useEffect } from 'react';
import Webcam from 'react-webcam';

const CheckoutCamera = ({ webcamRef, onDetect, onAutoDetect, isLoading, cameraHeight = "h-64 md:h-96", cameraWidth = "w-full" }) => {

  // AUTO-DETECT LOOP
  useEffect(() => {
    if (!onAutoDetect) return; // prevent crash

    const interval = setInterval(() => {
      const imageSrc = webcamRef.current?.getScreenshot();
      if (!imageSrc) return;

      onAutoDetect(imageSrc);
    }, 15000);

    return () => clearInterval(interval);
  }, [webcamRef, onAutoDetect]);

  return (
    <div className={`bg-black/40 p-4 rounded-lg relative overflow-hidden group ${cameraWidth}`}>
      {/* SCANLINE EFFECT */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 pointer-events-none bg-[length:100%_4px,3px_100%]"></div>

      <div className="flex justify-between items-center mb-4 relative z-20">
        <h2 className="text-xl font-bold text-cyan-400 flex items-center gap-2 uppercase tracking-wider">
          <span className="text-2xl">📷</span> CAM-01 | Checkout
        </h2>
        <div className="flex items-center gap-2">
          <span className="animate-pulse h-2 w-2 rounded-full bg-red-500"></span>
          <span className="text-xs text-red-500 font-bold tracking-widest">LIVE FEED</span>
        </div>
      </div>

      <div className={`relative border-2 border-slate-700 rounded-lg overflow-hidden bg-black ${cameraHeight}`}>
        {/* CORNER ACCENTS */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-cyan-500 z-20"></div>
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-cyan-500 z-20"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-cyan-500 z-20"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-cyan-500 z-20"></div>

        <Webcam
          audio={false}
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          className="w-full h-full object-cover opacity-90"
        />
      </div>

      <button
        onClick={onDetect}
        disabled={isLoading}
        className="w-full bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-500/50 text-cyan-400 font-bold py-4 px-4 rounded-lg mt-4 disabled:opacity-50 transition-all duration-300 uppercase tracking-widest hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] relative overflow-hidden group"
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Scanning...
            </>
          ) : (
            <>
              <span>[ SCAN CUSTOMER ]</span>
            </>
          )}
        </span>
      </button>
    </div>
  );
};

export default CheckoutCamera;
