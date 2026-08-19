const express = require('express')
const bcrypt = require('bcryptjs')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const router = express.Router()
const pool = require('../db')

const VALID_ROLES = ['jobseeker', 'company']
const VALID_JOB_TYPES = ['fulltime', 'parttime', 'internship']
const USER_COLUMNS = `
  id, name, email, role, company_id, created_at,
  skills, is_fresher, job_type_preference, resume_filename, resume_path
`

// ---- resume upload setup ------------------------------------------------

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads', 'resumes')
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
    cb(null, `${unique}${path.extname(file.originalname)}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.doc', '.docx']
    if (allowed.includes(path.extname(file.originalname).toLowerCase())) {
      cb(null, true)
    } else {
      cb(new Error('Only PDF, DOC, or DOCX files are allowed'))
    }
  },
})

// ---- routes --------------------------------------------------------------

// GET /users
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${USER_COLUMNS} FROM users ORDER BY created_at DESC`
    )
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /users/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
      [req.params.id]
    )
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' })
    }
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /users  (sign up)
router.post('/', async (req, res) => {
  const { name, email, password, role } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email and password are required' })
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' })
  }

  const finalRole = role && VALID_ROLES.includes(role) ? role : 'jobseeker'

  try {
    const hashed = await bcrypt.hash(password, 10)

    const result = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING ${USER_COLUMNS}`,
      [name, email, hashed, finalRole]
    )

    res.status(201).json(result.rows[0])
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'A user with this email already exists' })
    }
    res.status(500).json({ error: err.message })
  }
})

// POST /users/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' })
  }

  try {
    const result = await pool.query(
      `SELECT ${USER_COLUMNS}, password FROM users WHERE email = $1`,
      [email]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const user = result.rows[0]
    const match = await bcrypt.compare(password, user.password)

    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    delete user.password
    res.json(user)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /users/:id  (update job-seeker profile fields)
router.put('/:id', async (req, res) => {
  const { id } = req.params
  const { skills, is_fresher, job_type_preference } = req.body

  if (job_type_preference && !VALID_JOB_TYPES.includes(job_type_preference)) {
    return res.status(400).json({
      error: `job_type_preference must be one of: ${VALID_JOB_TYPES.join(', ')}`,
    })
  }

  try {
    const result = await pool.query(
      `UPDATE users
       SET skills = $1,
           is_fresher = $2,
           job_type_preference = $3
       WHERE id = $4
       RETURNING ${USER_COLUMNS}`,
      [skills ?? null, is_fresher ?? true, job_type_preference ?? null, id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /users/:id/resume  (upload a resume file)
router.post('/:id/resume', (req, res) => {
  upload.single('resume')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message })
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' })
    }

    try {
      const result = await pool.query(
        `UPDATE users
         SET resume_filename = $1, resume_path = $2
         WHERE id = $3
         RETURNING ${USER_COLUMNS}`,
        [req.file.originalname, req.file.filename, req.params.id]
      )

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' })
      }

      res.json(result.rows[0])
    } catch (dbErr) {
      res.status(500).json({ error: dbErr.message })
    }
  })
})

// GET /users/:id/resume  (download the stored resume)
router.get('/:id/resume', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT resume_filename, resume_path FROM users WHERE id = $1',
      [req.params.id]
    )

    if (result.rows.length === 0 || !result.rows[0].resume_path) {
      return res.status(404).json({ error: 'No resume on file' })
    }

    const { resume_filename, resume_path } = result.rows[0]
    const filePath = path.join(UPLOAD_DIR, resume_path)
    res.download(filePath, resume_filename)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router