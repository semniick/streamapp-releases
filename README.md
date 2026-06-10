# StreamApp — Guia Completo de Instalação e Uso

## O que é este app?

App desktop (como o PulseStream) onde streamers se cadastram com o nick do canal,
e todos ficam numa grade assistindo uns aos outros. Cada 10 segundos assistindo = +1 ponto.

---

## PASSO 1 — Instalar o Node.js

1. Acesse: https://nodejs.org
2. Baixe a versão **LTS** (a recomendada, botão verde)
3. Instale normalmente (Next → Next → Finish)
4. Para confirmar, abra o **Prompt de Comando** (Win+R → cmd) e digite:
   ```
   node --version
   npm --version
   ```
   Se aparecer algo como `v20.x.x` e `10.x.x`, está certo.

---

## PASSO 2 — Baixar o projeto

Coloque a pasta `streamapp` em algum lugar fácil, por exemplo:
```
C:\Users\SeuNome\Desktop\streamapp
```

---

## PASSO 3 — Instalar as dependências

1. Abra o **Prompt de Comando**
2. Navegue até a pasta do projeto:
   ```
   cd C:\Users\SeuNome\Desktop\streamapp
   ```
3. Instale tudo com:
   ```
   npm install
   ```
   Aguarde terminar (pode levar 1-2 minutos na primeira vez).

---

## PASSO 4 — Rodar o app

Ainda no Prompt de Comando, dentro da pasta, execute:
```
npm run dev
```

Isso inicia:
- O **servidor backend** (banco de dados + API) na porta 3001
- O **app Electron** (janela do programa)

A janela do StreamApp vai abrir automaticamente.

---

## PASSO 5 — Usar o app

### Na primeira vez:
1. Clique na aba **"Cadastrar"**
2. Escolha um nome de usuário (sem espaços, ex: `meu_nick`)
3. Crie uma senha (mínimo 6 caracteres)
4. Selecione sua plataforma (Kick ou Twitch)
5. Digite o nick do seu canal (ex: `meucanal` ou `kick.com/meucanal`)
6. Clique em **"Criar conta e entrar"**

### Nas próximas vezes:
1. Clique em **"Entrar"**
2. Digite usuário e senha
3. Pronto!

---

## PASSO 6 — Distribuir para amigos

Para outros streamers usarem, eles precisam:
1. Ter o Node.js instalado
2. Ter a pasta `streamapp`
3. Rodar `npm install` e `npm run dev`

> **Atenção:** Por padrão, cada pessoa tem seu próprio banco de dados local.
> Para compartilhar entre todos (servidor central), veja a seção "Servidor Compartilhado" abaixo.

---

## Estrutura dos arquivos

```
streamapp/
├── package.json              ← Configuração do projeto e scripts
├── electron/
│   ├── main.js               ← Janela principal (Electron)
│   ├── preload.js            ← Ponte segura Electron ↔ HTML
│   └── renderer/
│       ├── assets/
│       │   └── style.css     ← Estilos globais
│       └── pages/
│           ├── login.html    ← Tela de login/cadastro
│           └── dashboard.html ← Grade de streams + pontos
└── backend/
    ├── server.js             ← Servidor Express (API REST)
    ├── db/
    │   └── database.js       ← Banco SQLite (criado automático)
    └── routes/
        ├── auth.js           ← Rotas: cadastro e login
        └── streams.js        ← Rotas: streams, pontos, status
```

---

## Servidor Compartilhado (para todos usarem juntos)

Se quiser que todos os seus amigos apareçam na mesma grade, você precisa de um servidor central.

### Opção fácil (grátis): Railway ou Render

1. Crie conta em https://railway.app
2. Faça upload só da pasta `backend/`
3. Configure variável de ambiente: `PORT=3001`
4. Copie a URL gerada (ex: `https://streamapp.railway.app`)
5. Nos arquivos `login.html` e `dashboard.html`, troque:
   ```js
   const API = 'http://localhost:3001'
   ```
   por:
   ```js
   const API = 'https://streamapp.railway.app'
   ```

---

## Gerar instalador .exe (opcional)

Instale o electron-builder:
```
npm install --save-dev electron-builder
```

Adicione no `package.json`:
```json
"build": {
  "appId": "com.streamapp.app",
  "win": { "target": "nsis" },
  "mac": { "target": "dmg" },
  "linux": { "target": "AppImage" }
}
```

Execute:
```
npx electron-builder build --win
```

O instalador `.exe` vai aparecer na pasta `dist/`.

---

## Problemas comuns

**"node não é reconhecido"**
→ Node.js não foi instalado. Repita o Passo 1.

**"EADDRINUSE: address already in use :::3001"**
→ Já tem um servidor rodando. Feche outras janelas do StreamApp ou reinicie o PC.

**App abre mas a grade fica vazia**
→ Normal na primeira vez! Peça para seus amigos se cadastrarem também.

**Streams aparecem como "offline"**
→ O sistema ainda não detecta automaticamente se você está ao vivo.
   Isso pode ser adicionado depois usando a API do Kick/Twitch.
