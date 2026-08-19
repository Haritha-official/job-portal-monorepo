const express = require('express')
const router = express.Router()
const pool = require('../db')

router.get('/', async (req, res) => {
   const { location } = req.query
   try {
    if ( location ) {
        const result = await pool.query(
            `SELECT j.*, j.salary::INTEGER AS salary, c.name AS company_name
             FROM jobs j
             JOIN companies c ON j.company_id = c.id
             WHERE j.location = $1
             ORDER BY j.created_at DESC`,
             [location]
        )
        return res.json(result.rows)
    }

    const result = await pool.query(
        `SELECT j.*, j.salary::INTEGER AS salary, c.name AS company_name
        FROM jobs j
        JOIN companies c ON j.company_id = c.id
        ORDER BY j.created_at DESC`
    )
    res.json(result.rows)
   } catch (err) {
    res.status(500).json({ error: err.message })
   }
})

router.get('/:id', async (req, res) => {
    const { id } = req.params

    try {
        const result = await pool.query(
            `SELECT j.*, j.salary::INTEGER AS salary, c.name AS company_name
            FROM jobs j
            JOIN companies c ON j.company_id = c.id
            WHERE j.id = $1`,
            [id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Job not found' })
        }

        res.json(result.rows[0])
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

router.post('/', async (req, res) => {
    const { title, description, location, salary, type, company_id, skills } = req.body

    if (!title || !description || !location || !salary || !type || !company_id) {
        return res.status(400).json({ error: 'ALL fields are required' })
    }

    try {
        const result = await pool.query(
            `INSERT INTO jobs (title, description, location, salary, type, company_id, skills)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *, salary::INTEGER AS salary`,
            [title, description, location, salary, type, company_id, skills || null]
        )

        res.status(201).json(result.rows[0])
    } catch (err) {
        if (err.code === '23503') {
            return res.status(400).json({ error: 'Invalid company_id - no matching company' })
        }
        res.status(500).json({ error: err.message })
    }
})

router.delete('/:id', async (req, res) => {
  const { id } = req.params

  try {
    // delete dependent applications first
    await pool.query('DELETE FROM applications WHERE job_id = $1', [id])

    const result = await pool.query(
      'DELETE FROM jobs WHERE id = $1 RETURNING *',
      [id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found' })
    }

    res.json({ message: 'Job deleted' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router