import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from "uuid";

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (_, file, cb) => {
    cb(null, `${uuidv4()}${path.extname(file.originalname)}`);
  },
});


export const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (_, file, cb) => {
        const allowed = /jpeg|jpg|png|webp/;
        const ext = allowed.test(file.mimetype);
        if (ext) {
            return cb(null, true);
        }
        cb(new Error("Only image files are allowed!"));
    }
});