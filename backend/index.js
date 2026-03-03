const express = require('express');
const cors = require('cors');
const path = require('path');
const routes = require('./routes');  // Seu arquivo routes.js

const app = express();
const PORT = 3000;

// ✅ CORS CORRETO para frontend:3001
app.use(cors({ 
  origin: 'http://localhost:3001',
  credentials: true 
}));

app.use(express.json());
app.use(express.static('public'));  // Arquivos estáticos se precisar

// ✅ SUAS ROTAS
app.use('/api', routes);

app.listen(PORT, () => {
  console.log(`🚀 Server rodando em http://localhost:${PORT}`);
});
