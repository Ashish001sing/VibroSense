// server.js
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => cb(null, 'vibration.wav'),
});
const upload = multer({ storage });

app.post('/upload', upload.single('audio'), (req, res) => {
  console.log('Audio received:', req.file.path);
  // Call Python ML script for real diagnosis
  const { exec } = require('child_process');
  exec(`python server/analyze.py "${req.file.path}"`, (err, stdout, stderr) => {
    if (err) {
      console.error('ML analysis error:', stderr);
      return res.status(500).send({ error: 'Analysis failed', details: stderr });
    }
    try {
      res.send(JSON.parse(stdout));
    } catch (parseErr) {
      res.status(500).send({ error: 'Invalid ML output', details: stdout });
    }
  });
});

app.listen(5000, () => console.log('✅ Backend running on http://localhost:5000'));