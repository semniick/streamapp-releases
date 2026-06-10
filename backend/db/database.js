// backend/db/database.js
const low      = require('lowdb')
const FileSync = require('lowdb/adapters/FileSync')
const path     = require('path')
const os       = require('os')
const fs       = require('fs')
const crypto   = require('crypto')

const dataDir = path.join(os.homedir(), '.streamapp')
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })

const dbPath  = path.join(dataDir, 'streamapp.json')
const adapter = new FileSync(dbPath)
const db      = low(adapter)

db.defaults({
  usuarios: [],
  bloqueados: [],
  _nextId: { usuarios: 1 }
}).write()

console.log(`[DB] Banco em: ${dbPath}`)

function nextId(tabela) {
  const id = db.get(`_nextId.${tabela}`).value()
  db.set(`_nextId.${tabela}`, id + 1).write()
  return id
}

function hashSenha(senha) {
  return crypto.createHash('sha256').update(senha + 'streamapp_salt_2024').digest('hex')
}

// Considera online se o último ping foi há menos de 90 segundos
function estaOnline(ultimo_ping) {
  if (!ultimo_ping) return false
  return (Date.now() - new Date(ultimo_ping).getTime()) < 90000
}

const database = {
  cadastrar(usuario, senha, canal, plataforma, hwid, whatsapp) {
    const existeUsuario = db.get('usuarios').find({ usuario }).value()
    if (existeUsuario) throw new Error('UNIQUE')

    const existeHwid = db.get('usuarios').find({ hwid }).value()
    if (existeHwid) throw new Error('HWID')

    const bloqueado = db.get('bloqueados').find({ hwid }).value()
    if (bloqueado) throw new Error('BLOQUEADO')

    const id  = nextId('usuarios')
    const novo = {
      id, usuario,
      senha_hash: hashSenha(senha),
      canal, plataforma,
      hwid,
      whatsapp: whatsapp || null,
      status: 'pendente',
      ao_vivo: 0, viewers: 0,
      ultimo_ping: null,
      criado_em: new Date().toISOString()
    }
    db.get('usuarios').push(novo).write()
    return novo
  },

  login(usuario, senha, hwid) {
    const user = db.get('usuarios').find({ usuario }).value()
    if (!user || user.senha_hash !== hashSenha(senha)) return { erro: 'credenciais' }
    if (user.hwid !== hwid) return { erro: 'hwid' }
    if (user.status === 'pendente')  return { erro: 'pendente' }
    if (user.status === 'rejeitado') return { erro: 'rejeitado' }
    return { usuario: user }
  },

  getById(id) {
    return db.get('usuarios').find({ id: Number(id) }).value()
  },

  getTodos() {
    return db.get('usuarios')
      .map(u => ({
        id: u.id,
        usuario: u.usuario,
        canal: u.canal,
        plataforma: u.plataforma,
        ao_vivo: u.ao_vivo,
        viewers: u.viewers,
        status: u.status
      }))
      .sortBy([u => -u.ao_vivo])
      .value()
  },

  getPendentes() {
    return db.get('usuarios')
      .filter({ status: 'pendente' })
      .map(u => ({ id: u.id, usuario: u.usuario, canal: u.canal, plataforma: u.plataforma, whatsapp: u.whatsapp, criado_em: u.criado_em }))
      .value()
  },

  getTodosAdmin() {
    return db.get('usuarios')
      .map(u => ({
        id: u.id,
        usuario: u.usuario,
        canal: u.canal,
        plataforma: u.plataforma,
        whatsapp: u.whatsapp,
        status: u.status,
        online: estaOnline(u.ultimo_ping),
        ultimo_ping: u.ultimo_ping,
        criado_em: u.criado_em
      }))
      .value()
  },

  aprovar(id) {
    db.get('usuarios').find({ id: Number(id) }).assign({ status: 'aprovado' }).write()
  },

  rejeitar(id) {
    db.get('usuarios').find({ id: Number(id) }).assign({ status: 'rejeitado' }).write()
  },

  deletar(id) {
    db.get('usuarios').remove({ id: Number(id) }).write()
  },

  bloquear(id) {
    const user = db.get('usuarios').find({ id: Number(id) }).value()
    if (!user) return
    const jaBloqueado = db.get('bloqueados').find({ hwid: user.hwid }).value()
    if (!jaBloqueado) {
      db.get('bloqueados').push({ hwid: user.hwid, usuario: user.usuario, bloqueado_em: new Date().toISOString() }).write()
    }
    db.get('usuarios').find({ id: Number(id) }).assign({ status: 'rejeitado' }).write()
  },

  desbloquear(hwid) {
    db.get('bloqueados').remove({ hwid }).write()
  },

  getBloqueados() {
    return db.get('bloqueados').value()
  },

  atualizarStatus(usuario_id, ao_vivo, viewers) {
    const id = Number(usuario_id)
    db.get('usuarios').find({ id }).assign({ ao_vivo: ao_vivo ? 1 : 0, viewers: viewers || 0 }).write()
  },

  // Heartbeat — atualiza o último ping do usuário
  ping(usuario_id) {
    const id = Number(usuario_id)
    db.get('usuarios').find({ id }).assign({ ultimo_ping: new Date().toISOString() }).write()
  }
}

module.exports = database
