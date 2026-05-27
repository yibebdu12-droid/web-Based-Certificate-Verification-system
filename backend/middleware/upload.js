const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { uploadDir, maxFileSize } = require('../config/env');

// Ensure upload directories exist
const createUploadDirs = () => {
  const dirs = [
    uploadDir,
    path.join(uploadDir, 'documents'),
    path.join(uploadDir, 'corrections'),
    path.join(uploadDir, 'certificates'),
    path.join(uploadDir, 'qrcodes'),
    path.join(uploadDir, 'profiles'),
  ];
  dirs.forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });
};

createUploadDirs();

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let folder = 'documents';
    const p = req.path || '';
    if (p.includes('correction')) {
      folder = 'corrections';
    } else if (p.includes('certificate')) {
      folder = 'certificates';
    } else if (p.includes('profile') || p.includes('register')) {
      // Both student self-upload and school registration go to profiles
      folder = 'profiles';
    }
    cb(null, path.join(uploadDir, folder));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'photo-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter — images only for photos, broader for documents
const fileFilter = (req, file, cb) => {
  const p = req.path || '';
  if (p.includes('profile') || p.includes('register')) {
    // Photo upload: images only
    const allowed = /jpeg|jpg|png/;
    if (allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error('Only JPEG/JPG/PNG images are allowed for photos'));
  }
  // Documents: images + pdf + word
  const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  if (mimetype && extname) return cb(null, true);
  cb(new Error('Only images, PDF, and Word documents are allowed'));
};

const upload = multer({
  storage,
  limits: { fileSize: maxFileSize },
  fileFilter
});

module.exports = upload;
