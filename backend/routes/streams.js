// backend/routes/streams.js
const express  = require('express')
const database = require('../db/database')

const router = express.Router()

router.get('/streams', (req, res) => {
  try {
    return res.json(database.getTodos())
  } catch (e) {
    console.error('[Streams]', e)
    return res.status(500).json({ erro: 'Erro ao buscar streams.' })
  }
})

router.put('/streams/status', (req, res) => {
  const { usuario_id, ao_vivo, viewers } = req.body
  if (usuario_id === undefined)
    return res.status(400).json({ erro: 'usuario_id obrigatório.' })
  database.atualizarStatus(usuario_id, ao_vivo, viewers)
  return res.json({ ok: true })
})

router.get('/usuario/:id', (req, res) => {
  const user = database.getById(req.params.id)
  if (!user) return res.status(404).json({ erro: 'Usuário não encontrado.' })
  const { senha_hash, ...dados } = user
  return res.json(dados)
})

// Heartbeat — app manda a cada 30s pra marcar como online
router.post('/ping', (req, res) => {
  const { usuario_id } = req.body
  if (!usuario_id) return res.status(400).json({ erro: 'usuario_id obrigatório.' })
  database.ping(usuario_id)
  return res.json({ ok: true })
})

module.exports = router
