const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '../../../data');
const logFile = path.join(logDir, 'requests.log');

function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const line = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms ip=${req.ip}\n`;
    process.stdout.write(line);
    fs.appendFile(logFile, line, () => {});
  });
  next();
}

module.exports = requestLogger;
