const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const XLSX = require('xlsx');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }
});

router.post('/convert/image', upload.single('file'), async (req, res) => {
  try {
    const { toFormat } = req.body;
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const inputPath = req.file.path;
    const outputFile = Date.now() + '-output.' + toFormat.toLowerCase();
    const outputPath = path.join(__dirname, '../outputs', outputFile);

    const validFormats = ['jpeg', 'jpg', 'png', 'webp', 'bmp', 'tiff'];
    const format = toFormat.toLowerCase() === 'jpg' ? 'jpeg' : toFormat.toLowerCase();

    if (!validFormats.includes(toFormat.toLowerCase())) {
      return res.status(400).json({ error: 'Unsupported image format' });
    }

    await sharp(inputPath).toFormat(format).toFile(outputPath);
    fs.unlinkSync(inputPath);

    res.json({
      success: true,
      downloadUrl: '/outputs/' + outputFile,
      filename: outputFile
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/convert/data', upload.single('file'), async (req, res) => {
  try {
    const { toFormat } = req.body;
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const inputPath = req.file.path;
    const outputFile = Date.now() + '-output.' + toFormat.toLowerCase();
    const outputPath = path.join(__dirname, '../outputs', outputFile);
    const ext = path.extname(req.file.originalname).toLowerCase().replace('.', '');

    let data = [];

    if (ext === 'csv' || ext === 'xlsx' || ext === 'xls') {
      const workbook = XLSX.readFile(inputPath);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      data = XLSX.utils.sheet_to_json(sheet);
    } else if (ext === 'json') {
      const raw = fs.readFileSync(inputPath, 'utf8');
      data = JSON.parse(raw);
    } else if (ext === 'xml') {
      return res.status(400).json({ error: 'XML input coming soon' });
    }

    if (toFormat.toLowerCase() === 'json') {
      fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
    } else if (toFormat.toLowerCase() === 'csv') {
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      XLSX.writeFile(wb, outputPath);
    } else if (toFormat.toLowerCase() === 'xlsx') {
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      XLSX.writeFile(wb, outputPath);
    } else if (toFormat.toLowerCase() === 'xml') {
      let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<root>\n';
      data.forEach(row => {
        xml += '  <row>\n';
        Object.entries(row).forEach(([key, val]) => {
          xml += '    <' + key + '>' + val + '</' + key + '>\n';
        });
        xml += '  </row>\n';
      });
      xml += '</root>';
      fs.writeFileSync(outputPath, xml);
    }

    fs.unlinkSync(inputPath);

    res.json({
      success: true,
      downloadUrl: '/outputs/' + outputFile,
      filename: outputFile
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/status', (req, res) => {
  res.json({
    status: 'ok',
    supportedConversions: {
      image: ['JPG', 'PNG', 'WEBP', 'BMP', 'TIFF'],
      data: ['CSV', 'JSON', 'XLSX', 'XML']
    }
  });
});

module.exports = router;
