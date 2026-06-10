// backend/server.js
const express = require('express')
const cors    = require('cors')

const authRoutes   = require('./routes/auth')
const streamRoutes = require('./routes/streams')
const adminRoutes  = require('./routes/admin')

const app  = express()
const PORT = process.env.PORT || 3001

app.use(cors({ origin: '*' }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.path}`)
  next()
})

app.use('/api', authRoutes)
app.use('/api', streamRoutes)
app.use('/api', adminRoutes)

app.get('/api/ping', (req, res) => res.json({ ok: true }))

app.use((err, req, res, next) => {
  console.error('[Erro]', err)
  res.status(500).json({ erro: 'Erro interno do servidor.' })
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Server] Rodando em http://0.0.0.0:${PORT}`)
})

module.exports = app