const express = require('express')
const router = express.Router()
const pool = require('../db')

const VALID_STATUSES = ['pending', 'accepted', 'rejected']

// GET /applications  (3-table JOIN: applications + users + jobs + companies)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        a.id,
        a.status,
        a.applied_at,
        u.name AS applicant_name,
        j.title AS job_title,
        c.name AS company_name
      FROM applications a
      JOIN users u ON a.user_id = u.id
      JOIN jobs j ON a.job_id = j.id
      JOIN companies c ON j.company_id = c.id
      ORDER BY a.applied_at DESC
    `)
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /applications  (apply to a job, block duplicates)
router.post('/', async (req, res) => {
  const { user_id, job_id } = req.body

  if (!user_id || !job_id) {
    return res.status(400).json({ error: 'user_id and job_id are required' })
  }

  try {
    const existing = await pool.query(
      'SELECT id FROM applications WHERE user_id = $1 AND job_id = $2',
      [user_id, job_id]
    )

    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'You have already applied to this job' })
    }

    const result = await pool.query(
      `INSERT INTO applications (user_id, job_id, status)
       VALUES ($1, $2, 'pending')
       RETURNING *`,
      [user_id, job_id]
    )

    res.status(201).json(result.rows[0])
  } catch (err) {
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Invalid user_id or job_id' })
    }
    res.status(500).json({ error: err.message })
  }
})

// PUT /applications/:id  (update status)
router.put('/:id', async (req, res) => {
  const { id } = req.params
  const { status } = req.body

  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      error: `Status must be one of: ${VALID_STATUSES.join(', ')}`
    })
  }

  try {
    const result = await pool.query(
      `UPDATE applications
       SET status = $1
       WHERE id = $2
       RETURNING *`,
      [status, id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Application not found' })
    }

    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /applications/user/:user_id  (all applications by one jobseeker)
router.get('/user/:user_id', async (req, res) => {
  const { user_id } = req.params

  try {
    const result = await pool.query(
      `SELECT
         a.id,
         a.job_id,
         a.status,
         a.applied_at,
         j.title AS job_title,
         c.name AS company_name
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       WHERE a.user_id = $1
       ORDER BY a.applied_at DESC`,
      [user_id]
    )

    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /applications/company/:company_id  (all applications to jobs owned by one company)
router.get('/company/:company_id', async (req, res) => {
  const { company_id } = req.params

  try {
    const result = await pool.query(
      `SELECT
         a.id,
         a.job_id,
         a.status,
         a.applied_at,
         u.name AS applicant_name,
         j.title AS job_title
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN users u ON a.user_id = u.id
       WHERE j.company_id = $1
       ORDER BY a.applied_at DESC`,
      [company_id]
    )

    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router