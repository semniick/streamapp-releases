// backend/routes/auth.js
const express  = require('express')
const database = require('../db/database')

const router = express.Router()

function validarUsuario(str) {
  return /^[a-zA-Z0-9_]{3,20}$/.test(str)
}

// POST /api/cadastro
router.post('/cadastro', (req, res) => {
  const { usuario, senha, canal, plataforma, hwid } = req.body

  if (!usuario || !senha || !canal || !plataforma || !hwid)
    return res.status(400).json({ erro: 'Dados incompletos.' })

  if (!validarUsuario(usuario))
    return res.status(400).json({ erro: 'Usuário inválido. Use 3-20 caracteres: letras, números e _' })

  if (senha.length < 6)
    return res.status(400).json({ erro: 'Senha deve ter no mínimo 6 caracteres.' })

  if (!['kick', 'twitch'].includes(plataforma))
    return res.status(400).json({ erro: 'Plataforma inválida.' })

  const nick = canal
    .replace(/^https?:\/\/(www\.)?(kick\.com|twitch\.tv)\//, '')
    .replace(/\/$/, '').toLowerCase().trim()

  if (!nick) return res.status(400).json({ erro: 'Nick do canal inválido.' })

  try {
    const novo = database.cadastrar(usuario, senha, nick, plataforma, hwid)
    const { senha_hash, ...dados } = novo
    return res.status(201).json({ usuario: dados })
  } catch (e) {
    if (e.message === 'UNIQUE')
      return res.status(409).json({ erro: 'Usuário já existe. Tente outro nome.' })
    if (e.message === 'HWID')
      return res.status(409).json({ erro: 'Este PC já possui uma conta cadastrada.' })
    console.error('[Cadastro]', e)
    return res.status(500).json({ erro: 'Erro interno.' })
  }
})

// POST /api/login
router.post('/login', (req, res) => {
  const { usuario, senha, hwid } = req.body
  if (!usuario || !senha || !hwid)
    return res.status(400).json({ erro: 'Dados incompletos.' })

  const result = database.login(usuario, senha, hwid)

  if (result.erro === 'credenciais')
    return res.status(401).json({ erro: 'Usuário ou senha incorretos.' })
  if (result.erro === 'hwid')
    return res.status(401).json({ erro: 'Este login não pertence a este PC.' })
  if (result.erro === 'pendente')
    return res.status(403).json({ erro: 'pendente' })
  if (result.erro === 'rejeitado')
    return res.status(403).json({ erro: 'rejeitado' })

  const { senha_hash, ...dados } = result.usuario
  return res.json({ usuario: dados })
})

module.exports = router