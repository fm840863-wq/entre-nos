
const app = document.getElementById("app");

const sections = {
  inicio: `
    <section class="dashboard">
      <div class="greeting">
        <span class="eyebrow">SEJA BEM-VINDO AO SEU ESPAÇO</span>
        <h2>Que bom ter você aqui. 🌿</h2>
        <p>Não precisa ter tudo resolvido. Vamos um passo de cada vez.</p>
      </div>

      <button class="mood-card" data-go="espaco">
        <span class="card-icon">☀️</span>
        <span class="card-tag">SEU MOMENTO</span>
        <strong>Como você está hoje?</strong>
        <span>Faça uma pausa e reconheça como está se sentindo.</span>
        <span class="card-link">Registrar meu momento →</span>
      </button>

      <div class="dashboard-grid">
        <button class="dashboard-card nino-card" data-go="conversar">
          <span class="card-icon">💬</span>
          <strong>Conversar com Nino</strong>
          <span>Um espaço para falar e organizar pensamentos.</span>
          <span class="card-link">Começar conversa →</span>
        </button>

        <button class="dashboard-card space-card" data-go="espaco">
          <span class="card-icon">✍️</span>
          <strong>Meu Espaço</strong>
          <span>Escreva, registre e coloque para fora.</span>
          <span class="card-link">Acessar →</span>
        </button>

        <button class="dashboard-card support-card" data-go="apoio">
          <span class="card-icon">🤝</span>
          <strong>Rede de Apoio</strong>
          <span>Você não precisa enfrentar tudo sozinho.</span>
          <span class="card-link">Encontrar apoio →</span>
        </button>

        <button class="dashboard-card therapy-card" data-go="terapia">
          <span class="card-icon">📝</span>
          <strong>Preparando minha Terapia</strong>
          <span>Organize o que gostaria de conversar.</span>
          <span class="card-link">Organizar ideias →</span>
        </button>
      </div>

      <p class="closing-note">Este espaço é seu. Vá no seu tempo. 💚</p>
    </section>
  `,

  conversar: `
    <section>
      <span class="eyebrow">UM ESPAÇO PARA CONVERSAR</span>
      <h2>Conheça o Nino</h2>
      <p>Um companheiro virtual para conversar, refletir e colocar os pensamentos em palavras.</p>
      <div class="feature-card">
        <div class="feature-icon">💬</div>
        <h3>Vamos conversar?</h3>
        <p>Você pode começar falando sobre como foi seu dia ou sobre qualquer coisa que esteja passando pela sua cabeça.</p>
        <button onclick="alert('A conversa com o Nino será desenvolvida em uma próxima etapa.')">Iniciar conversa</button>
      </div>
    </section>
  `,

  espaco: `
    <section>
      <span class="eyebrow">SEU CANTINHO</span>
      <h2>Meu Espaço</h2>
      <p>Um lugar para entender o que está acontecendo dentro de você.</p>
      <div class="feature-card">
        <div class="feature-icon">✍️</div>
        <h3>Escrever</h3>
        <p>Registre pensamentos, acontecimentos ou simplesmente desabafe.</p>
        <button onclick="alert('O diário será desenvolvido em uma próxima etapa.')">Abrir meu diário</button>
      </div>
      <div class="feature-card">
        <div class="feature-icon">🌿</div>
        <h3>Como estou hoje?</h3>
        <p>Faça uma pausa e reconheça como você está se sentindo.</p>
        <button onclick="alert('O check-in emocional será desenvolvido em uma próxima etapa.')">Registrar meu momento</button>
      </div>
    </section>
  `,

  apoio: `
    <section>
      <span class="eyebrow">VOCÊ NÃO ESTÁ SOZINHO</span>
      <h2>Rede de Apoio</h2>
      <p>Buscar ajuda também é uma forma de cuidar de si.</p>
      <div class="feature-card">
        <div class="feature-icon">🤝</div>
        <h3>Conexões humanas</h3>
        <p>Um espaço para encontrar caminhos de acolhimento e apoio humano.</p>
      </div>
    </section>
  `,

  terapia: `
    <section>
      <span class="eyebrow">UM PASSO DE CADA VEZ</span>
      <h2>Preparando minha Terapia</h2>
      <p>Organize suas ideias para aproveitar melhor suas conversas com um profissional.</p>
      <div class="feature-card">
        <div class="feature-icon">📝</div>
        <h3>O que gostaria de conversar?</h3>
        <p>Guarde dúvidas, acontecimentos e assuntos que não quer esquecer.</p>
        <button onclick="alert('A preparação para terapia será desenvolvida em uma próxima etapa.')">Organizar meus assuntos</button>
      </div>
    </section>
  `,

  perfil: `
    <section>
      <span class="eyebrow">SEU ESPAÇO, SUAS ESCOLHAS</span>
      <h2>Meu Perfil</h2>
      <p>Personalize sua experiência no EntreNós.</p>
      <div class="feature-card">
        <div class="feature-icon">⚙️</div>
        <h3>Configurações</h3>
        <p>Em breve você poderá personalizar o aplicativo e suas preferências.</p>
      </div>
    </section>
  `
};

const menu = [
  { id: "inicio", icon: "⌂", label: "Início" },
  { id: "conversar", icon: "💬", label: "Conversar" },
  { id: "espaco", icon: "🌱", label: "Meu Espaço" },
  { id: "apoio", icon: "🤝", label: "Apoio" },
  { id: "perfil", icon: "👤", label: "Perfil" }
];

app.innerHTML = `
  <header class="header">
    <div class="brand">Entre<span>Nós</span></div>
    <p>Um espaço de acolhimento e cuidado.</p>
  </header>

  <main class="main-content" id="mainContent"></main>

  <nav class="bottom-nav">
    ${menu.map(item => `
      <button class="nav-item" data-section="${item.id}">
        <span>${item.icon}</span>
        <small>${item.label}</small>
      </button>
    `).join("")}
  </nav>
`;

function showSection(section) {
  document.getElementById("mainContent").innerHTML = sections[section];

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.section === section
    );
  });

  window.scrollTo(0, 0);
}

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => {
    showSection(button.dataset.section);
  });
});

document.getElementById("mainContent").addEventListener("click", event => {
  const card = event.target.closest("[data-go]");

  if (card) {
    showSection(card.dataset.go);
  }
});

showSection("inicio");
