const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

function lerArquivoJson(nomeArquivo) {
  const caminho = path.join(__dirname, 'dados', nomeArquivo);
  const conteudo = fs.readFileSync(caminho, 'utf8');
  return JSON.parse(conteudo);
}

function lerCsv(nomeArquivo) {
  return new Promise((resolve, reject) => {
    const resultados = [];
    fs.createReadStream(path.join(__dirname, 'dados', nomeArquivo))
      .pipe(csv())
      .on('data', (data) => resultados.push(data))
      .on('end', () => resolve(resultados))
      .on('error', reject);
  });
}

router.post('/login', express.json(), async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const usuarios = lerArquivoJson('login.json');
    const usuario = usuarios.find(u => u.email === email && u.password === password);
    
    if (!usuario) return res.status(401).json({ erro: 'Email ou senha inválidos' });

    const gestores = lerArquivoJson('gestores.json');
    const gestor = gestores.find(g => g.id === usuario.gestor_id);
    
    if (!gestor) return res.status(401).json({ erro: 'Perfil de gestor não encontrado' });

    delete usuario.password;
    res.json({ ...usuario, role: gestor.role, filas_permitidas: gestor.filas_permitidas });
  } catch (e) {
    res.status(500).json({ erro: 'Erro no servidor', detalhe: e.message });
  }
});

router.get('/tickets', async (req, res) => {
  try {
    const arquivo = fs.readFileSync(path.join(__dirname, 'dados', 'tickets.csv'), 'utf8');

    // quebra em linhas
    const linhas = arquivo.split('\n').filter(l => l.trim().length > 0);

    const limpar = (s) => s.replace(/(^"+|"+$)/g, '');

    const headerLine = linhas[0];             
    const headerCols = headerLine.split('";"').map(limpar);
    console.log('HEADER:', headerCols);

    // índices das colunas que vamos usar (ajuste os nomes se preciso)
    const idxRede      = headerCols.indexOf('Rede');
    const idxTicket    = headerCols.indexOf('Ticket');
    const idxStatus    = headerCols.indexOf('Status');
    const idxFila      = headerCols.indexOf('*Fila');
    const idxTempoFila = headerCols.indexOf('*Tempo Fila');
    const idxTempoPos  = headerCols.indexOf('*Tempo Posicionamento');
    const idxPos       = headerCols.indexOf('Posicionamento');
    const idxLoginUlt  = headerCols.indexOf('*Login Ult.Atualiza��o'); // ou com acento zoado
    const idxVisivel   = headerCols.indexOf('*Visível');               // idem

    const parseLinha = (linhaRaw) => {
      const valores = linhaRaw.split('";"').map(limpar);
      return {
        rede: valores[idxRede] || '',
        ticket: valores[idxTicket] || '',
        status: valores[idxStatus] || '',
        fila: valores[idxFila] || '',
        tempoFila: valores[idxTempoFila] || '',
        tempoPosicionamento: valores[idxTempoPos] || '',
        posicionamento: valores[idxPos] || '',
        loginAtualizacao: valores[idxLoginUlt] || '',
        visivel: (valores[idxVisivel] || '').toLowerCase().startsWith('s'),
      };
    };

    // mapeia todas as LINHAS DE DADOS (a partir da segunda)
    let tickets = linhas.slice(1).map(parseLinha);
    // mantém só linhas que são realmente tickets
      tickets = tickets.filter(t =>
      t.ticket && t.status && t.fila
     );
    const filas_permitidas = req.query.filas ? req.query.filas.split(',') : ['todas'];
    if (filas_permitidas[0] !== 'todas') {
      tickets = tickets.filter(t => filas_permitidas.includes(t.fila));
    }

    res.json(tickets);
  } catch (e) {
    res.status(500).json({ erro: 'Erro CSV tickets', detalhe: e.message });
  }
});


router.get('/equipe', (req, res) => {
  try {
    const equipe = lerArquivoJson('equipe.json');
    res.json(equipe);
  } catch (e) {
    res.status(500).json({ erro: 'Erro lendo equipe', detalhe: e.message });
  }
});

router.get('/indicadores', (req, res) => {
  try {
    const indicadores = lerArquivoJson('indicadores.json');
    res.json(indicadores);
  } catch (e) {
    res.status(500).json({ erro: 'Erro lendo indicadores', detalhe: e.message });
  }
});

router.get('/gestores', (req, res) => {
  try {
    const gestores = lerArquivoJson('gestores.json');
    res.json(gestores);
  } catch (e) {
    res.status(500).json({ erro: 'Erro lendo gestores', detalhe: e.message });
  }
});

module.exports = router;
