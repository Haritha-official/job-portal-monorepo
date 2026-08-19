const express = require('express')
const router = express.Router()
const pool = require('../db')

// GET /companies
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT * FROM companies
      ORDER BY created_at DESC
    `)
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /companies/:id
router.get('/:id', async (req, res) => {
  const { id } = req.params

  try {
    const result = await pool.query(
      'SELECT * FROM companies WHERE id = $1',
      [id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Company not found' })
    }

    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /companies
// owner_user_id (optional): if provided, that user's `company_id` is set to
// the newly created company, linking a "company" role account to it.
router.post('/', async (req, res) => {
  const { name, location, description, website, owner_user_id } = req.body

  if (!name || !location || !description || !website) {
    return res.status(400).json({ error: 'All fields are required' })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const companyResult = await client.query(
      `INSERT INTO companies (name, location, description, website)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, location, description, website]
    )
    const company = companyResult.rows[0]

    if (owner_user_id) {
      await client.query(
        'UPDATE users SET company_id = $1 WHERE id = $2',
        [company.id, owner_user_id]
      )
    }

    await client.query('COMMIT')
    res.status(201).json(company)
  } catch (err) {
    await client.query('ROLLBACK')
    res.status(500).json({ error: err.message })
  } finally {
    client.release()
  }
})

// DELETE /companies/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params

  try {
    const result = await pool.query(
      'DELETE FROM companies WHERE id = $1 RETURNING *',
      [id]
    )

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Company not found' })
    }

    res.json({ message: 'Company deleted' })
  } catch (err) {
    if (err.code === '23503') {
      return res.status(409).json({
        error: 'Cannot delete company - jobs still reference it'
      })
    }
    res.status(500).json({ error: err.message })
  }
})

module.exports = router