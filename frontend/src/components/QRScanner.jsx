import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

const QRScanner = ({ onScan, onError }) => {
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef(null);
  const html5QrCodeRef = useRef(null);

  const startScanning = async () => {
    try {
      html5QrCodeRef.current = new Html5Qrcode("qr-reader");
      
      await html5QrCodeRef.current.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        (decodedText) => {
          try {
            const data = JSON.parse(decodedText);
            if (data.certificateId) {
              onScan(data.certificateId);
              stopScanning();
            }
          } catch (e) {
            onScan(decodedText);
            stopScanning();
          }
        },
        (errorMessage) => {
          // Ignore scanning errors
        }
      );
      
      setScanning(true);
    } catch (err) {
      onError(err.message || 'Failed to start camera');
    }
  };

  const stopScanning = async () => {
    if (html5QrCodeRef.current) {
      try {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current.clear();
      } catch (err) {
        console.error('Error stopping scanner:', err);
      }
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, []);

  return (
    <div className="qr-scanner">
      <div id="qr-reader" style={{ width: '100%' }}></div>
      
      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        {!scanning ? (
          <button onClick={startScanning} className="btn btn-primary">
            Start QR Scanner
          </button>
        ) : (
          <button onClick={stopScanning} className="btn btn-danger">
            Stop Scanner
          </button>
        )}
      </div>
    </div>
  );
};

export default QRScanner;
