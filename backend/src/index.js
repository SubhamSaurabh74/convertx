const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const routes = require('./routes');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/outputs', express.static(path.join(__dirname, '../outputs')));

app.use('/api', routes);

app.get('/', (req, res) => {
  res.json({ message: 'ConvertX API is running!' });
});

setInterval(() => {
  const folders = ['uploads', 'outputs'];
  folders.forEach(folder => {
    const dir = path.join(__dirname, '..', folder);
    fs.readdir(dir, (err, files) => {
      if (err) return;
      files.forEach(file => {
        const filePath = path.join(dir, file);
        fs.stat(filePath, (err, stats) => {
          if (err) return;
          const now = Date.now();
          const fileAge = now - stats.mtimeMs;
          if (fileAge > 3600000) fs.unlink(filePath, () => {});
        });
      });
    });
  });
}, 3600000);

app.listen(PORT, () => {
  console.log(`ConvertX server running on http://localhost:${PORT}`);
});
