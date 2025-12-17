
// Classe para gerenciar dados localmente (simulando banco de dados com localStorage)
class DataManager {
  constructor() {
    this.usersKey = 'ecodaoar_users';
    this.donationsKey = 'ecodaoar_donations';
    this.currentUserKey = 'ecodaoar_current_user';
    this.galleryKey = 'ecodaoar_gallery';
    this.initializeData();
  }

  // Inicializar dados padrão
  initializeData() {
    if (!localStorage.getItem(this.usersKey)) {
      const defaultUsers = [
        {
          cpf: '12345678901',
          telefone: '5511987654321',
          email: 'admin@ecodoar.com',
          senha: 'admin123',
          isAdmin: true,
          dataCadastro: new Date().toISOString()
        },
        {
          cpf: '98765432109',
          telefone: '5511999999999',
          email: 'user@ecodoar.com',
          senha: 'user123',
          isAdmin: false,
          dataCadastro: new Date().toISOString()
        },       
      ];
      localStorage.setItem(this.usersKey, JSON.stringify(defaultUsers));
    }

    if (!localStorage.getItem(this.donationsKey)) {
      localStorage.setItem(this.donationsKey, JSON.stringify([]));
    }

    if (!localStorage.getItem(this.galleryKey)) {
      const defaultGallery = [
        { id: 1, caption: 'Primeira doação de ração para o abrigo "Patas Felizes"', image_url: 'img/galeria_1.jpg', date: '2025-10-20' },
        { id: 2, caption: 'Voluntário posando com cães resgatados', image_url: 'img/galeria_3.jpg', date: '2025-10-25' },
        { id: 3, caption: 'Entrega de medicamentos na clínica veterinária parceira', image_url: 'img/galeria_2.jpg', date: '2025-10-28' }
      ];
      localStorage.setItem(this.galleryKey, JSON.stringify(defaultGallery));
    }
  }

  // Obter todos os usuários
  getAllUsers() {
    return JSON.parse(localStorage.getItem(this.usersKey)) || [];
  }

  // Adicionar novo usuário
  addUser(userData) {
    const users = this.getAllUsers();
    const userExists = users.some(u => u.cpf === userData.cpf);
    
    if (userExists) {
      throw new Error('CPF já cadastrado no sistema');
    }

    const newUser = {
      ...userData,
      isAdmin: false,
      dataCadastro: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem(this.usersKey, JSON.stringify(users));
    return newUser;
  }

  // Editar usuário
  editUser(updatedUser) {
    let users = this.getAllUsers();
    const index = users.findIndex(u => u.cpf === updatedUser.cpf);
    if (index === -1) {
      throw new Error('Usuário não encontrado');
    }
    users[index] = { ...users[index], ...updatedUser };
    localStorage.setItem(this.usersKey, JSON.stringify(users));
  }

  // Deletar usuário
  deleteUser(cpf) {
    let users = this.getAllUsers();
    const initialLength = users.length;
    users = users.filter(u => u.cpf !== cpf);
    if (users.length === initialLength) {
      throw new Error('Usuário não encontrado');
    }
    localStorage.setItem(this.usersKey, JSON.stringify(users));
  }

  // Validar login
  validateLogin(cpf, senha) {
    const users = this.getAllUsers();
    const user = users.find(u => u.cpf === cpf && u.senha === senha);
    
    if (user) {
      localStorage.setItem(this.currentUserKey, JSON.stringify(user));
      return user;
    }
    
    throw new Error('CPF ou senha inválidos');
  }

  // Obter usuário atual
  getCurrentUser() {
    const user = localStorage.getItem(this.currentUserKey);
    return user ? JSON.parse(user) : null;
  }

  // Fazer logout
  logout() {
    localStorage.removeItem(this.currentUserKey);
  }

  // Obter todas as doações
  getAllDonations() {
    return JSON.parse(localStorage.getItem(this.donationsKey)) || [];
  }

  // Adicionar doação
  addDonation(donationData) {
    const donations = this.getAllDonations();
    const newDonation = {
      id: Date.now(),
      ...donationData,
      data: new Date().toISOString()
    };

    donations.push(newDonation);
    localStorage.setItem(this.donationsKey, JSON.stringify(donations));
    return newDonation;
  }

  // Obter doações do usuário
  getUserDonations(cpf) {
    const donations = this.getAllDonations();
    return donations.filter(d => d.cpf === cpf);
  }

  // Calcular pontos do usuário
  calculateUserPoints(cpf) {
    const donations = this.getUserDonations(cpf);
    return donations.reduce((total, d) => total + (d.pontos || 0), 0);
  }

  // Obter ranking
  getRanking() {
    const users = this.getAllUsers();
    const donations = this.getAllDonations();

    const ranking = users.map(user => {
      const userDonations = donations.filter(d => d.cpf === user.cpf);
      const totalPoints = userDonations.reduce((total, d) => total + (d.pontos || 0), 0);
      const totalDonations = userDonations.length;
      const totalValue = userDonations.reduce((total, d) => total + (parseFloat(d.valor) || 0), 0);

      return {
        ...user,
        totalPoints,
        totalDonations,
        totalValue
      };
    });

    return ranking.sort((a, b) => b.totalPoints - a.totalPoints);
  }

  // Galeria CRUD
  getAllGalleryItems() {
    return JSON.parse(localStorage.getItem(this.galleryKey)) || [];
  }

  addGalleryItem(item) {
    const items = this.getAllGalleryItems();
    const newItem = {
      id: Date.now(),
      ...item,
      date: new Date().toISOString()
    };
    items.push(newItem);
    localStorage.setItem(this.galleryKey, JSON.stringify(items));
  }

  deleteGalleryItem(id) {
    let items = this.getAllGalleryItems();
    items = items.filter(item => item.id !== id);
    localStorage.setItem(this.galleryKey, JSON.stringify(items));
  }
}

// Instância global do gerenciador de dados
const dataManager = new DataManager();

// Validar CPF
function validarCPF(cpf) {
  cpf = cpf.replace(/\D/g, '');
  
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  let soma = 0;
  let resto;

  for (let i = 1; i <= 9; i++) {
    soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
  }

  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cpf.substring(9, 10))) return false;

  soma = 0;
  for (let i = 1; i <= 10; i++) {
    soma += parseInt(cpf.substring(i - 1, i)) * (12 - i);
  }

  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cpf.substring(10, 11))) return false;

  return true;
}

// Validar email
function validarEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

// Validar telefone
function validarTelefone(telefone) {
  const regex = /^(\d{10}|\d{11})$/;
  return regex.test(telefone.replace(/\D/g, ''));
}

// Formatar CPF
function formatarCPF(cpf) {
  cpf = cpf.replace(/\D/g, '');
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

// Formatar telefone
function formatarTelefone(telefone) {
  telefone = telefone.replace(/\D/g, '');
  if (telefone.length === 11) {
    return telefone.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  }
  return telefone.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
}

// Formatar moeda
function formatarMoeda(valor) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor);
}

// Formatar data
function formatarData(data) {
  return new Date(data).toLocaleDateString('pt-BR');
}

// Mostrar alerta
function mostrarAlerta(mensagem, tipo = 'info') {
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${tipo}`;
  alertDiv.textContent = mensagem;
  
  const container = document.querySelector('main') || document.body;
  container.insertBefore(alertDiv, container.firstChild);

  setTimeout(() => {
    alertDiv.remove();
  }, 5000);
}

// Redirecionar para página
function redirecionarPara(pagina) {
  window.location.href = pagina;
}

// Verificar autenticação
function verificarAutenticacao() {
  const user = dataManager.getCurrentUser();
  if (!user) {
    redirecionarPara('index.html');
    return null;
  }
  return user;
}

// Atualizar header com informações do usuário
function atualizarHeader() {
  const user = dataManager.getCurrentUser();
  
  if (user) {
    const userInfoDiv = document.querySelector('.user-info');
    if (userInfoDiv) {
      userInfoDiv.innerHTML = `
        <span>${user.email}</span>
        ${user.isAdmin ? '<span style="color: #f39c12; font-weight: bold;">👨‍💼 Admin</span>' : ''}
        <button class="logout-btn" onclick="fazerLogout()">Sair</button>
      `;
    }
  }
  
  // Adicionar link para Galeria se não existir
  const nav = document.querySelector('header nav');
  if (nav && !document.querySelector('nav a[href="galeria.html"]')) {
      const galeriaLink = document.createElement('a');
      galeriaLink.href = 'galeria.html';
      galeriaLink.textContent = 'Galeria';
      
      const adminLink = document.querySelector('nav a[href="admin.html"]');
      if (adminLink) {
          nav.insertBefore(galeriaLink, adminLink);
      } else {
          const rankingLink = document.querySelector('nav a[href="ranking.html"]');
          if (rankingLink) {
              nav.insertBefore(galeriaLink, rankingLink.nextSibling);
          } else {
              nav.appendChild(galeriaLink);
          }
      }
  }
}

// Fazer logout
function fazerLogout() {
  dataManager.logout();
  mostrarAlerta('Logout realizado com sucesso!', 'success');
  setTimeout(() => {
    redirecionarPara('index.html');
  }, 1500);
}

// Calcular pontos baseado no tipo de doação
function calcularPontos(tipo, valor) {
  const pontosPorTipo = {
    'financeira': 10,
    'alimentos': 5,
    'roupas': 3,
    'medicamentos': 8,
    'brinquedos': 4,
    'outros': 2
  };

  const pontosPorTipo_valor = pontosPorTipo[tipo] || 2;
  const pontosPorValor = Math.floor(valor / 10);
  
  return pontosPorTipo_valor + pontosPorValor;
}

// Inicializar página
document.addEventListener('DOMContentLoaded', function() {
  atualizarHeader();
  
  // Carregar scripts específicos da página
  const paginaAtual = window.location.pathname.split('/').pop() || 'index.html';
  
  if (paginaAtual === 'index.html') {
    // Não faz nada, a lógica de login/cadastro está no HTML
  } else if (paginaAtual === 'doacao.html') {
    inicializarDoacao();
  } else if (paginaAtual === 'ranking.html') {
    inicializarRanking();
  } else if (paginaAtual === 'admin.html') {
    inicializarAdmin();
  } else if (paginaAtual === 'galeria.html') {
    inicializarGaleria();
  }
});

// ============================================
// FUNÇÕES ESPECÍFICAS DE CADA PÁGINA
// ============================================

// CADASTRO
function realizarCadastro() {
  const cpf = document.getElementById('cpf').value;
  const telefone = document.getElementById('telefone').value;
  const email = document.getElementById('email').value;
  const senha = document.getElementById('senha').value;
  const confirmaSenha = document.getElementById('confirmaSenha').value;

  // Validações
  if (!validarCPF(cpf)) {
    mostrarAlerta('CPF inválido', 'error');
    return;
  }

  if (!validarTelefone(telefone)) {
    mostrarAlerta('Telefone inválido', 'error');
    return;
  }

  if (!validarEmail(email)) {
    mostrarAlerta('Email inválido', 'error');
    return;
  }

  if (senha.length < 6) {
    mostrarAlerta('Senha deve ter pelo menos 6 caracteres', 'error');
    return;
  }

  if (senha !== confirmaSenha) {
    mostrarAlerta('Senhas não conferem', 'error');
    return;
  }

  try {
    dataManager.addUser({
      cpf,
      telefone,
      email,
      senha
    });

    mostrarAlerta('Cadastro realizado com sucesso! Redirecionando...', 'success');
    
    setTimeout(() => {
      redirecionarPara('index.html');
    }, 2000);
  } catch (erro) {
    mostrarAlerta(erro.message, 'error');
  }
}

// LOGIN
function realizarLogin() {
  const cpf = document.getElementById('cpfLogin').value;
  const senha = document.getElementById('senhaLogin').value;

  if (!cpf || !senha) {
    mostrarAlerta('Preencha todos os campos', 'error');
    return;
  }

  try {
    const user = dataManager.validateLogin(cpf, senha);
    mostrarAlerta('Login realizado com sucesso!', 'success');
    
    setTimeout(() => {
      if (user.isAdmin) {
        redirecionarPara('admin.html');
      } else {
        redirecionarPara('home.html');
      }
    }, 1500);
  } catch (erro) {
    mostrarAlerta(erro.message, 'error');
  }
}

// DOAÇÃO
function inicializarDoacao() {
  const user = verificarAutenticacao();
  if (!user) return;

  // Selecionar tipo de doação
  const tiposDoacao = document.querySelectorAll('.donation-type-card');
  tiposDoacao.forEach(card => {
    card.addEventListener('click', function() {
      tiposDoacao.forEach(c => c.classList.remove('selected'));
      this.classList.add('selected');
      document.getElementById('tipoDoacaoInput').value = this.dataset.tipo;
      document.getElementById('tipoSelecionado').textContent = this.dataset.tipo.charAt(0).toUpperCase() + this.dataset.tipo.slice(1);
      atualizarResumoDoacao();
    });
  });

  // Selecionar valor pré-definido
  const amountBtns = document.querySelectorAll('.amount-btn');
  amountBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      amountBtns.forEach(b => b.classList.remove('selected'));
      this.classList.add('selected');
      document.getElementById('valorInput').value = this.dataset.valor;
      atualizarResumoDoacao();
    });
  });

  // Input de valor customizado
  const valorInput = document.getElementById('valorInput');
  if (valorInput) {
    valorInput.addEventListener('input', atualizarResumoDoacao);
  }

  const form = document.getElementById('doacaoForm');
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      realizarDoacao();
    });
  }
}

function atualizarResumoDoacao() {
  const tipo = document.getElementById('tipoDoacaoInput').value;
  const valor = parseFloat(document.getElementById('valorInput').value) || 0;
  const pontos = calcularPontos(tipo, valor);

  const resumoDiv = document.querySelector('.donation-summary');
  if (resumoDiv) {
    resumoDiv.innerHTML = `
      <div class="summary-item">
        <span>Tipo de Doação:</span>
        <strong>${tipo.charAt(0).toUpperCase() + tipo.slice(1)}</strong>
      </div>
      <div class="summary-item">
        <span>Valor:</span>
        <strong>${formatarMoeda(valor)}</strong>
      </div>
      <div class="summary-item">
        <span>Pontos Ganhos:</span>
        <strong>${pontos} pontos</strong>
      </div>
      <div class="summary-total">
        <span>Total de Pontos:</span>
        <span>${pontos} 🏆</span>
      </div>
    `;
  }
}

function realizarDoacao() {
  const user = dataManager.getCurrentUser();
  const tipo = document.getElementById('tipoDoacaoInput').value;
  const valor = parseFloat(document.getElementById('valorInput').value);
  const descricao = document.getElementById('descricaoInput').value;

  if (!tipo) {
    mostrarAlerta('Selecione um tipo de doação', 'error');
    return;
  }

  if (!valor || valor <= 0) {
    mostrarAlerta('Informe um valor válido', 'error');
    return;
  }

  const pontos = calcularPontos(tipo, valor);

  try {
    dataManager.addDonation({
      cpf: user.cpf,
      email: user.email,
      tipo,
      valor,
      descricao,
      pontos
    });

    mostrarAlerta('Doação registrada com sucesso! Você ganhou ' + pontos + ' pontos!', 'success');
    
    setTimeout(() => {
      document.getElementById('doacaoForm').reset();
      document.querySelectorAll('.donation-type-card').forEach(c => c.classList.remove('selected'));
      document.querySelectorAll('.amount-btn').forEach(b => b.classList.remove('selected'));
      document.getElementById('tipoSelecionado').textContent = 'Selecione um tipo acima';
      atualizarResumoDoacao();
    }, 2000);
  } catch (erro) {
    mostrarAlerta(erro.message, 'error');
  }
}

// RANKING
function inicializarRanking() {
  const user = verificarAutenticacao();
  if (!user) return;

  carregarRanking('geral');

  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      filterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      carregarRanking(this.dataset.filtro);
    });
  });
}

function carregarRanking(filtro) {
  const ranking = dataManager.getRanking();
  const rankingList = document.querySelector('.ranking-list');

  if (!rankingList) return;

  rankingList.innerHTML = '';

  // Lógica de filtro (simplificada para demonstração, pois os dados não têm data)
  let rankingFiltrado = ranking;
  if (filtro === 'mensal' || filtro === 'semanal') {
      // Em uma aplicação real, aqui haveria um filtro por data.
      // Para a simulação, vamos manter o ranking geral.
      mostrarAlerta(`Filtro por ${filtro} não implementado na simulação (dados sem data). Exibindo ranking geral.`, 'warning');
  }

  if (rankingFiltrado.length === 0) {
    rankingList.innerHTML = `
      <div class="empty-ranking">
        <div class="empty-ranking-icon">📊</div>
        <p>Nenhum dado de doação ainda. Seja o primeiro a contribuir!</p>
      </div>
    `;
    return;
  }
  
  // Atualizar pódio
  const podium1 = document.getElementById('podium-1');
  const podium2 = document.getElementById('podium-2');
  const podium3 = document.getElementById('podium-3');
  const podium1Points = document.getElementById('podium-1-points');
  const podium2Points = document.getElementById('podium-2-points');
  const podium3Points = document.getElementById('podium-3-points');

  if (rankingFiltrado.length >= 1) {
    podium1.textContent = rankingFiltrado[0].email;
    podium1Points.textContent = rankingFiltrado[0].totalPoints + ' pts';
  } else { podium1.textContent = '-'; podium1Points.textContent = '0 pts'; }
  
  if (rankingFiltrado.length >= 2) {
    podium2.textContent = rankingFiltrado[1].email;
    podium2Points.textContent = rankingFiltrado[1].totalPoints + ' pts';
  } else { podium2.textContent = '-'; podium2Points.textContent = '0 pts'; }

  if (rankingFiltrado.length >= 3) {
    podium3.textContent = rankingFiltrado[2].email;
    podium3Points.textContent = rankingFiltrado[2].totalPoints + ' pts';
  } else { podium3.textContent = '-'; podium3Points.textContent = '0 pts'; }


  rankingFiltrado.forEach((user, index) => {
    const posicaoClass = index === 0 ? 'top-1' : index === 1 ? 'top-2' : index === 2 ? 'top-3' : '';
    
    const rankingItem = document.createElement('div');
    rankingItem.className = 'ranking-item';
    rankingItem.innerHTML = `
      <div class="ranking-position ${posicaoClass}">
        ${index + 1}
      </div>
      <div class="ranking-info">
        <div class="ranking-name">${user.email}</div>
        <div class="ranking-email">CPF: ${formatarCPF(user.cpf)}</div>
      </div>
      <div class="ranking-stats">
        <div class="stat">
          <div class="stat-value">${user.totalDonations}</div>
          <div class="stat-label">Doações</div>
        </div>
        <div class="stat">
          <div class="stat-value">${formatarMoeda(user.totalValue)}</div>
          <div class="stat-label">Doado</div>
        </div>
        <div class="stat">
          <div class="stat-value">${user.totalPoints}</div>
          <div class="stat-label">Pontos</div>
        </div>
      </div>
    `;

    rankingList.appendChild(rankingItem);
  });
}

// ADMIN
function inicializarAdmin() {
  const user = verificarAutenticacao();
  if (!user || !user.isAdmin) {
    mostrarAlerta('Acesso negado. Apenas administradores podem acessar esta página.', 'error');
    setTimeout(() => {
      redirecionarPara('home.html');
    }, 2000);
    return;
  }

  carregarAbaDoacoes();
  carregarAbaUsuarios();
  carregarAbaGaleriaAdmin();

  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      tabBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');

      document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
      });

      const tabId = this.dataset.tab;
      document.getElementById(tabId).classList.add('active');

      if (tabId === 'tab-doacoes') {
        carregarAbaDoacoes();
      } else if (tabId === 'tab-sorteios') {
        carregarAbaSorteios();
      } else if (tabId === 'tab-usuarios') {
        carregarAbaUsuarios();
      } else if (tabId === 'tab-galeria') {
        carregarAbaGaleriaAdmin();
      }
    });
  });
}

function carregarAbaDoacoes() {
  const donations = dataManager.getAllDonations();
  const doacoesTable = document.querySelector('#tab-doacoes table tbody');

  if (!doacoesTable) return;

  doacoesTable.innerHTML = '';

  if (donations.length === 0) {
    doacoesTable.innerHTML = '<tr><td colspan="6" style="text-align: center;">Nenhuma doação registrada</td></tr>';
    return;
  }

  donations.forEach(donation => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${formatarCPF(donation.cpf)}</td>
      <td>${donation.email}</td>
      <td>${donation.tipo.charAt(0).toUpperCase() + donation.tipo.slice(1)}</td>
      <td>${formatarMoeda(donation.valor)}</td>
      <td>${donation.pontos} pts</td>
      <td>${formatarData(donation.data)}</td>
    `;
    doacoesTable.appendChild(row);
  });
}

function carregarAbaSorteios() {
  const ranking = dataManager.getRanking();
  const top10 = ranking.slice(0, 10);
  const doadoresAtivos = ranking.filter(u => u.totalDonations > 0);

  // Sorteio Top 10 Geral
  const selectTop10 = document.querySelector('[data-raffle="top10"] select');
  if (selectTop10) {
    selectTop10.innerHTML = '<option value="">Selecione um participante</option>';
    top10.forEach(user => {
      const option = document.createElement('option');
      option.value = user.cpf;
      option.textContent = `${user.email} (${user.totalPoints} pontos)`;
      selectTop10.appendChild(option);
    });
  }

  // Sorteio Doadores Ativos
  const selectAtivos = document.querySelector('[data-raffle="ativos"] select');
  if (selectAtivos) {
    selectAtivos.innerHTML = '<option value="">Selecione um participante</option>';
    doadoresAtivos.forEach(user => {
      const option = document.createElement('option');
      option.value = user.cpf;
      option.textContent = `${user.email} (${user.totalPoints} pontos)`;
      selectAtivos.appendChild(option);
    });
  }
}

function realizarSorteio(tipo) {
  const selectElement = document.querySelector(`[data-raffle="${tipo}"] select`);
  const prizeInput = document.querySelector(`[data-raffle="${tipo}"] input[placeholder*="Prêmio"]`);
  
  if (!selectElement || selectElement.options.length <= 1) {
    mostrarAlerta('Não há participantes suficientes para o sorteio.', 'error');
    return;
  }

  if (!prizeInput || !prizeInput.value) {
    mostrarAlerta('Informe o prêmio', 'error');
    return;
  }

  const participantes = Array.from(selectElement.options).slice(1); // Exclui a primeira opção (Selecione)
  const vencedorIndex = Math.floor(Math.random() * participantes.length);
  const cpfVencedor = participantes[vencedorIndex].value;

  const usuario = dataManager.getAllUsers().find(u => u.cpf === cpfVencedor);
  const premio = prizeInput.value;

  const resultsDiv = document.querySelector(`[data-raffle="${tipo}"] .raffle-results`);
  if (resultsDiv) {
    resultsDiv.innerHTML = `
      <h3>🎉 Resultado do Sorteio (${tipo === 'top10' ? 'Top 10' : 'Ativos'})</h3>
      <div class="raffle-winner">
        <div class="winner-info">
          <h4>${usuario.email}</h4>
          <p>CPF: ${formatarCPF(usuario.cpf)}</p>
        </div>
        <div class="winner-prize">${premio}</div>
      </div>
    `;
  }

  mostrarAlerta('Sorteio realizado com sucesso! Vencedor: ' + usuario.email, 'success');
}

// Exportar para arquivo (simulando download)
function exportarDados(tipo) {
  let dados = '';
  let nomeArquivo = '';

  if (tipo === 'usuarios') {
    const usuarios = dataManager.getAllUsers();
    
    // Simulação de exportação para Excel estilizado (usando CSV com formatação)
    const csvContent = "data:text/csv;charset=utf-8," 
      + "CPF;TELEFONE;EMAIL;ADMIN;PONTOS\n"
      + usuarios.map(u => 
          `${u.cpf};${u.telefone};${u.email};${u.isAdmin ? 'Sim' : 'Não'};${dataManager.calculateUserPoints(u.cpf)}`
        ).join('\n');
        
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "usuarios_ecodoar.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    mostrarAlerta('Dados de usuários exportados para CSV (simulando Excel estilizado)!', 'success');
    return;
  } else if (tipo === 'doacoes') {
    const doacoes = dataManager.getAllDonations();
    dados = 'CPF|EMAIL|TIPO|VALOR|PONTOS|DATA\n';
    doacoes.forEach(d => {
      dados += `${d.cpf}|${d.email}|${d.tipo}|${d.valor}|${d.pontos}|${formatarData(d.data)}\n`;
    });
    nomeArquivo = 'doacoes.txt';
  }

  const blob = new Blob([dados], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomeArquivo;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);

  mostrarAlerta('Dados exportados com sucesso!', 'success');
}

function carregarAbaUsuarios() {
  const usuarios = dataManager.getAllUsers();
  const usuariosTable = document.getElementById('usuariosTable');

  if (!usuariosTable) return;

  usuariosTable.innerHTML = '';

  usuarios.forEach(user => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${formatarCPF(user.cpf)}</td>
      <td>${user.email}</td>
      <td>${formatarTelefone(user.telefone)}</td>
      <td>${user.isAdmin ? '<span style="color: var(--cor-primaria); font-weight: bold;">Admin</span>' : '<span style="color: var(--cor-texto-claro);">Usuário</span>'}</td>
      <td>${dataManager.calculateUserPoints(user.cpf)} pts</td>
      <td>
        <div class="action-buttons">
          <button class="btn-small btn-small-warning" onclick="abrirModalEdicao('${user.cpf}')">Editar</button>
          <button class="btn-small btn-small-danger" onclick="deletarUsuario('${user.cpf}')">Deletar</button>
        </div>
      </td>
    `;
    usuariosTable.appendChild(row);
  });
}

function deletarUsuario(cpf) {
  if (confirm('Tem certeza que deseja deletar o usuário com CPF ' + formatarCPF(cpf) + '?')) {
    try {
      dataManager.deleteUser(cpf);
      mostrarAlerta('Usuário deletado com sucesso!', 'success');
      carregarAbaUsuarios();
    } catch (error) {
      mostrarAlerta(error.message, 'error');
    }
  }
}

function abrirModalEdicao(cpf) {
  const user = dataManager.getAllUsers().find(u => u.cpf === cpf);
  if (!user) return;

  // Preencher modal
  document.getElementById('editCpf').value = user.cpf;
  document.getElementById('editEmail').value = user.email;
  document.getElementById('editTelefone').value = user.telefone;
  document.getElementById('editIsAdmin').checked = user.isAdmin;
  
  document.getElementById('editModalOverlay').classList.add('active');
}

function fecharModalEdicao() {
  document.getElementById('editModalOverlay').classList.remove('active');
}

function salvarEdicaoUsuario() {
  const cpf = document.getElementById('editCpf').value;
  const email = document.getElementById('editEmail').value;
  const telefone = document.getElementById('editTelefone').value;
  const isAdmin = document.getElementById('editIsAdmin').checked;
  const novaSenha = document.getElementById('editNovaSenha').value;

  if (!validarEmail(email)) {
    mostrarAlerta('Email inválido', 'error');
    return;
  }

  if (!validarTelefone(telefone)) {
    mostrarAlerta('Telefone inválido', 'error');
    return;
  }

  if (novaSenha && novaSenha.length < 6) {
    mostrarAlerta('Nova senha deve ter pelo menos 6 caracteres', 'error');
    return;
  }

  try {
    const updatedUser = {
      cpf,
      email,
      telefone,
      isAdmin
    };

    if (novaSenha) {
      updatedUser.senha = novaSenha;
    }

    dataManager.editUser(updatedUser);
    mostrarAlerta('Usuário atualizado com sucesso!', 'success');
    fecharModalEdicao();
    carregarAbaUsuarios();
  } catch (error) {
    mostrarAlerta(error.message, 'error');
  }
}

// GALERIA
function inicializarGaleria() {
  const user = verificarAutenticacao();
  if (!user) return;
  
  const isAdmin = user.isAdmin;
  carregarGaleria(isAdmin);
}

function carregarGaleria(isAdmin) {
  const gallery = dataManager.getAllGalleryItems();
  const galleryContainer = document.getElementById('galleryContainer');
  
  if (!galleryContainer) return;

  galleryContainer.innerHTML = '';

  if (gallery.length === 0) {
    galleryContainer.innerHTML = '<p style="text-align: center; color: var(--cor-texto-claro);">Nenhum item na galeria ainda.</p>';
    return;
  }

  gallery.forEach(item => {
    const card = document.createElement('div');
    card.className = 'gallery-card';
    card.innerHTML = `
      <img src="${item.image_url}" alt="${item.caption}" onerror="this.onerror=null;this.src='https://via.placeholder.com/300x200?text=Imagem+Nao+Encontrada'">
      <div class="gallery-info">
        <p>${item.caption}</p>
        <small>${formatarData(item.date)}</small>
        ${isAdmin ? `<button class="btn-small btn-small-danger" onclick="deletarItemGaleria(${item.id})">Deletar</button>` : ''}
      </div>
    `;
    galleryContainer.appendChild(card);
  });
}

function carregarAbaGaleriaAdmin() {
  carregarGaleria(true);
}

function adicionarItemGaleria() {
  const caption = document.getElementById('galleryCaption').value;
  const imageUrl = document.getElementById('galleryImageUrl').value;
  
  if (!caption || !imageUrl) {
    mostrarAlerta('Preencha a legenda e a URL da imagem', 'error');
    return;
  }

  try {
    dataManager.addGalleryItem({ caption, image_url: imageUrl });
    mostrarAlerta('Item da galeria adicionado com sucesso!', 'success');
    document.getElementById('galleryCaption').value = '';
    document.getElementById('galleryImageUrl').value = '';
    carregarAbaGaleriaAdmin();
  } catch (error) {
    mostrarAlerta(error.message, 'error');
  }
}

function deletarItemGaleria(id) {
  if (confirm('Tem certeza que deseja deletar este item da galeria?')) {
    try {
      dataManager.deleteGalleryItem(id);
      mostrarAlerta('Item da galeria deletado com sucesso!', 'success');
      carregarAbaGaleriaAdmin();
    } catch (error) {
      mostrarAlerta(error.message, 'error');
    }
  }
}
