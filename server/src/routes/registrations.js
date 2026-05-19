const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const { db } = require('../db/database');

const router = express.Router();

const VALID_SKILLS = [
  'Web Development', 'Mobile Development', 'AI/ML', 'Data Science',
  'Blockchain', 'IoT', 'UI/UX Design', 'DevOps', 'Cybersecurity',
  'Game Development', 'Cloud Computing', 'Embedded Systems',
];

const registrationRules = [
  body('full_name')
    .trim().notEmpty().withMessage('Full name is required')
    .isLength({ max: 100 }).withMessage('Full name must be at most 100 characters'),

  body('email')
    .trim().notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail()
    .isLength({ max: 254 }).withMessage('Email too long'),

  body('college')
    .trim().notEmpty().withMessage('College is required')
    .isLength({ max: 200 }).withMessage('College name must be at most 200 characters'),

  body('year')
    .notEmpty().withMessage('Year of study is required')
    .isInt({ min: 1, max: 5 }).withMessage('Year must be between 1 and 5')
    .toInt(),

  body('skills')
    .isArray({ min: 1 }).withMessage('Select at least one skill')
    .custom((arr) => {
      if (!arr.every((s) => VALID_SKILLS.includes(s)))
        throw new Error('One or more skills are invalid');
      return true;
    }),

  body('motivation')
    .trim().notEmpty().withMessage('Motivation statement is required')
    .isLength({ min: 50 }).withMessage('Motivation must be at least 50 characters')
    .isLength({ max: 500 }).withMessage('Motivation must be at most 500 characters'),
];

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(422).json({ error: 'Validation failed', details: errors.array() });
  next();
}

function formatRow(row) {
  if (!row) return row;
  return {
    ...row,
    skills: (() => { try { return JSON.parse(row.skills); } catch { return [row.skills]; } })(),
  };
}

// POST /api/register
router.post('/register', registrationRules, handleValidation, async (req, res, next) => {
  const { full_name, email, college, year, skills, motivation } = req.body;
  try {
    const existing = await db('registrations').where({ email }).first();
    if (existing)
      return res.status(409).json({ error: 'This email is already registered.' });

    const [id] = await db('registrations').insert({
      full_name, email, college,
      year: Number(year),
      skills: JSON.stringify(skills),
      motivation,
    });

    const created = await db('registrations').where({ id }).first();
    return res.status(201).json({ message: 'Registration successful!', registration: formatRow(created) });
  } catch (err) {
    if (err.message?.includes('UNIQUE constraint failed'))
      return res.status(409).json({ error: 'This email is already registered.' });
    next(err);
  }
});

// GET /api/registrations
router.get(
  '/registrations',
  [
    query('search').optional().trim().isLength({ max: 200 }),
    query('sortBy').optional().isIn(['created_at', 'year', 'full_name', 'college']),
    query('order').optional().isIn(['asc', 'desc']),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('status').optional().isIn(['pending', 'approved', 'rejected', 'all']),
  ],
  handleValidation,
  async (req, res, next) => {
    const {
      search = '',
      sortBy = 'created_at',
      order = 'desc',
      page = 1,
      limit = 20,
      status = 'all',
    } = req.query;

    const allowedSort = { created_at: 1, year: 1, full_name: 1, college: 1 };
    const col = allowedSort[sortBy] ? sortBy : 'created_at';
    const dir = order === 'asc' ? 'asc' : 'desc';
    const offset = (page - 1) * limit;
    const like = `%${search}%`;

    try {
      let baseQuery = db('registrations').where((q) => {
        q.where('full_name', 'like', like)
          .orWhere('college', 'like', like)
          .orWhere('skills', 'like', like);
      });
      if (status !== 'all') baseQuery = baseQuery.andWhere({ status });

      const [{ total }] = await baseQuery.clone().count('* as total');
      const rows = await baseQuery.clone().orderBy(col, dir).limit(limit).offset(offset);

      return res.json({
        total: Number(total),
        page,
        limit,
        pages: Math.ceil(Number(total) / limit),
        registrations: rows.map(formatRow),
      });
    } catch (err) { next(err); }
  }
);

// GET /api/registrations/:id
router.get(
  '/registrations/:id',
  [param('id').isInt({ min: 1 }).toInt()],
  handleValidation,
  async (req, res, next) => {
    try {
      const row = await db('registrations').where({ id: req.params.id }).first();
      if (!row) return res.status(404).json({ error: 'Registration not found.' });
      return res.json(formatRow(row));
    } catch (err) { next(err); }
  }
);

// PATCH /api/registrations/:id/status
router.patch(
  '/registrations/:id/status',
  [
    param('id').isInt({ min: 1 }).toInt(),
    body('status').isIn(['pending', 'approved', 'rejected']).withMessage('Invalid status'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const count = await db('registrations').where({ id: req.params.id }).update({ status: req.body.status });
      if (count === 0) return res.status(404).json({ error: 'Registration not found.' });
      const updated = await db('registrations').where({ id: req.params.id }).first();
      return res.json(formatRow(updated));
    } catch (err) { next(err); }
  }
);

// DELETE /api/registrations/:id
router.delete(
  '/registrations/:id',
  [param('id').isInt({ min: 1 }).toInt()],
  handleValidation,
  async (req, res, next) => {
    try {
      const count = await db('registrations').where({ id: req.params.id }).delete();
      if (count === 0) return res.status(404).json({ error: 'Registration not found.' });
      return res.json({ message: 'Registration deleted.' });
    } catch (err) { next(err); }
  }
);

// GET /api/stats
router.get('/stats', async (_req, res, next) => {
  try {
    const [{ total }] = await db('registrations').count('* as total');
    const byStatus = await db('registrations').select('status').count('* as n').groupBy('status');
    const byYear = await db('registrations').select('year').count('* as n').groupBy('year').orderBy('year');
    const recent = await db('registrations').orderBy('created_at', 'desc').limit(5);
    return res.json({
      total: Number(total),
      byStatus: byStatus.map((r) => ({ status: r.status, n: Number(r.n) })),
      byYear: byYear.map((r) => ({ year: r.year, n: Number(r.n) })),
      recent: recent.map(formatRow),
    });
  } catch (err) { next(err); }
});

// POST /api/admin/login
router.post(
  '/admin/login',
  [body('password').notEmpty().withMessage('Password required')],
  handleValidation,
  (req, res) => {
    if (req.body.password !== process.env.ADMIN_SECRET)
      return res.status(401).json({ error: 'Invalid password.' });
    const token = Buffer.from(`${Date.now()}:${process.env.ADMIN_SECRET}`).toString('base64');
    return res.json({ token });
  }
);

module.exports = router;
