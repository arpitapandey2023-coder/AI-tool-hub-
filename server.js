const express = require('express');
const multer = require('multer');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public')); // Serve HTML/CSS/JS

// Multer for file uploads (images/video)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Ensure uploads folder exists
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// Routes

// Voice Conversion: Mock API (replace with real AI like Google Speech)
app.post('/api/voice-convert', (req, res) => {
  const { text, voiceType } = req.body; // e.g., { text: "Hello", voiceType: "female" }
  // Mock response (fast: <100ms)
  const converted = `Mock AI converted: ${text} in ${voiceType} voice.`;
  res.json({ audioUrl: '/mock-audio.mp3', text: converted }); // In real: Generate audio file
});

// Image Processing: Upload and mock AI edit (e.g., filter)
app.post('/api/image-process', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
  
  // Mock AI processing (in real: Use Sharp or OpenAI Vision)
  const processedPath = req.file.path.replace('.jpg', '-processed.jpg');
  // Simulate processing delay (fast: use worker thread)
  setTimeout(() => {
    res.json({ original: req.file.path, processed: processedPath });
  }, 100); // Fast response
});

// Video Making: Generate from text/images (mock)
app.post('/api/video-make', (req, res) => {
  const { text, images } = req.body; // e.g., { text: "AI Video", images: ["img1.jpg"] }
  // Mock: In real, use FFmpeg to compile
  const videoPath = `uploads/mock-video-${Date.now()}.mp4`;
  res.json({ videoUrl: videoPath, message: `Mock video created from "${text}"` });
});

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

app.listen(PORT, () => {
  console.log(`AI Tool Server running on http://localhost:${PORT}`);
});
