import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Helper to ensure directories exist
const ensureDirExists = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

// Create disk storage for dynamic folders
const getStorage = (subfolder) => {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      const destPath = path.join('uploads', subfolder);
      ensureDirExists(destPath);
      cb(null, destPath);
    },
    filename: (req, file, cb) => {
      // Create a unique filename
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
    },
  });
};

// File filter (PDF, JPG, PNG)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF, JPG, JPEG, and PNG files are allowed!'), false);
  }
};

// Define limits (e.g. 5MB)
const limits = { fileSize: 5 * 1024 * 1024 };

export const uploadProfile = multer({
  storage: getStorage('profile'),
  fileFilter,
  limits,
});

export const uploadReport = multer({
  storage: getStorage('reports'),
  fileFilter,
  limits,
});

export const uploadPrescription = multer({
  storage: getStorage('prescriptions'),
  fileFilter,
  limits,
});
