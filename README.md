# Terceiro Projeto: CRUD de Produtos em Nuvem

Disciplina de Desenvolvimento de Software em Nuvem, UNIFOR 2026.2, Prof. Américo Sampaio.
Aluno: Jorge Gabriel.

Aplicação Full Stack com CRUD de produtos:

- **Banco de dados:** Supabase (PostgreSQL)
- **VM 1 (AWS EC2):** back-end, uma API REST em Node.js + Express
- **VM 2 (AWS EC2):** front-end em HTML + CSS + JavaScript, que chama a API ([produtos-front](https://github.com/Eujorgyn/produtos-front))

## Rotas da API

| Método | Rota | O que faz |
|---|---|---|
| GET | `/products` | Lista todos os produtos |
| GET | `/products/:id` | Consulta 1 produto pelo ID |
| POST | `/products` | Cadastra 1 produto |
| PUT | `/products/:id` | Altera 1 produto |
| DELETE | `/products/:id` | Remove 1 produto |

## Melhorias feitas sobre o código do professor

| Melhoria pedida | Pontos | O que foi feito |
|---|---|---|
| Campo descrição no front, salvo no banco | 1,0 | Campo "Descrição" no formulário, enviado no POST e no PUT |
| Botão update funcionando | 1,0 | "Editar" carrega o produto no formulário, e "Salvar alterações" faz o PUT |
| Tela de consulta por ID | 0,5 | Seção "Consultar por ID", que usa `GET /products/:id` |
| Visual do front-end | 0,5 | Interface reformulada: métricas do catálogo, cards em grade ou lista, pré-visualização ao digitar, filtro e ordenação, modal de confirmação, diagrama da arquitetura que acende a cada requisição e painel com o log das requisições (método, rota, status e tempo) |

Também foram feitas estas melhorias:
- Credenciais do Supabase no `.env`, fora do código e do GitHub.
- Validação de nome e preço.
- Status HTTP corretos: 201, 400, 404 e 500.
- Correção do `res.send` duplicado do código original.
- A lista atualiza sozinha, sem precisar recarregar a página.

---

# Passo a passo

## 1. Supabase (banco)

1. Entre em https://supabase.com com o GitHub e clique em **New project**.
2. No menu lateral, abra **SQL Editor**, cole o conteúdo de `supabase.sql` e clique em **Run**. Isso cria a tabela `products` com dois produtos de teste.
3. Vá em **Project Settings > API** e copie:
   - a **Project URL**
   - a chave **anon public**

## 2. Testar no próprio PC (opcional)

```bash
cp .env.example .env      # no Windows: copy .env.example .env
# edite o .env com a URL e a chave do Supabase
npm install
npm start                 # API em http://localhost:3000/products
```

## 3. VM 1: back-end (EC2)

Crie a instância:
- **Ubuntu**, tipo **t2.micro** ou **t3.micro** (free tier)
- **Security group:**
  - porta **22 (SSH)**, só no seu IP
  - porta **80 (HTTP)**, em 0.0.0.0/0

Conecte (EC2 Instance Connect) e rode:

```bash
sudo apt update && sudo apt install -y nodejs npm nginx git
git clone https://github.com/Eujorgyn/produtos-api-supabase.git
cd produtos-api-supabase
nano .env                 # cole SUPABASE_URL, SUPABASE_KEY e PORT=3000
npm install
sudo npm install -g pm2
pm2 start app.js --name api   # mantém a API rodando mesmo fechando o terminal
pm2 save
```

Faça o Nginx encaminhar a porta 80 para a API na porta 3000, assim só a 80 fica aberta:

```bash
sudo tee /etc/nginx/sites-available/default > /dev/null <<'EOF'
server {
    listen 80;
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
    }
}
EOF
sudo systemctl restart nginx
```

Para testar, abra `http://IP-PUBLICO-DA-VM1/products` no navegador. Tem que aparecer o JSON dos produtos.

## 4. VM 2: front-end (EC2)

Crie uma segunda instância igual, com o mesmo tipo de security group (22 e 80).

```bash
sudo apt update && sudo apt install -y nginx git
git clone https://github.com/Eujorgyn/produtos-front.git
sudo cp -r produtos-front/* /var/www/html/
sudo rm -f /var/www/html/index.nginx-debian.html
sudo nano /var/www/html/config.js
# troque para: const API_URL = 'http://IP-PUBLICO-DA-VM1';
```

Para testar, abra `http://IP-PUBLICO-DA-VM2` e faça o CRUD completo.

## Roteiro da apresentação

1. Mostrar a tabela `products` no Supabase (Table Editor).
2. Mostrar a VM 1 e a rota `/products` respondendo JSON no navegador.
3. Mostrar a VM 2 com o front-end aberto pelo IP.
4. **Cadastrar** um produto com descrição e mostrar que ele aparece no Supabase.
5. **Consultar por ID**.
6. **Editar** o produto e mostrar a mudança no Supabase.
7. **Excluir** o produto.
8. Mostrar o código das melhorias (campo descrição, update, busca por ID, CSS).

## Problemas comuns

- **Front mostra "Não foi possível conectar à API":** o `config.js` está com o IP errado, a VM 1 está parada, ou falta a porta 80 no security group.
- **A API retorna uma lista vazia `[]`, mas há dados no Supabase:** o RLS está ativo. Rode a linha `alter table ... disable row level security` do `supabase.sql`.
- **O IP mudou:** toda vez que a instância é parada e iniciada, o IP público muda. Atualize o `config.js` da VM 2.
