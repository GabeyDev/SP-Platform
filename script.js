// Variáveis para elementos do DOM
const tbodyClientes = document.querySelector('#tabelaClientes tbody');
const tbodyTickets = document.querySelector('#tabelaTickets tbody');

const btnNovoCliente = document.getElementById('btnNovoCliente');
const formCliente = document.getElementById('formCliente');
const btnCancelarCliente = document.getElementById('cancelarCliente');

const btnNovoTicket = document.getElementById('btnNovoTicket');
const formTicket = document.getElementById('formTicket');
const btnCancelarTicket = document.getElementById('cancelarTicket');

const selectCliente = document.getElementById('clienteSelecionado');

// Variáveis auxiliares
let clientes = [];
let tickets = [];

// Carregar clientes
async function carregarClientes() {
  const resp = await fetch('/clients');
  clientes = await resp.json();
  renderizarClientes();
  preencherClientesNoSelect();
}

// Carregar tickets
async function carregarTickets() {
  const resp = await fetch('/tickets');
  tickets = await resp.json();
  renderizarTickets();
}

// Renderizar clientes
function renderizarClientes() {
  tbodyClientes.innerHTML = '';
  clientes.forEach(cliente => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${cliente.id}</td>
      <td>${cliente.nome}</td>
      <td>${cliente.contato}</td>
      <td>${cliente.email}</td>
      <td>
        <button onclick="editarCliente(${cliente.id})">Editar</button>
        <button onclick="excluirCliente(${cliente.id})">Excluir</button>
      </td>
    `;
    tbodyClientes.appendChild(tr);
  });
}

// Renderizar tickets
function renderizarTickets() {
  tbodyTickets.innerHTML = '';
  tickets.forEach(ticket => {
    const clienteNome = clientes.find(c => c.id === ticket.cliente_id)?.nome || 'Desconhecido';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${ticket.id}</td>
      <td>${clienteNome}</td>
      <td>${ticket.descricao}</td>
      <td>${ticket.status}</td>
      <td>${ticket.criado_em}</td>
      <td>
        <button onclick="editarTicket(${ticket.id})">Editar</button>
        <button onclick="excluirTicket(${ticket.id})">Excluir</button>
      </td>
    `;
    tbodyTickets.appendChild(tr);
  });
}

// Preencher clientes no select do formulário de tickets
function preencherClientesNoSelect() {
  selectCliente.innerHTML = '';
  clientes.forEach(cliente => {
    const option = document.createElement('option');
    option.value = cliente.id;
    option.textContent = cliente.nome;
    selectCliente.appendChild(option);
  });
}

// Mostrar/esconder formulários
function mostrarFormulario(form) {
  form.style.display = 'block';
}
function esconderFormulario(form) {
  form.style.display = 'none';
}

// Eventos botões de novo
btnNovoCliente.onclick = () => {
  document.getElementById('clienteId').value = '';
  document.getElementById('nomeCliente').value = '';
  document.getElementById('contatoCliente').value = '';
  document.getElementById('emailCliente').value = '';
  mostrarFormulario(formCliente);
};

btnNovoTicket.onclick = () => {
  document.getElementById('ticketId').value = '';
  document.getElementById('descricaoTicket').value = '';
  document.getElementById('statusTicket').value = 'aberto';
  preencherClientesNoSelect();
  mostrarFormulario(formTicket);
};

// Cancelar formulários
btnCancelarCliente.onclick = () => esconderFormulario(formCliente);
btnCancelarTicket.onclick = () => esconderFormulario(formTicket);

// Salvar cliente (novo ou editar)
document.getElementById('formCliente').onsubmit = async (e) => {
  e.preventDefault();
  const id = document.getElementById('clienteId').value;
  const nome = document.getElementById('nomeCliente').value;
  const contato = document.getElementById('contatoCliente').value;
  const email = document.getElementById('emailCliente').value;

  if (id) {
    // Atualizar cliente
    await fetch(`/clients/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, contato, email }),
    });
  } else {
    // Criar novo cliente
    await fetch('/clients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, contato, email }),
    });
  }
  await carregarClientes();
  esconderFormulario(formCliente);
};

// Salvar ticket (novo ou editar)
document.getElementById('formTicket').onsubmit = async (e) => {
  e.preventDefault();
  const id = document.getElementById('ticketId').value;
  const cliente_id = document.getElementById('clienteSelecionado').value;
  const descricao = document.getElementById('descricaoTicket').value;
  const status = document.getElementById('statusTicket').value;

  if (id) {
    // Atualizar ticket
    await fetch(`/tickets/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cliente_id, descricao, status }),
    });
  } else {
    // Criar novo ticket
    await fetch('/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cliente_id, descricao, status }),
    });
  }
  await carregarTickets();
  esconderFormulario(formTicket);
};

// Edição e exclusão de clientes
async function editarCliente(id) {
  const cliente = clientes.find(c => c.id === id);
  if (cliente) {
    document.getElementById('clienteId').value = cliente.id;
    document.getElementById('nomeCliente').value = cliente.nome;
    document.getElementById('contatoCliente').value = cliente.contato;
    document.getElementById('emailCliente').value = cliente.email;
    mostrarFormulario(formCliente);
  }
}

async function excluirCliente(id) {
  await fetch(`/clients/${id}`, { method: 'DELETE' });
  await carregarClientes();
  await carregarTickets(); // para atualizar lista de tickets
}

// Edição e exclusão de tickets
async function editarTicket(id) {
  const ticket = tickets.find(t => t.id === id);
  if (ticket) {
    document.getElementById('ticketId').value = ticket.id;
    document.getElementById('descricaoTicket').value = ticket.descricao;
    document.getElementById('statusTicket').value = ticket.status;
    preencherClientesNoSelect();
    document.getElementById('clienteSelecionado').value = ticket.cliente_id;
    mostrarFormulario(formTicket);
  }
}

async function excluirTicket(id) {
  await fetch(`/tickets/${id}`, { method: 'DELETE' });
  await carregarTickets();
}

// Inicializar
carregarClientes().then(() => carregarTickets());
