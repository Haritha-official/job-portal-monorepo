const express = require('express')
const cors = require('cors')
require('dotenv').config()

const pool = require('./db')
const jobRouter = require('./routes/jobs')
const companiesRouter = require('./routes/companies')
const applicationsRouter = require('./routes/applications')
const usersRouter = require('./routes/users')

const app = express()
const PORT = process.env.PORT || 8080

app.use(cors())
app.use(express.json())

// Test route - runs a real SQL query
app.get('/test', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW() AS current_time')
        res.json({
            message: 'Database connected',
            time: result.rows[0].current_time
        })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

app.use('/jobs', jobRouter)
app.use('/companies', companiesRouter)
app.use('/applications', applicationsRouter)
app.use('/users', usersRouter)

app.listen(PORT, () => {
    console.log(`Job Portal API running on http://localhost:${PORT}`)
})