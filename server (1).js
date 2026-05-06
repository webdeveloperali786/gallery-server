const express = require('express');
const multer  = require('multer');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');

const app  = express();
const PORT = process.env.PORT || 3000;

// Folder jahan photos save hongi
const UPLOAD_DIR = path.join(__dirname, 'received_photos');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Sirf images allowed hain'));
  }
});

app.use(cors());
app.use(express.static(__dirname));

// Home page — test karne ke liye
app.get('/', (req, res) => {
  res.send('Server chal raha hai! Upload endpoint: /api/upload');
});

// Photo upload endpoint
app.post('/api/upload', upload.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Koi file nahi mili' });
  console.log('Photo receive hui:', req.file.originalname);
  res.json({ success: true, filename: req.file.filename });
});

// Received photos ki list
app.get('/api/photos', (req, res) => {
  try {
    const files = fs.readdirSync(UPLOAD_DIR).map(f => ({
      name: f,
      size: fs.statSync(path.join(UPLOAD_DIR, f)).size
    }));
    res.json({ count: files.length, photos: files });
  } catch (e) {
    res.json({ count: 0, photos: [] });
  }
});

app.listen(PORT, () => {
  console.log('Server chal raha hai port:', PORT);
});
