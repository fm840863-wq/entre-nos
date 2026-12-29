
const app = document.getElementById("app");

const STORAGE_KEY = "entrenos_registros_emocionais";

let selectedEmotion = "";

const emotions = [
  { name: "Feliz", icon: "😊" },
  { name: "Tranquilo", icon: "😌" },
  { name: "Animado", icon: "🤩" },
  { name: "Ansioso", icon: "😟" },
  { name: "Triste", icon: "😔" },
  { name: "Cansado", icon: "😴" },
  { name: "Sobrecarregado", icon: "😣" },
  { name: "Confuso", icon: "😕" }
];

function getRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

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

function homeScreen() {
  return `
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
  `;
}


function spaceScreen() {
  const records = getRecords();
  const diaryEntries = getDiaryEntries();

  return `
    <section>
      <span class="eyebrow">SEU CANTINHO</span>
      <h2>Meu Espaço</h2>
      <p>Um lugar para perceber, registrar e acolher o que você está sentindo.</p>

      <div class="feature-card emotion-form-card">
        <div class="feature-icon">🌿</div>
        <h3>Como você está se sentindo hoje?</h3>
        <p>Não existe resposta certa ou errada. Escolha o que mais combina com seu momento.</p>

        <div class="emotion-grid">
          ${emotions.map(emotion => `
            <button type="button"
              class="emotion-option"
              data-emotion="${emotion.name}">
              <span>${emotion.icon}</span>
              <small>${emotion.name}</small>
            </button>
          `).join("")}
        </div>

        <label class="reflection-label" for="emotionNote">
          Quer contar um pouco mais? (opcional)
        </label>

        <textarea
          id="emotionNote"
          class="emotion-note"
          rows="4"
          maxlength="1000"
          placeholder="Escreva o que está passando pela sua cabeça..."
        ></textarea>

        <button type="button" class="save-emotion-button" id="saveEmotion">
          Salvar meu registro
        </button>

        <p id="saveMessage" class="save-message" aria-live="polite"></p>
      </div>

      <div class="feature-card diary-card">
        <div class="feature-icon">✍️</div>
        <h3>Meu Diário</h3>
        <p>Às vezes, tudo o que precisamos é colocar os pensamentos para fora. Escreva livremente, sem julgamentos.</p>

        <label class="reflection-label" for="diaryNote">
          O que você gostaria de escrever hoje?
        </label>

        <textarea
          id="diaryNote"
          class="emotion-note"
          rows="6"
          maxlength="5000"
          placeholder="Este espaço é seu. Pode começar por qualquer pensamento..."
        ></textarea>

        <button type="button" class="save-emotion-button" id="saveDiary">
          Guardar no meu diário
        </button>

        <p id="diaryMessage" class="save-message" aria-live="polite"></p>
      </div>

      <div class="history-section">
        <span class="eyebrow">SUAS PALAVRAS</span>
        <h3>Meu Diário</h3>
        <p>Seus textos guardados aparecem aqui.</p>
        <div id="diaryHistory">
const DIARY_KEY = "entrenos_diario";

function getDiaryEntries() {
  try {
    return JSON.parse(localStorage.getItem(DIARY_KEY)) || [];
  } catch {
    return [];
  }
}

function renderDiaryHistory(entries) {
  if (entries.length === 0) {
    return `
      <div class="empty-history">
        <span>📖</span>
        <p>Seu diário ainda está vazio.</p>
        <small>Seus textos aparecerão aqui quando você salvá-los.</small>
      </div>
    `;
  }

  return [...entries].reverse().map(entry => `
    <article class="history-card">
      <div class="history-heading">
        <span class="history-emotion">✍️ Meu registro</span>
        <small>${entry.dateLabel}</small>
      </div>
      <p>${escapeHTML(entry.text)}</p>
    </article>
  `).join("");
}

function saveDiaryEntry() {
  const textarea = document.getElementById("diaryNote");
  const message = document.getElementById("diaryMessage");
  const text = textarea.value.trim();

  if (!text) {
    message.textContent = "Escreva alguma coisa antes de salvar.";
    return;
  }

  const now = new Date();
  const entries = getDiaryEntries();

  entries.push({
    text,
    date: now.toISOString(),
    dateLabel: now.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    })
  });

  try {
    localStorage.setItem(DIARY_KEY, JSON.stringify(entries));

    document.getElementById("diaryHistory").innerHTML =
      renderDiaryHistory(entries);

    textarea.value = "";
    message.textContent = "Seu texto foi guardado com carinho. 💚";
  } catch {
    message.textContent = "Não foi possível guardar seu texto.";
  }
}

        
          ${renderDiaryHistory(diaryEntries)}
        </div>
      </div>

      <div class="history-section">
        <span class="eyebrow">OLHANDO PARA TRÁS</span>
        <h3>Meu histórico emocional</h3>
        <p>Seus registros anteriores aparecem aqui.</p>
        <div id="emotionHistory">
          ${renderHistory(records)}
        </div>
      </div>
    </section>
  `;
}

          ${renderHistory(records)}
        </div>
      </div>
    </section>
  `;
}

function renderHistory(records) {
  if (records.length === 0) {
    return `
      <div class="empty-history">
        <span>📖</span>
        <p>Seu histórico está vazio por enquanto.</p>
        <small>Quando fizer seu primeiro registro, ele aparecerá aqui.</small>
      </div>
    `;
  }

  return [...records]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map(record => `
      <article class="history-card">
        <div class="history-heading">
          <span class="history-emotion">${record.icon} ${record.emotion}</span>
          <small>${record.dateLabel}</small>
        </div>
        ${record.note ? `<p>${escapeHTML(record.note)}</p>` : ""}
      </article>
    `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

const otherScreens = {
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

function showSection(section) {
  const main = document.getElementById("mainContent");

  selectedEmotion = "";

  if (section === "inicio") {
    main.innerHTML = homeScreen();
  } else if (section === "espaco") {
    main.innerHTML = spaceScreen();
  } else {
    main.innerHTML = otherScreens[section] || homeScreen();
  }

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
    return;
  }

  const emotionButton = event.target.closest("[data-emotion]");

  if (emotionButton) {
    selectedEmotion = emotionButton.dataset.emotion;

    document.querySelectorAll(".emotion-option").forEach(button => {
      button.classList.toggle(
        "selected",
        button.dataset.emotion === selectedEmotion
      );
    });
  }

  if (event.target.closest("#saveEmotion")) {
    saveEmotionRecord();
  }
const DIARY_KEY = "entrenos_diario";

function getDiaryEntries() {
  try {
    return JSON.parse(localStorage.getItem(DIARY_KEY)) || [];
  } catch {
    return [];
  }
}

function renderDiaryHistory(entries) {
  if (entries.length === 0) {
    return `
      <div class="empty-history">
        <span>📖</span>
        <p>Seu diário ainda está vazio.</p>
        <small>Seus textos aparecerão aqui quando você salvá-los.</small>
      </div>
    `;
  }

  return [...entries].reverse().map(entry => `
    <article class="history-card">
      <div class="history-heading">
        <span class="history-emotion">✍️ Meu registro</span>
        <small>${entry.dateLabel}</small>
      </div>
      <p>${escapeHTML(entry.text)}</p>
    </article>
  `).join("");
}

function saveDiaryEntry() {
  const textarea = document.getElementById("diaryNote");
  const message = document.getElementById("diaryMessage");
  const text = textarea.value.trim();

  if (!text) {
    message.textContent = "Escreva alguma coisa antes de salvar.";
    return;
  }

  const now = new Date();
  const entries = getDiaryEntries();

  entries.push({
    text,
    date: now.toISOString(),
    dateLabel: now.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    })
  });

  try {
    localStorage.setItem(DIARY_KEY, JSON.stringify(entries));

    document.getElementById("diaryHistory").innerHTML =
      renderDiaryHistory(entries);

    textarea.value = "";
    message.textContent = "Seu texto foi guardado com carinho. 💚";
  } catch {
    message.textContent = "Não foi possível guardar seu texto.";
  }
}

});

function saveEmotionRecord() {
  const message = document.getElementById("saveMessage");

  if (!selectedEmotion) {
    message.textContent = "Escolha uma emoção antes de salvar.";
    return;
  }

  const emotion = emotions.find(item => item.name === selectedEmotion);
  const note = document.getElementById("emotionNote").value.trim();

  const now = new Date();

  const record = {
    emotion: emotion.name,
    icon: emotion.icon,
    note,
    date: now.toISOString(),
    dateLabel: now.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    })
  };

  const records = getRecords();
  records.push(record);

  try {
    saveRecords(records);

    document.getElementById("emotionHistory").innerHTML =
      renderHistory(records);

    document.getElementById("emotionNote").value = "";
    selectedEmotion = "";

    document.querySelectorAll(".emotion-option").forEach(button => {
      button.classList.remove("selected");
    });

    message.textContent = "Seu registro foi salvo com carinho. 💚";
  } catch {
    message.textContent = "Não foi possível salvar. Verifique o espaço disponível no navegador.";
  }
}

showSection("inicio");

