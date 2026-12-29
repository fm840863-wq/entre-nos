/* =====================================================================
   data.js — textos fixos, opções, exemplos fictícios e "serviços".
   Tudo aqui fica disponível no app.js através do objeto window.ENTRENOS.
   NUNCA coloque chaves de API neste arquivo: ele é público.
   ===================================================================== */
(function () {
  'use strict';

  // Data local no formato AAAA-MM-DD (toISOString usaria o fuso de Londres)
  function dataLocal(d) {
    d = d || new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dia = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dia;
  }
  function diasAtras(n) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    return dataLocal(d);
  }

  var HUMORES = ['Feliz', 'Tranquilo', 'Ansioso', 'Triste', 'Cansado', 'Confuso', 'Motivado', 'Não sei explicar'];

  var CATEGORIAS_TERAPIA = [
    { id: 'sentimentos', nome: 'Sentimentos recorrentes' },
    { id: 'incomodos', nome: 'Situações que incomodaram' },
    { id: 'acontecimentos', nome: 'Acontecimentos importantes' },
    { id: 'pensamentos', nome: 'Pensamentos que quero compreender' },
    { id: 'perguntas', nome: 'Perguntas para o profissional' }
  ];

  // Personalidade e voz são configurações independentes
  var OPCOES_COMPANHEIRO = {
    apresentacao: { rotulo: 'Gênero ou apresentação', opcoes: ['Neutro', 'Feminino', 'Masculino'] },
    personalidade: { rotulo: 'Personalidade', opcoes: ['Acolhedora', 'Divertida', 'Calma', 'Direta', 'Curiosa'] },
    voz: { rotulo: 'Tom de voz (para uma futura versão com áudio)', opcoes: ['Tranquila', 'Animada', 'Suave', 'Firme'] },
    estilo: { rotulo: 'Estilo de conversa', opcoes: ['Mais escuta', 'Faz perguntas', 'Respostas curtas'] }
  };

  var COMPANHEIRO_PADRAO = { nome: 'Nino', apresentacao: 'Neutro', personalidade: 'Acolhedora', voz: 'Tranquila', estilo: 'Faz perguntas' };

  // Exemplos FICTÍCIOS, sempre marcados com exemplo: true
  function exemplos() {
    return {
      diario: [
        { id: 'ex1', exemplo: true, tipo: 'anotacao', data: diasAtras(1), titulo: 'Uma caminhada no fim do dia', texto: 'Saí para caminhar depois do trabalho e reparei no céu. Voltei com a cabeça mais leve.' },
        { id: 'ex2', exemplo: true, tipo: 'acontecimento', data: diasAtras(4), titulo: 'Entreguei o projeto', texto: 'Terminei algo que vinha adiando há semanas.' },
        { id: 'ex3', exemplo: true, tipo: 'anotacao', data: diasAtras(9), titulo: 'Conversa difícil', texto: 'Falei com um amigo sobre algo que me incomodava. Fiquei nervoso antes, aliviado depois.' }
      ],
      momentos: [
        { id: 'ex4', exemplo: true, data: diasAtras(1), humor: 'Tranquilo', nota: 'A caminhada ajudou.' },
        { id: 'ex5', exemplo: true, data: diasAtras(3), humor: 'Cansado', nota: '' }
      ],
      terapia: [
        { id: 'ex6', exemplo: true, categoria: 'perguntas', data: diasAtras(2), texto: 'Como posso falar sobre o que sinto sem achar que estou incomodando?' }
      ],
      conversas: [
        { id: 'ex7', exemplo: true, data: diasAtras(5), mensagens: [
          { autor: 'eu', texto: 'Hoje o dia foi corrido.' },
          { autor: 'ele', texto: 'Parece que foi bastante coisa. O que mais ocupou a sua cabeça?' }
        ] }
      ]
    };
  }

  /* ---------- Companheiro de demonstração ----------
     Para ligar uma IA de verdade no futuro, troque apenas a função
     responder(). Ela deve chamar o SEU servidor (backend), e o servidor
     guarda a chave da API. Exemplo:

     responder: function (texto, historico) {
       return fetch('/api/conversa', { method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ texto: texto, historico: historico }) })
         .then(function (r) { return r.json(); })
         .then(function (j) { return { texto: j.resposta }; });
     }
  */
  var SINAIS_DE_RISCO = [
    'me matar', 'suicid', 'quero morrer', 'queria morrer', 'vontade de morrer', 'nao quero mais viver',
    'tirar minha vida', 'tirar a minha vida', 'acabar com tudo', 'acabar com a minha vida',
    'me cortar', 'me machucar', 'me ferir', 'nao aguento mais', 'melhor sem mim', 'queria sumir'
  ];

  // Aviso: busca por palavras é limitada e NÃO detecta todas as situações de risco
  function temSinalDeRisco(texto) {
    var t = String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return SINAIS_DE_RISCO.some(function (s) { return t.indexOf(s) !== -1; });
  }

  var FRASES = [
    'Obrigado por contar. O que dessa situação ficou mais forte em você?',
    'Estou registrando o que você escreveu. Quer falar um pouco mais sobre isso?',
    'Faz diferença colocar em palavras. Há alguém de confiança com quem você também poderia conversar sobre isso?',
    'Se quiser, você pode guardar esse assunto em "Preparando minha Terapia" ou no seu diário.'
  ];
  var proxima = 0;

  var companheiro = {
    demonstracao: true,
    responder: function (texto) {
      var resposta = temSinalDeRisco(texto)
        ? { crise: true, texto: 'Sinto muito que esteja tão pesado. Você merece apoio de uma pessoa agora.\n\nLigue 188 (CVV, gratuito, 24 horas). Se houver perigo imediato ou você já se machucou, ligue 192 (SAMU).\n\nSe puder, chame alguém de confiança para ficar com você. Você está em segurança neste momento?' }
        : { texto: FRASES[proxima++ % FRASES.length] };
      return new Promise(function (ok) { setTimeout(function () { ok(resposta); }, 900); });
    }
  };

  window.ENTRENOS = {
    HUMORES: HUMORES,
    CATEGORIAS_TERAPIA: CATEGORIAS_TERAPIA,
    OPCOES_COMPANHEIRO: OPCOES_COMPANHEIRO,
    COMPANHEIRO_PADRAO: COMPANHEIRO_PADRAO,
    exemplos: exemplos,
    companheiro: companheiro,
    temSinalDeRisco: temSinalDeRisco,
    dataLocal: dataLocal
  };
})();
