
const app = document.getElementById("app");

const sections = {
  conversar: `
    <section class="welcome">
      <span class="eyebrow">UM ESPAÇO PARA VOCÊ</span>
      <h2>Você não precisa passar por tudo sozinho.</h2>
      <p>Às vezes, tudo o que precisamos é de um espaço para falar, organizar os pensamentos e respirar.</p>
      <div class="feature-card">
        <div class="feature-icon">💬</div>
        <h3>Conheça o Nino</h3>
        <p>Um companheiro virtual para conversar, refletir e colocar os pensamentos em palavras.</p>
        <button onclick="alert('Em breve você poderá conversar com o Nino.')">Conversar com o Nino</button>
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
        <button onclick="alert('O diário será construído em breve.')">Abrir meu diário</button>
      </div>
      <div class="feature-card">
        <div class="feature-icon">🌿</div>
        <h3>Como estou hoje?</h3>
        <p>Faça uma pausa e reconheça como você está se sentindo.</p>
        <button onclick="alert('O check-in emocional será construído em breve.')">Registrar meu momento</button>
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
        <p>Encontre caminhos para buscar acolhimento e apoio de pessoas e serviços.</p>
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
        <button onclick="alert('A área de preparação para terapia será construída em breve.')">Organizar meus assuntos</button>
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
  { id: "conversar", icon: "💬", label: "Conversar" },
  { id: "espaco", icon: "🌱", label: "Meu Espaço" },
  { id: "apoio", icon: "🤝", label: "Apoio" },
  { id: "terapia", icon: "📝", label: "Terapia" },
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

showSection("conversar");
