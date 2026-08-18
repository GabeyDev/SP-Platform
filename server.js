const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

let clientes = [];
let tickets = [];
let clienteIdCounter = 1;
let ticketIdCounter = 1;

/* Clientes */

// Listar clientes
app.get('/clients', (req, res) => {
  res.json(clientes);
});

// Criar cliente
app.post('/clients', (req, res) => {
  const { nome, contato, email } = req.body;
  const novoCliente = { id: clienteIdCounter++, nome, contato, email };
  clientes.push(novoCliente);
  res.json(novoCliente);
});

// Atualizar cliente
app.put('/clients/:id', (req, res) => {
  const { id } = req.params;
  const { nome, contato, email } = req.body;
  const cliente = clientes.find(c => c.id === parseInt(id));
  if (cliente) {
    cliente.nome = nome;
    cliente.contato = contato;
    cliente.email = email;
    res.json(cliente);
  } else {
    res.status(404).json({ error: 'Cliente não encontrado' });
  }
});

// Excluir cliente
app.delete('/clients/:id', (req, res) => {
  const { id } = req.params;
  clientes = clientes.filter(c => c.id !== parseInt(id));
  // Opcional: remover tickets associados
  tickets = tickets.filter(t => t.cliente_id !== parseInt(id));
  res.json({ message: 'Cliente excluído' });
});

/* Tickets */

// Listar tickets
app.get('/tickets', (req, res) => {
  res.json(tickets);
});

// Criar ticket
app.post('/tickets', (req, res) => {
  const { cliente_id, descricao, status } = req.body;
  const novoTicket = {
    id: ticketIdCounter++,
    cliente_id: parseInt(cliente_id),
    descricao,
    status,
    criado_em: new Date().toISOString()
  };
  tickets.push(novoTicket);
  res.json(novoTicket);
});

// Atualizar ticket
app.put('/tickets/:id', (req, res) => {
  const { id } = req.params;
  const { cliente_id, descricao, status } = req.body;
  const ticket = tickets.find(t => t.id === parseInt(id));
  if (ticket) {
    ticket.cliente_id = parseInt(cliente_id);
    ticket.descricao = descricao;
    ticket.status = status;
    res.json(ticket);
  } else {
    res.status(404).json({ error: 'Ticket não encontrado' });
  }
});

// Excluir ticket
app.delete('/tickets/:id', (req, res) => {
  const { id } = req.params;
  tickets = tickets.filter(t => t.id !== parseInt(id));
  res.json({ message: 'Ticket excluído' });
});

// Iniciar servidor
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
