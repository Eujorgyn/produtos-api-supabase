// Terceiro Projeto - Desenvolvimento de Software em Nuvem (UNIFOR)
// Back-end: API REST de produtos conectada ao Supabase
// Baseado no código do Prof. Américo Sampaio, com melhorias.

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

// As credenciais ficam no arquivo .env (nunca suba o .env pro GitHub)
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// Valida os dados recebidos no POST e no PUT
function validarProduto(body) {
  const { name, description, price } = body;
  if (!name || String(name).trim() === '') return 'O nome é obrigatório';
  if (price === undefined || price === '' || isNaN(Number(price)) || Number(price) < 0) {
    return 'O preço deve ser um número maior ou igual a zero';
  }
  return null;
}

// GET - lista todos os produtos
app.get('/products', async (req, res) => {
  const { data, error } = await supabase.from('products').select().order('id');
  if (error) return res.status(500).json({ erro: error.message });
  res.json(data);
});

// GET - consulta 1 produto pelo ID
app.get('/products/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('products')
    .select()
    .eq('id', req.params.id)
    .maybeSingle();
  if (error) return res.status(500).json({ erro: error.message });
  if (!data) return res.status(404).json({ erro: 'Produto não encontrado' });
  res.json(data);
});

// POST - cadastra 1 produto
app.post('/products', async (req, res) => {
  const erro = validarProduto(req.body);
  if (erro) return res.status(400).json({ erro });

  const { data, error } = await supabase
    .from('products')
    .insert({
      name: req.body.name.trim(),
      description: (req.body.description || '').trim(),
      price: Number(req.body.price),
    })
    .select()
    .single();
  if (error) return res.status(500).json({ erro: error.message });
  res.status(201).json(data);
});

// PUT - altera 1 produto
app.put('/products/:id', async (req, res) => {
  const erro = validarProduto(req.body);
  if (erro) return res.status(400).json({ erro });

  const { data, error } = await supabase
    .from('products')
    .update({
      name: req.body.name.trim(),
      description: (req.body.description || '').trim(),
      price: Number(req.body.price),
    })
    .eq('id', req.params.id)
    .select()
    .maybeSingle();
  if (error) return res.status(500).json({ erro: error.message });
  if (!data) return res.status(404).json({ erro: 'Produto não encontrado' });
  res.json(data);
});

// DELETE - remove 1 produto
app.delete('/products/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('products')
    .delete()
    .eq('id', req.params.id)
    .select()
    .maybeSingle();
  if (error) return res.status(500).json({ erro: error.message });
  if (!data) return res.status(404).json({ erro: 'Produto não encontrado' });
  res.json({ mensagem: 'Produto removido', produto: data });
});

app.get('/', (req, res) => {
  res.json({ status: 'API de produtos funcionando', rotas: '/products' });
});

app.listen(PORT, () => {
  console.log(`API rodando na porta ${PORT}`);
});
