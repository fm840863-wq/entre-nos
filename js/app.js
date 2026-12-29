const app = document.getElementById("app");

app.innerHTML = `
  <header class="header">
    <h1>EntreNós</h1>
    <p>Conexões que aproximam pessoas.</p>
  </header>

  <main class="main-content">
    <section class="welcome">
      <h2>Bem-vindo ao EntreNós</h2>
      <p>Um espaço para conhecer pessoas e criar conexões.</p>
      <button id="startButton">Começar</button>
    </section>
  </main>
`;

document.getElementById("startButton").addEventListener("click", () => {
  alert("Seja bem-vindo ao EntreNós!");
});
