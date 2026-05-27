const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');
const { uploadDir } = require('../config/env');

// Generate QR code for certificate
const generateQRCode = async (certificateId) => {
  try {
    const qrDir = path.join(uploadDir, 'qrcodes');
    
    // Ensure directory exists
    if (!fs.existsSync(qrDir)) {
      fs.mkdirSync(qrDir, { recursive: true });
    }

    const fileName = `qr-${certificateId}-${Date.now()}.png`;
    const filePath = path.join(qrDir, fileName);
    
    // QR code data (can be a verification URL)
    const qrData = JSON.stringify({
      certificateId,
      verifyUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify/${certificateId}`
    });

    // Generate QR code
    await QRCode.toFile(filePath, qrData, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    return `/uploads/qrcodes/${fileName}`;
  } catch (error) {
    console.error('QR Code generation error:', error);
    throw new Error('Failed to generate QR code');
  }
};

module.exports = { generateQRCode };
