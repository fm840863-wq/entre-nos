/* =====================================================================
   app.js — estado, navegação e telas do EntreNós.
   Índice: 1. Utilidades  2. Armazenamento  3. Componentes  4. Telas
           5. Navegação   6. Início do app
   ===================================================================== */
(function () {
  'use strict';
  var E = window.ENTRENOS;

  /* ===== 1. Utilidades ===== */

  /* h() cria elementos HTML. Ex.: h('p', {class:'meta'}, 'Olá')
     Textos entram como texto puro, então o que o usuário digita
     nunca é executado como código (proteção contra XSS). */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    (function juntar(filhos) {
      filhos.forEach(function (f) {
        if (Array.isArray(f)) juntar(f);
        else if (f !== null && f !== undefined && f !== false) el.append(f);
      });
    })(Array.prototype.slice.call(arguments, 2));
    return el;
  }
  function $(id) { return document.getElementById(id); }
  function novoId() { return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function dataBonita(iso) {
    var p = iso.split('-');
    return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function porDataDesc(a, b) { return b.data.localeCompare(a.data); }

  var ICONES = {
    inicio: 'M3 11.5 12 4l9 7.5M5.5 10v10h13V10',
    conversar: 'M4 5h16v11H9l-5 4z',
    diario: 'M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 8h7M8 12h7',
    momento: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.5 14.5s1.3 1.5 3.5 1.5 3.5-1.5 3.5-1.5M9 9.5h.01M15 9.5h.01',
    perfil: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-4.5 4-6 8-6s7 1.5 8 6',
    voltar: 'M15 5l-7 7 7 7'
  };
  function icone(nome) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.7');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS(ns, 'path');
    path.setAttribute('d', ICONES[nome]);
    svg.append(path);
    return svg;
  }

  /* ===== 2. Armazenamento =====
     Preferências (consentimento, companheiro) ficam no aparelho.
     Diário, conversas, momentos e terapia ficam SÓ NA MEMÓRIA, a menos
     que o usuário ative "salvar neste aparelho". localStorage não é
     criptografado: não é um armazenamento seguro. */
  var CHAVE_PREFS = 'entrenos.prefs';
  var CHAVE_DADOS = 'entrenos.dados';

  function ler(chave) {
    try { return JSON.parse(localStorage.getItem(chave)); } catch (e) { return null; }
  }
  function gravar(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); return true; } catch (e) { return false; }
  }
  function apagar(chave) {
    try { localStorage.removeItem(chave); } catch (e) { /* armazenamento bloqueado */ }
  }

  function prefsPadrao() {
    return { consentimento: false, salvar: false, memoria: false, companheiro: Object.assign({}, E.COMPANHEIRO_PADRAO) };
  }
  var prefs = Object.assign(prefsPadrao(), ler(CHAVE_PREFS) || {});
  var dados = (prefs.salvar && ler(CHAVE_DADOS)) || E.exemplos();

  function salvar() {
    gravar(CHAVE_PREFS, prefs);
    if (prefs.salvar) {
      if (!gravar(CHAVE_DADOS, dados)) avisar('Não foi possível salvar neste aparelho.');
    } else apagar(CHAVE_DADOS);
  }

  /* ===== 3. Componentes reutilizáveis ===== */
  var timerAviso;
  function avisar(msg) {
    var a = $('aviso');
    a.textContent = msg;
    a.classList.add('visivel');
    clearTimeout(timerAviso);
    timerAviso = setTimeout(function () { a.classList.remove('visivel'); }, 2600);
  }

  function abrirModal(titulo, corpo) {
    $('modal-titulo').textContent = titulo;
    $('modal-corpo').replaceChildren(corpo);
    $('modal').hidden = false;
    var foco = $('modal-corpo').querySelector('input, textarea, button');
    if (foco) foco.focus();
  }
  function fecharModal() { $('modal').hidden = true; $('modal-corpo').replaceChildren(); }

  function confirmar(titulo, texto, rotulo, aoConfirmar) {
    abrirModal(titulo, h('div', {},
      h('p', {}, texto),
      h('div', { class: 'linha' },
        h('button', { class: 'btn claro', type: 'button', onclick: fecharModal }, 'Cancelar'),
        h('button', { class: 'btn perigo', type: 'button', onclick: function () { fecharModal(); aoConfirmar(); } }, rotulo))));
  }

  // Mostrado quando um texto salvo parece indicar risco
  function oferecerApoio() {
    abrirModal('Você não precisa passar por isso só', h('div', {},
      h('p', {}, 'Pelo que você escreveu, pode ser importante falar com uma pessoa agora.'),
      h('div', { class: 'linha' },
        h('a', { class: 'btn', href: 'tel:188' }, 'Ligar 188 (CVV)'),
        h('a', { class: 'btn claro', href: 'tel:192' }, 'Ligar 192 (SAMU)')),
      h('div', { class: 'linha' },
        h('a', { class: 'btn claro', href: '#/apoio' }, 'Ver Rede de Apoio'),
        h('button', { class: 'btn claro', type: 'button', onclick: fecharModal }, 'Fechar'))));
  }

  function campoTexto(rotulo, attrs) {
    var multi = attrs.multi;
    delete attrs.multi;
    var el = h(multi ? 'textarea' : 'input', Object.assign(multi ? {} : { type: 'text' }, attrs));
    return { el: el, no: h('label', { class: 'campo' }, rotulo, el) };
  }
  function campoLista(rotulo, pares, atual) {
    var el = h('select', {}, pares.map(function (p) { return h('option', { value: p[0] }, p[1]); }));
    el.value = atual;
    return { el: el, no: h('label', { class: 'campo' }, rotulo, el) };
  }
  function marcar(texto, ligado, aoMudar) {
    var caixa = h('input', { type: 'checkbox', checked: ligado, onchange: function () { aoMudar(caixa.checked); } });
    return h('label', { class: 'marcar' }, caixa, h('span', {}, texto));
  }
  function abas(itens, atual, aoTrocar) {
    return h('div', { class: 'abas' }, itens.map(function (i) {
      return h('button', { type: 'button', 'aria-pressed': String(i[0] === atual), onclick: function () { aoTrocar(i[0]); } }, i[1]);
    }));
  }
  function atalho(href, titulo, texto, classe) {
    return h('a', { class: 'cartao atalho ' + (classe || ''), href: href }, h('strong', {}, titulo), h('span', { class: 'meta' }, texto));
  }
  function seloExemplo(item) { return item.exemplo ? h('span', { class: 'etiqueta' }, 'Exemplo fictício') : null; }

  function botoesEditarExcluir(aoEditar, aoExcluir) {
    return h('div', { class: 'linha' },
      aoEditar ? h('button', { class: 'btn claro pequeno', type: 'button', onclick: aoEditar }, 'Editar') : null,
      h('button', { class: 'btn perigo pequeno', type: 'button', onclick: aoExcluir }, 'Excluir'));
  }
  function excluir(lista, id, depois) {
    confirmar('Excluir registro?', 'Essa ação não pode ser desfeita.', 'Excluir', function () {
      dados[lista] = dados[lista].filter(function (x) { return x.id !== id; });
      salvar(); avisar('Registro excluído.'); (depois || desenhar)();
    });
  }

  /* ===== 4. Telas ===== */

  function telaInicio() {
    var hora = new Date().getHours();
    var ola = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
    return [
      h('h1', {}, ola + '.'),
      h('p', {}, 'Um espaço para ser você.'),
      h('div', { class: 'cartao destaque' },
        h('h2', {}, 'Porque ninguém deveria precisar enfrentar tudo sozinho.'),
        h('a', { class: 'btn', href: '#/conversar' }, 'Conversar com ' + prefs.companheiro.nome)),
      h('div', { class: 'grade' },
        atalho('#/momento', 'Meu Momento', 'Como você está hoje?'),
        atalho('#/diario', 'Meu Diário', 'Guardar uma história')),
      atalho('#/terapia', 'Preparando minha Terapia', 'Organize o que quer levar a um psicólogo.', 'calmo'),
      atalho('#/apoio', 'Rede de Apoio', 'CVV 188, SAMU 192, CAPS e pessoas de confiança.', 'alerta'),
      h('p', { class: 'meta' }, 'O EntreNós não é terapia e não substitui profissionais, pessoas próximas ou serviços de emergência.')
    ];
  }

  /* ----- Conversar ----- */
  var conversaAtual = null;
  var respondendo = {};   // conversas esperando resposta

  function telaConversar() {
    var c = prefs.companheiro;
    var conversa = dados.conversas.find(function (x) { return x.id === conversaAtual; });
    var lista = h('div', { class: 'mensagens', 'aria-live': 'polite' });

    lista.append(h('div', { class: 'balao ele' }, 'Oi, eu sou ' + c.nome + '. Pode escrever no seu tempo.'));
    (conversa ? conversa.mensagens : []).forEach(function (m) {
      lista.append(h('div', { class: 'balao ' + m.autor + (m.crise ? ' crise' : '') },
        m.texto,
        m.crise ? h('span', { class: 'linha' },
          h('a', { class: 'btn pequeno', href: 'tel:188' }, 'Ligar 188'),
          h('a', { class: 'btn claro pequeno', href: 'tel:192' }, 'Ligar 192'),
          h('a', { class: 'btn claro pequeno', href: '#/apoio' }, 'Rede de Apoio')) : null,
        m.autor === 'ele' ? h('small', {}, 'resposta de demonstração') : null));
    });
    if (conversa && respondendo[conversa.id]) {
      lista.append(h('div', { class: 'balao ele digitando', 'aria-label': 'Preparando resposta' }, h('span'), h('span'), h('span')));
    }

    var entrada = h('textarea', { rows: '1', maxlength: '2000', placeholder: 'Escreva aqui…', 'aria-label': 'Mensagem' });
    var form = h('form', { onsubmit: function (ev) { ev.preventDefault(); enviar(entrada.value.trim()); } },
      entrada, h('button', { class: 'btn', type: 'submit' }, 'Enviar'));

    return [
      h('div', { class: 'companheiro' },
        h('div', { class: 'avatar', 'aria-hidden': 'true' }, c.nome.charAt(0).toUpperCase()),
        h('div', {}, h('p', {}, h('strong', {}, c.nome)), h('p', { class: 'meta' }, c.personalidade + ' · voz ' + c.voz.toLowerCase()))),
      h('div', { class: 'cartao alerta meta' }, 'Modo demonstração: as respostas são frases prontas, geradas no seu aparelho. Não há inteligência artificial conectada nem alguém lendo.'),
      h('div', { class: 'linha' },
        h('button', { class: 'btn claro pequeno', type: 'button', onclick: function () { conversaAtual = null; desenhar(); avisar('Nova conversa iniciada.'); } }, 'Nova conversa'),
        h('button', { class: 'btn claro pequeno', type: 'button', onclick: abrirHistorico }, 'Histórico')),
      h('p'),
      lista,
      h('div', { class: 'compor' }, form)
    ];
  }

  function enviar(texto) {
    if (!texto) return;
    var conversa = dados.conversas.find(function (x) { return x.id === conversaAtual; });
    if (!conversa) {
      conversa = { id: novoId(), data: E.dataLocal(), mensagens: [] };
      dados.conversas.unshift(conversa);
      conversaAtual = conversa.id;
    }
    if (respondendo[conversa.id]) { avisar('Aguarde a resposta.'); return; }
    conversa.mensagens.push({ autor: 'eu', texto: texto });
    respondendo[conversa.id] = true;
    salvar(); desenhar();

    E.companheiro.responder(texto, conversa.mensagens).then(function (r) {
      delete respondendo[conversa.id];
      // A conversa pode ter sido apagada enquanto a resposta era preparada
      if (dados.conversas.indexOf(conversa) === -1) return;
      conversa.mensagens.push({ autor: 'ele', texto: r.texto, crise: r.crise });
      salvar();
      if (rotaAtual() === 'conversar') {
        var rascunho = document.querySelector('.compor textarea');
        var valor = rascunho ? rascunho.value : '';
        desenhar();
        document.querySelector('.compor textarea').value = valor;
      }
    });
  }

  function tituloConversa(c) {
    var primeira = c.mensagens.find(function (m) { return m.autor === 'eu'; });
    return primeira ? primeira.texto.slice(0, 60) : 'Conversa';
  }
  function cartaoConversa(c) {
    return h('div', { class: 'cartao' },
      h('p', { class: 'meta' }, dataBonita(c.data), ' ', seloExemplo(c)),
      h('p', { class: 'texto-livre' }, tituloConversa(c)),
      h('div', { class: 'linha' },
        h('button', { class: 'btn pequeno', type: 'button', onclick: function () { conversaAtual = c.id; fecharModal(); ir('conversar'); } }, 'Abrir'),
        h('button', { class: 'btn perigo pequeno', type: 'button', onclick: function () {
          excluir('conversas', c.id, function () { if (conversaAtual === c.id) conversaAtual = null; desenhar(); });
        } }, 'Excluir')));
  }
  function abrirHistorico() {
    abrirModal('Histórico de conversas', h('div', {},
      dados.conversas.length ? dados.conversas.map(cartaoConversa) : h('p', { class: 'vazio' }, 'Nenhuma conversa ainda.'),
      h('button', { class: 'btn claro bloco', type: 'button', onclick: fecharModal }, 'Fechar')));
  }

  /* ----- Diário ----- */
  var filtro = { aba: 'registros', busca: '', data: '', ordem: 'desc' };

  function telaDiario() {
    var resultado = h('div');

    function listar() {
      var termo = filtro.busca.toLowerCase();
      if (filtro.aba === 'conversas') {
        var conversas = dados.conversas.filter(function (c) {
          var tudo = c.mensagens.map(function (m) { return m.texto; }).join(' ').toLowerCase();
          return tudo.indexOf(termo) !== -1 && (!filtro.data || c.data === filtro.data);
        }).sort(porDataDesc);
        if (filtro.ordem === 'asc') conversas.reverse();
        resultado.replaceChildren.apply(resultado, conversas.length ? conversas.map(cartaoConversa) : [h('p', { class: 'vazio' }, 'Nenhuma conversa encontrada.')]);
        return;
      }
      var itens = dados.diario.filter(function (r) {
        return (r.titulo + ' ' + r.texto).toLowerCase().indexOf(termo) !== -1 &&
          (!filtro.data || r.data === filtro.data) &&
          (filtro.aba !== 'importantes' || r.tipo === 'acontecimento');
      }).sort(porDataDesc);
      if (filtro.ordem === 'asc') itens.reverse();
      var nos = itens.map(function (r) {
        return h('article', { class: 'cartao' },
          h('p', { class: 'meta' }, dataBonita(r.data), ' ', r.tipo === 'acontecimento' ? h('span', { class: 'etiqueta' }, 'Importante') : null, ' ', seloExemplo(r)),
          h('h3', {}, r.titulo),
          h('p', { class: 'texto-livre' }, r.texto),
          botoesEditarExcluir(function () { editarRegistro(r); }, function () { excluir('diario', r.id); }));
      });
      resultado.replaceChildren.apply(resultado, nos.length ? nos : [h('p', { class: 'vazio' }, 'Nada por aqui ainda. Que tal criar uma anotação?')]);
    }

    var busca = h('input', { type: 'search', value: filtro.busca, placeholder: 'Pesquisar', 'aria-label': 'Pesquisar registros', oninput: function () { filtro.busca = busca.value; listar(); } });
    var data = campoTexto('Filtrar por data', { type: 'date', value: filtro.data, onchange: function () { filtro.data = data.el.value; listar(); } });
    var ordem = campoLista('Ordem', [['desc', 'Mais recentes'], ['asc', 'Mais antigos']], filtro.ordem);
    ordem.el.addEventListener('change', function () { filtro.ordem = ordem.el.value; listar(); });
    listar();

    return [
      h('h1', {}, 'Meu Diário'),
      h('button', { class: 'btn bloco', type: 'button', onclick: function () { editarRegistro(); } }, 'Nova anotação'),
      h('p'),
      abas([['registros', 'Registros'], ['importantes', 'Importantes'], ['conversas', 'Conversas']], filtro.aba, function (a) { filtro.aba = a; desenhar(); }),
      h('div', { class: 'campo' }, busca),
      h('div', { class: 'grade' }, data.no, ordem.no),
      filtro.data ? h('button', { class: 'btn claro pequeno', type: 'button', onclick: function () { filtro.data = ''; desenhar(); } }, 'Limpar data') : null,
      h('p'),
      resultado
    ];
  }

  function editarRegistro(r) {
    var titulo = campoTexto('Título', { value: r ? r.titulo : '', maxlength: '100', required: true });
    var texto = campoTexto('O que aconteceu?', { multi: true, value: r ? r.texto : '', maxlength: '5000', required: true });
    var data = campoTexto('Data', { type: 'date', value: r ? r.data : E.dataLocal(), required: true });
    var tipo = campoLista('Tipo', [['anotacao', 'Anotação'], ['acontecimento', 'Acontecimento importante']], r ? r.tipo : 'anotacao');
    abrirModal(r ? 'Editar registro' : 'Nova anotação', h('form', { onsubmit: function (ev) {
      ev.preventDefault();
      var novo = { id: r ? r.id : novoId(), titulo: titulo.el.value.trim(), texto: texto.el.value.trim(), data: data.el.value, tipo: tipo.el.value };
      if (!novo.titulo || !novo.texto) { avisar('Preencha o título e o texto.'); return; }
      if (r) Object.assign(r, novo, { exemplo: false }); else dados.diario.push(novo);
      salvar(); fecharModal(); desenhar(); avisar('Registro salvo.');
      if (E.temSinalDeRisco(novo.titulo + ' ' + novo.texto)) oferecerApoio();
    } }, titulo.no, texto.no, data.no, tipo.no,
      h('div', { class: 'linha' },
        h('button', { class: 'btn', type: 'submit' }, 'Salvar'),
        h('button', { class: 'btn claro', type: 'button', onclick: fecharModal }, 'Cancelar'))));
  }

  /* ----- Meu Momento ----- */
  var mesVisto = null, diaVisto = '';

  function telaMomento() {
    var escolhido = '';
    var nota = campoTexto('Quer acrescentar uma observação? (opcional)', { multi: true, maxlength: '1000' });
    var botoes = E.HUMORES.map(function (humor) {
      var b = h('button', { type: 'button', 'aria-pressed': 'false', onclick: function () {
        escolhido = humor;
        botoes.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      } }, humor);
      return b;
    });

    function registrar() {
      if (!escolhido) { avisar('Escolha como você está se sentindo.'); return; }
      var texto = nota.el.value.trim();
      dados.momentos.push({ id: novoId(), data: E.dataLocal(), humor: escolhido, nota: texto });
      salvar(); diaVisto = ''; desenhar(); avisar('Momento registrado.');
      if (E.temSinalDeRisco(texto)) oferecerApoio();
    }

    if (!mesVisto) { var hoje = new Date(); mesVisto = new Date(hoje.getFullYear(), hoje.getMonth(), 1); }
    var ano = mesVisto.getFullYear(), mes = mesVisto.getMonth();
    var comRegistro = {};
    dados.momentos.forEach(function (m) { comRegistro[m.data] = true; });

    var cal = h('div', { class: 'calendario' }, ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(function (d) { return h('span', { class: 'semana' }, d); }));
    for (var v = 0; v < new Date(ano, mes, 1).getDay(); v++) cal.append(h('span'));
    var total = new Date(ano, mes + 1, 0).getDate();
    for (var d = 1; d <= total; d++) {
      (function (dia) {
        var iso = E.dataLocal(new Date(ano, mes, dia));
        cal.append(h('button', { type: 'button', class: comRegistro[iso] ? 'marcado' : null,
          'aria-pressed': String(diaVisto === iso), 'aria-label': dataBonita(iso) + (comRegistro[iso] ? ', com registro' : ''),
          onclick: function () { diaVisto = diaVisto === iso ? '' : iso; desenhar(true); } }, String(dia)));
      })(d);
    }
    function mudarMes(n) { mesVisto = new Date(ano, mes + n, 1); diaVisto = ''; desenhar(true); }

    var historico = dados.momentos.filter(function (m) { return !diaVisto || m.data === diaVisto; }).reverse().sort(porDataDesc);

    return [
      h('h1', {}, 'Meu Momento'),
      h('p', {}, 'Como você está agora? Não existe resposta certa.'),
      h('div', { class: 'humores' }, botoes),
      nota.no,
      h('button', { class: 'btn bloco', type: 'button', onclick: registrar }, 'Registrar momento'),
      h('p'),
      h('div', { class: 'cartao' },
        h('div', { class: 'mes' },
          h('button', { class: 'btn claro pequeno', type: 'button', 'aria-label': 'Mês anterior', onclick: function () { mudarMes(-1); } }, '‹'),
          h('h2', {}, mesVisto.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })),
          h('button', { class: 'btn claro pequeno', type: 'button', 'aria-label': 'Próximo mês', onclick: function () { mudarMes(1); } }, '›')),
        cal),
      h('h2', {}, diaVisto ? dataBonita(diaVisto) : 'Histórico'),
      historico.length ? historico.map(function (m) {
        return h('div', { class: 'cartao' },
          h('p', { class: 'meta' }, dataBonita(m.data), ' ', seloExemplo(m)),
          h('h3', {}, m.humor),
          m.nota ? h('p', { class: 'texto-livre' }, m.nota) : null,
          botoesEditarExcluir(null, function () { excluir('momentos', m.id); }));
      }) : h('p', { class: 'vazio' }, 'Nenhum registro.'),
      h('p', { class: 'meta' }, 'Estes registros são só seus apontamentos. O app não faz diagnósticos nem avaliações.')
    ];
  }

  /* ----- Preparando minha Terapia ----- */
  function telaTerapia() {
    return [
      h('h1', {}, 'Preparando minha Terapia'),
      h('p', {}, 'Anote, do seu jeito, o que você gostaria de conversar com um psicólogo. Você decide o que importa.'),
      h('div', { class: 'linha' },
        h('button', { class: 'btn', type: 'button', onclick: function () { editarTopico(); } }, 'Novo tópico'),
        h('button', { class: 'btn claro', type: 'button', onclick: resumo }, 'Revisar resumo')),
      h('p'),
      E.CATEGORIAS_TERAPIA.map(function (cat) {
        var itens = dados.terapia.filter(function (t) { return t.categoria === cat.id; });
        return h('section', {},
          h('h2', {}, cat.nome + ' (' + itens.length + ')'),
          itens.map(function (t) {
            return h('div', { class: 'cartao' },
              h('p', { class: 'meta' }, dataBonita(t.data), ' ', seloExemplo(t)),
              h('p', { class: 'texto-livre' }, t.texto),
              botoesEditarExcluir(function () { editarTopico(t); }, function () { excluir('terapia', t.id); }));
          }),
          h('button', { class: 'btn claro pequeno', type: 'button', onclick: function () { editarTopico(null, cat.id); } }, 'Adicionar'),
          h('p'));
      })
    ];
  }

  function editarTopico(t, categoria) {
    var cat = campoLista('Assunto', E.CATEGORIAS_TERAPIA.map(function (c) { return [c.id, c.nome]; }), t ? t.categoria : categoria || 'sentimentos');
    var texto = campoTexto('Escreva com suas palavras', { multi: true, value: t ? t.texto : '', maxlength: '2000', required: true });
    abrirModal(t ? 'Editar tópico' : 'Novo tópico', h('form', { onsubmit: function (ev) {
      ev.preventDefault();
      var v = texto.el.value.trim();
      if (!v) { avisar('Escreva algo antes de salvar.'); return; }
      if (t) Object.assign(t, { categoria: cat.el.value, texto: v, exemplo: false });
      else dados.terapia.push({ id: novoId(), categoria: cat.el.value, texto: v, data: E.dataLocal() });
      salvar(); fecharModal(); desenhar(); avisar('Tópico salvo.');
      if (E.temSinalDeRisco(v)) oferecerApoio();
    } }, cat.no, texto.no,
      h('div', { class: 'linha' },
        h('button', { class: 'btn', type: 'submit' }, 'Salvar'),
        h('button', { class: 'btn claro', type: 'button', onclick: fecharModal }, 'Cancelar'))));
  }

  // O usuário escolhe o que entra no resumo. A exportação fica para depois.
  function resumo() {
    var previa = h('p', { class: 'cartao texto-livre' });
    var incluir = {};
    function montar() {
      var partes = E.CATEGORIAS_TERAPIA.map(function (c) {
        var itens = dados.terapia.filter(function (t) { return t.categoria === c.id && incluir[t.id]; });
        return itens.length ? c.nome + ':\n' + itens.map(function (t) { return '• ' + t.texto; }).join('\n') : '';
      }).filter(Boolean);
      previa.textContent = partes.join('\n\n') || 'Marque os tópicos que você quer incluir.';
    }
    var caixas = dados.terapia.map(function (t) {
      return marcar(t.texto, false, function (v) { incluir[t.id] = v; montar(); });
    });
    montar();
    abrirModal('Revisar resumo', h('div', {},
      h('p', { class: 'meta' }, 'Nada é enviado. Você revisa e autoriza o que entra.'),
      caixas.length ? caixas : h('p', {}, 'Ainda não há tópicos.'),
      h('h3', {}, 'Prévia'), previa,
      h('button', { class: 'btn bloco', type: 'button', disabled: true }, 'Exportar resumo (em breve)'),
      h('p'),
      h('button', { class: 'btn claro bloco', type: 'button', onclick: fecharModal }, 'Fechar')));
  }

  /* ----- Rede de Apoio ----- */
  function telaApoio() {
    return [
      h('h1', {}, 'Rede de Apoio'),
      h('p', {}, 'Conversar com pessoas faz diferença. Nenhum aplicativo ou inteligência artificial substitui ajuda humana.'),
      h('div', { class: 'cartao alerta' },
        h('h2', {}, 'SAMU — 192'),
        h('p', {}, 'Emergências médicas: risco imediato à vida, ferimento, intoxicação ou tentativa de suicídio. Ligação gratuita, 24 horas. Você também pode ir a uma UPA ou pronto-socorro.'),
        h('a', { class: 'btn bloco', href: 'tel:192' }, 'Ligar 192')),
      h('div', { class: 'cartao calmo' },
        h('h2', {}, 'CVV — 188'),
        h('p', {}, 'Apoio emocional e prevenção do suicídio, com voluntários. Gratuito, sigiloso, 24 horas. Também há chat e e-mail no site.'),
        h('a', { class: 'btn bloco', href: 'tel:188' }, 'Ligar 188'),
        h('p'),
        h('a', { class: 'btn claro bloco', href: 'https://cvv.org.br', target: '_blank', rel: 'noopener' }, 'Abrir cvv.org.br')),
      h('div', { class: 'cartao' },
        h('h2', {}, 'CAPS e SUS'),
        h('p', {}, 'Os Centros de Atenção Psicossocial (CAPS) são serviços públicos de saúde mental que acolhem pessoas em sofrimento intenso, inclusive por uso de álcool e outras drogas.'),
        h('p', {}, 'Você também pode começar pela Unidade Básica de Saúde (UBS, o "posto") do seu bairro. Para achar o CAPS mais próximo, pergunte na UBS ou na Secretaria de Saúde da sua cidade.'),
        h('a', { class: 'btn claro bloco', href: 'https://www.gov.br/saude/pt-br/caps', target: '_blank', rel: 'noopener' }, 'Saber mais sobre os CAPS')),
      h('div', { class: 'cartao' },
        h('h2', {}, 'Profissionais e pessoas de confiança'),
        h('p', {}, 'Psicólogos e psiquiatras podem acompanhar você. Clínicas-escola de faculdades de Psicologia costumam atender de graça ou a baixo custo.'),
        h('p', {}, 'Pense em alguém de confiança: um amigo, familiar ou professor. Uma mensagem possível: "Não estou bem. Pode conversar comigo hoje?"'),
        h('a', { class: 'btn claro bloco', href: '#/terapia' }, 'Preparar minha conversa'))
    ];
  }

  /* ----- Perfil e Companheiro ----- */
  function telaPerfil() {
    return [
      h('h1', {}, 'Perfil'),
      h('p', { class: 'meta' }, 'Nesta versão não há conta, senha nem servidor.'),
      atalho('#/conheca', 'Conheça seu companheiro', 'Apresentação de ' + prefs.companheiro.nome),
      atalho('#/companheiro', 'Meu companheiro', 'Nome, personalidade, voz e estilo'),
      atalho('#/privacidade', 'Privacidade e configurações', 'Seus dados e suas escolhas'),
      atalho('#/terapia', 'Preparando minha Terapia', 'Seus tópicos organizados', 'calmo'),
      atalho('#/apoio', 'Rede de Apoio', 'Ajuda humana', 'alerta')
    ];
  }

  function telaConheca() {
    var c = prefs.companheiro;
    return [
      h('div', { class: 'avatar grande', 'aria-hidden': 'true' }, c.nome.charAt(0).toUpperCase()),
      h('h1', { style: 'text-align:center' }, 'Conheça seu companheiro'),
      h('p', { style: 'text-align:center' }, c.nome + ' é um só, e você ajusta do seu jeito.'),
      h('div', { class: 'cartao' }, [
        ['Apresentação', c.apresentacao], ['Personalidade', c.personalidade], ['Tom de voz', c.voz], ['Estilo', c.estilo]
      ].map(function (p) { return h('p', {}, h('strong', {}, p[0] + ': '), p[1]); })),
      h('div', { class: 'cartao calmo' },
        h('p', {}, 'É um programa, não uma pessoa. Não é terapeuta, não faz diagnósticos e não substitui quem pode estar ao seu lado.'),
        h('p', { class: 'meta' }, 'Personalidade, voz e estilo passam a influenciar as respostas quando a IA for integrada.')),
      h('a', { class: 'btn bloco', href: '#/conversar' }, 'Começar a conversar'),
      h('p'),
      h('a', { class: 'btn claro bloco', href: '#/companheiro' }, 'Personalizar')
    ];
  }

  function telaCompanheiro() {
    var c = prefs.companheiro;
    var nome = campoTexto('Nome', { value: c.nome, maxlength: '24', required: true });
    var campos = {};
    var nos = Object.keys(E.OPCOES_COMPANHEIRO).map(function (k) {
      var o = E.OPCOES_COMPANHEIRO[k];
      campos[k] = campoLista(o.rotulo, o.opcoes.map(function (x) { return [x, x]; }), c[k]);
      return campos[k].no;
    });
    return [
      h('h1', {}, 'Meu companheiro'),
      h('p', {}, 'Personalidade e voz são escolhas independentes: pode ser divertida com voz tranquila.'),
      h('form', { onsubmit: function (ev) {
        ev.preventDefault();
        var n = nome.el.value.trim();
        if (!n) { avisar('Dê um nome ao companheiro.'); return; }
        c.nome = n;
        Object.keys(campos).forEach(function (k) { c[k] = campos[k].el.value; });
        salvar(); avisar('Preferências salvas.'); ir('conheca');
      } }, nome.no, nos, h('button', { class: 'btn bloco', type: 'submit' }, 'Salvar'))
    ];
  }

  /* ----- Privacidade ----- */
  function telaPrivacidade() {
    return [
      h('h1', {}, 'Privacidade e configurações'),
      h('div', { class: 'cartao' },
        h('h2', {}, 'Como funciona'),
        h('p', {}, 'Este é um protótipo. Não há servidor, conta nem IA conectada. O app não envia o que você escreve.'),
        h('p', {}, 'Diário, conversas, momentos e tópicos somem ao fechar ou recarregar o app, a menos que você ative a opção abaixo.'),
        h('p', {}, h('strong', {}, 'Seus desabafos nunca serão usados para anúncios direcionados.'))),
      h('div', { class: 'cartao alerta' },
        h('h2', {}, 'Armazenamento de teste'),
        marcar('Salvar meus registros neste aparelho', prefs.salvar, function (v) {
          prefs.salvar = v; salvar(); avisar(v ? 'Registros salvos neste aparelho.' : 'Cópia no aparelho apagada.');
        }),
        h('p', { class: 'meta' }, 'Sem criptografia: quem usar este navegador pode ler. Use apenas textos de teste. Ainda não existe armazenamento seguro em servidor.')),
      h('div', { class: 'cartao' },
        h('h2', {}, 'Memória do companheiro'),
        marcar('Permitir que o companheiro lembre de conversas (futuro)', prefs.memoria, function (v) { prefs.memoria = v; salvar(); }),
        h('p', { class: 'meta' }, 'Desligada por padrão. Na demonstração não há memória: a escolha fica guardada para a futura integração.')),
      h('div', { class: 'cartao' },
        h('h2', {}, 'Consentimento informado'),
        h('p', {}, prefs.consentimento ? 'Você confirmou que leu os avisos.' : 'Ainda não confirmado.'),
        h('button', { class: 'btn claro pequeno', type: 'button', onclick: consentimento }, 'Ler avisos'),
        prefs.consentimento ? h('button', { class: 'btn perigo pequeno', type: 'button', style: 'margin-left:8px', onclick: function () {
          prefs.consentimento = false; salvar(); desenhar(); consentimento();
        } }, 'Revogar') : null),
      h('div', { class: 'cartao' },
        h('h2', {}, 'Seus dados'),
        h('button', { class: 'btn claro bloco', type: 'button', onclick: exportar }, 'Exportar registros'),
        h('p'),
        h('button', { class: 'btn perigo bloco', type: 'button', onclick: function () {
          confirmar('Excluir todos os registros?', 'Apaga diário, conversas, momentos e tópicos, inclusive os exemplos.', 'Excluir tudo', function () {
            dados = { diario: [], momentos: [], terapia: [], conversas: [] };
            conversaAtual = null; salvar(); desenhar(); avisar('Registros excluídos.');
          });
        } }, 'Excluir registros'),
        h('p'),
        h('button', { class: 'btn perigo bloco', type: 'button', onclick: function () {
          confirmar('Excluir conta?', 'Não há conta em servidor. Isto apaga tudo o que o app guardou neste aparelho e volta ao estado inicial.', 'Excluir', function () {
            apagar(CHAVE_PREFS); apagar(CHAVE_DADOS);
            prefs = prefsPadrao(); dados = E.exemplos(); conversaAtual = null;
            ir('inicio'); consentimento();
          });
        } }, 'Excluir conta'))
    ];
  }

  // Mostra o texto para copiar e oferece download (alguns APKs bloqueiam download)
  function exportar() {
    var json = JSON.stringify({ exportadoEm: new Date().toISOString(), registros: dados, companheiro: prefs.companheiro }, null, 2);
    var area = h('textarea', { readonly: true, value: json, 'aria-label': 'Registros exportados' });
    abrirModal('Exportar registros', h('div', {},
      h('p', { class: 'meta' }, 'O conteúdo é pessoal. Guarde em um lugar seguro.'),
      area,
      h('div', { class: 'linha' },
        h('button', { class: 'btn', type: 'button', onclick: function () {
          var url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
          var a = h('a', { href: url, download: 'entrenos-registros.json' });
          document.body.append(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        } }, 'Baixar arquivo'),
        h('button', { class: 'btn claro', type: 'button', onclick: function () {
          area.select();
          var ok = false;
          try { ok = document.execCommand('copy'); } catch (e) { /* sem suporte */ }
          avisar(ok ? 'Copiado.' : 'Selecione o texto e copie.');
        } }, 'Copiar'),
        h('button', { class: 'btn claro', type: 'button', onclick: fecharModal }, 'Fechar'))));
  }

  function consentimento() {
    var aceito = false;
    var botao = h('button', { class: 'btn bloco', type: 'button', disabled: true, onclick: function () {
      prefs.consentimento = true; salvar(); fecharModal(); desenhar();
    } }, 'Continuar');
    abrirModal('Antes de começar', h('div', {},
      h('p', {}, 'O EntreNós é um espaço para se expressar e refletir. Não é terapia e não substitui psicólogos, médicos, família, amigos ou emergências.'),
      h('p', {}, 'Esta é uma demonstração: não há IA conectada nem armazenamento seguro. Evite escrever dados sensíveis reais.'),
      h('p', {}, 'Em crise, ligue 188 (CVV). Em emergência médica, 192 (SAMU).'),
      marcar('Li e entendi', false, function (v) { aceito = v; botao.disabled = !aceito; }),
      botao));
  }

  /* ===== 5. Navegação =====
     Cada tela tem um endereço (#/diario). Assim o botão "voltar"
     do Android funciona. "aba" indica o item destacado na barra. */
  var ROTAS = {
    inicio: { titulo: 'EntreNós', aba: 'inicio', tela: telaInicio },
    conversar: { titulo: 'Conversar', aba: 'conversar', tela: telaConversar },
    diario: { titulo: 'Diário', aba: 'diario', tela: telaDiario },
    momento: { titulo: 'Momento', aba: 'momento', tela: telaMomento },
    perfil: { titulo: 'Perfil', aba: 'perfil', tela: telaPerfil },
    conheca: { titulo: 'Companheiro', aba: 'perfil', tela: telaConheca, pai: 'perfil' },
    companheiro: { titulo: 'Personalizar', aba: 'perfil', tela: telaCompanheiro, pai: 'perfil' },
    privacidade: { titulo: 'Privacidade', aba: 'perfil', tela: telaPrivacidade, pai: 'perfil' },
    terapia: { titulo: 'Terapia', aba: '', tela: telaTerapia, pai: 'inicio' },
    apoio: { titulo: 'Apoio', aba: '', tela: telaApoio, pai: 'inicio' }
  };

  function rotaAtual() {
    var r = location.hash.replace('#/', '');
    return Object.prototype.hasOwnProperty.call(ROTAS, r) ? r : 'inicio';
  }
  function ir(rota) {
    if (rotaAtual() === rota) desenhar(); else location.hash = '#/' + rota;
  }

  function desenhar(manterPosicao) {
    var nome = rotaAtual(), rota = ROTAS[nome];
    var y = window.scrollY;
    $('titulo').textContent = rota.titulo;
    $('voltar').hidden = false;
    $('voltar').style.visibility = rota.pai ? 'visible' : 'hidden';
    var tela = $('tela');
    tela.replaceChildren();
    [].concat(rota.tela()).flat(Infinity).forEach(function (no) { if (no) tela.append(no); });
    Array.prototype.forEach.call($('nav').children, function (a) {
      if (a.dataset.rota === rota.aba) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (nome === 'conversar') window.scrollTo(0, conversaAtual ? document.body.scrollHeight : 0);
    else window.scrollTo(0, manterPosicao === true ? y : 0);
  }

  /* ===== 6. Início do app ===== */
  [['inicio', 'Início'], ['conversar', 'Conversar'], ['diario', 'Diário'], ['momento', 'Momento'], ['perfil', 'Perfil']].forEach(function (i) {
    var a = h('a', { href: '#/' + i[0] }, icone(i[0]), h('span', {}, i[1]));
    a.dataset.rota = i[0];
    $('nav').append(a);
  });
  $('voltar').append(icone('voltar'));
  $('voltar').addEventListener('click', function () { ir(ROTAS[rotaAtual()].pai || 'inicio'); });

  window.addEventListener('hashchange', function () {
    fecharModal();
    var tela = $('tela');
    desenhar();
    tela.classList.remove('entrar'); void tela.offsetWidth; tela.classList.add('entrar');
    tela.focus({ preventScroll: true });
    if (!prefs.consentimento && rotaAtual() !== 'apoio') consentimento();
  });
  // Esc fecha a janela (menos o consentimento, que precisa de resposta)
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && prefs.consentimento) fecharModal();
  });

  desenhar();
  // A Rede de Apoio fica sempre acessível, mesmo sem consentimento
  if (!prefs.consentimento && rotaAtual() !== 'apoio') consentimento();

  // Service worker só em HTTPS publicado: evita cache "preso" no preview do Spck
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/^(localhost|127\.)/.test(location.hostname)) {
    navigator.serviceWorker.register('service-worker.js').catch(function () { /* o app funciona sem ele */ });
  }
})();
