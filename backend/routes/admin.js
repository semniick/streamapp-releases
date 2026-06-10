// backend/routes/admin.js
const express  = require('express')
const database = require('../db/database')

const router = express.Router()

const ADMIN_SENHA = 'suasenhaadmin123'

function autenticar(req, res, next) {
  const senha = req.headers['x-admin-senha']
  if (senha !== ADMIN_SENHA) return res.status(401).json({ erro: 'Não autorizado.' })
  next()
}

router.get('/admin/usuarios',           autenticar, (req, res) => res.json(database.getTodosAdmin()))
router.get('/admin/pendentes',          autenticar, (req, res) => res.json(database.getPendentes()))
router.get('/admin/bloqueados',         autenticar, (req, res) => res.json(database.getBloqueados()))
router.post('/admin/aprovar/:id',       autenticar, (req, res) => { database.aprovar(req.params.id);  res.json({ ok: true }) })
router.post('/admin/rejeitar/:id',      autenticar, (req, res) => { database.rejeitar(req.params.id); res.json({ ok: true }) })
router.delete('/admin/deletar/:id',     autenticar, (req, res) => { database.deletar(req.params.id);  res.json({ ok: true }) })
router.post('/admin/bloquear/:id',      autenticar, (req, res) => { database.bloquear(req.params.id); res.json({ ok: true }) })
router.post('/admin/desbloquear/:hwid', autenticar, (req, res) => { database.desbloquear(req.params.hwid); res.json({ ok: true }) })

module.exports = router