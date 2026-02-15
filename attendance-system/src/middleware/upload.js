const multer = require('multer');
const path = require('path');
const ApiError = require('../utils/ApiError');

// Local storage configuration
const localStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../../uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        const ext = path.extname(file.originalname);
        cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    },
});

// File filter – only JPEG and PNG
const fileFilter = (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new ApiError(400, 'Only JPEG and PNG images are allowed'), false);
    }
};

// Create multer upload instance
const createUpload = () => {
    const useCloudinary = process.env.UPLOAD_MODE === 'cloudinary';

    let storage = localStorage;

    if (useCloudinary) {
        try {
            const { cloudinaryStorage } = require('../config/cloudinary');
            storage = cloudinaryStorage;
        } catch (err) {
            console.warn('Cloudinary not configured, falling back to local storage');
        }
    }

    return multer({
        storage,
        fileFilter,
        limits: {
            fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB default
        },
    });
};

const upload = createUpload();

module.exports = upload;
