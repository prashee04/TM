const multer = require('multer');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const isPdf = file.mimetype === 'application/pdf' && file.originalname.toLowerCase().endsWith('.pdf');
    if (!isPdf) return callback(Object.assign(new Error('Only PDF files are allowed.'), { status: 400 }));
    callback(null, true);
  },
});

module.exports = upload;
