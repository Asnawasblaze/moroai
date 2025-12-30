import React from 'react';

export const Docs = () => {
  return (
    <div className="max-w-4xl mx-auto pt-20 pb-20 px-6 min-h-screen">
      <div className="prose dark:prose-invert max-w-none">
        <h1>Documentation</h1>
        <p className="lead">
          Learn how to integrate Moro AI with your existing IP cameras, webcams, or mobile devices.
        </p>

        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-900/50 my-8">
          <h3 className="text-yellow-800 dark:text-yellow-200 mt-0">Beta Access</h3>
          <p className="mb-0 text-yellow-700 dark:text-yellow-300">
            Moro AI is currently in public beta. Some features may require specific hardware acceleration.
          </p>
        </div>

        <h2>Quick Start</h2>
        <p>
          To get started, simply create an account and allow camera permissions in your browser. 
          Moro AI processes video feeds locally using WebAssembly where possible to ensure privacy and low latency.
        </p>

        <h3>Supported Devices</h3>
        <ul>
          <li>Standard USB Webcams</li>
          <li>RTSP IP Streams (via Bridge)</li>
          <li>Android/iOS Devices (via Web Browser)</li>
        </ul>

        <h3>Model Configuration</h3>
        <p>
          Navigate to your dashboard to toggle specific models. 
          <strong>Note:</strong> Running multiple models simultaneously increases CPU/GPU usage.
        </p>
      </div>
    </div>
  );
};