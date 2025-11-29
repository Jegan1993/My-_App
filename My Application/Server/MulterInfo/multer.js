// const multer = require("multer");
// const path = require("path")
// const storage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, './upload/');
//     },
//     filename: (req, file, cb) => {
//         cb(null, Date.now() + path.extname(file.originalname));
//     }
// });

// const fileFilter = (req, file, cb) => {
//     const fileType = ["image/png", "image/jpeg"]
//     if (fileType.includes(file.mimetype)) {
//         cb(null, true);
//     } else {
//         cb(new Error('Not an image!'), false);
//     }
// };

// const upload = multer({ storage, fileFilter })
// module.exports = upload


const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure upload directory exists
const uploadDir = "./upload/";
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Configure Multer storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); // Unique file name
    }
});

// File type validation
const fileFilter = (req, file, cb) => {
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only .png, .jpg and .jpeg format allowed!"), false);
    }
};

const upload = multer({ storage, fileFilter });

module.exports = upload;
