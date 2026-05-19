require('dotenv').config();
const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/logger');
const registrationRoutes = require('./routes/registrations');
const { initSchema } = require('./db/database');

const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);

app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
}));
app.use(express.json());
app.use(requestLogger);

app.use('/api', registrationRoutes);

app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));

app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal server error.',
    ...(process.env.NODE_ENV !== 'production' && { message: err.message }),
  });
});

initSchema()
  .then(() => {
    app.listen(PORT, () => console.log(`InnovateFest API → http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });

module.exports = app;
