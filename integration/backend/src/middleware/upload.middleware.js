import multer from "multer";
const allowedTypes = [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
];
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },
    fileFilter: (req, file, cb) => {
        if (!allowedTypes.includes(file.mimetype)) {
            return cb(new Error("Only PDF, PNG, JPG and DOCX files are allowed"));
        }
        cb(null, true);
    }
});
export const uploadAttachment = (req, res, next) => {
    upload.single("file")(req, res, (error) => {
        if (error) {
            if (error.code === "LIMIT_FILE_SIZE") {
                return res.status(413).json({
                    error: "File size must not exceed 5 MB"
                });
            }
            return res.status(400).json({
                error: error.message
            });
        }
        next();
    });
};