#!/usr/bin/env node
/*
 checar-poluicao.cjs — checagem de poluição de tela do Boletim NCNaves.

 É a "DEFINIÇÃO DE PRONTO" do CLAUDE.md (seção PADRÕES DE TELA): roda em
 TODA tarefa que mexa no index.html, antes de abrir o pull request, e o
 resultado (checklist ✅/❌) vai colado no resumo do PR. PR com ❌ novo não
 pode ser aberto — corrige antes. Os ❌ que já existiam estão listados no
 ESTADO.md (seção "Telas × padrões") e vão sendo zerados tarefa a tarefa.

 O que ela faz (tudo sem rede, como um celular offline, largura 390 px):
   1. Renderiza uma unidade de café (f23), uma de grãos (f33), uma de
      pecuária (f26), o boletim de pós-colheita (f23), o painel da
      Diretoria, a tela Relatórios, os Faróis de registro (v60, com linhas de
      exemplo, medidos como Cadastros), a porta única "Colar do WhatsApp"
      (v86) e TODOS os níveis de Cadastros (ADMIN).
   2. Mede a altura de cada tela ao abrir: no boletim nenhuma seção pode
      nascer aberta; em Cadastros nenhuma tela acima de 2 alturas (2 × 844 px)
      sem campo de busca.
   3. Abre cada seção de lançamento (as que têm botão "＋") e conta o que
      fica visível: só a lista compacta e o "＋" — nenhum campo, chip ou
      seletor antes do toque em "＋". Exceção definida na v69: o par de
      chips de resposta explícita de ausência ("Nada a registrar hoje" ·
      "Registrar…", container [data-resp-secao]) faz parte do estado
      compacto das seções EVENTUAIS (docs/definicao-de-pronto.md, item 11).
   4. Toca em "＋" e confere o padrão de 3 passos: primeiro só o ONDE
      (chips de talhão/pivô/pasto), nada de campo ou seletor junto.
   5. Procura termos de café nas telas de grãos/pecuária e vice-versa.
      A lista de termos exclusivos vive em docs/catalogos-por-atividade.md,
      seção "Termos exclusivos por atividade" — o script lê de lá.
   6. Confere que toda lista com mais de 12 itens tem busca e que todo
      detalhe tem a ação principal visível sem rolar.
   7. Padrão visual da casa: sem gradiente, sem sombra, sem canto
      arredondado, toque ≥ 44 px — medido no CSS calculado de cada tela.
   8. Texto longo em lista (v68; desde a v99 medido na tela do relatório
      narrativo — "ver com os números ›" —, porque a lista de Textos para
      revisar deixou de ter prévia): o cartão nasce colapsado (3 linhas,
      corte por linha inteira), cabe em menos de uma tela, deixa o bloco
      "Números" visível sem rolar, copia o texto integral sem expandir,
      e "ler texto completo" abre a folha de tela cheia (cabeçalho fixo,
      ação principal visível, origem completa) e devolve a rolagem.
   9. Ação desabilitada por perfil (v71): no painel da Diretoria e no
      boletim enviado (visto pela Diretoria e pelo gerente das três
      atividades) a ação de outro papel aparece esmaecida em cinza neutro,
      com aria-disabled; o toque mostra "Ação do/da …" sem modal e sem
      mudar de tela; nenhum texto de culpa ("sem permissão", "bloqueado");
      nunca mais da metade das ações da linha; zero na tela de apontamento.
  10. Decisão e confirmação (v72): nenhum confirm()/alert() nativo dispara em
      nenhum cenário; o botão de avanço (Enviar boletim / Enviar registro do
      dia) nasce inativo no formulário vazio com o MESMO visual do botão de
      perfil, o toque mostra o que falta (próxima ação, sem "obrigatório" /
      "esqueceu"), e ele ativa no lugar ao escolher o clima (sem redesenhar);
      "Descartar" abre o diálogo único: pergunta terminada em "?", sem "tem
      certeza", emoji ou exclamação, exatamente dois botões, nenhum campo,
      verbo no afirmativo (até três palavras, nunca Sim/OK/Confirmar) e, por
      ser destrutivo, sem destaque; "Cancelar" fecha sem sair da tela.
  11. Régua de 7 dias (v73): na casa do gerente das três atividades e na
      casa do pós-colheita a régua tem 7 células fixas (sem rolar de lado,
      cada uma ≥ 44 px), dias em português (seg…dom), do mais recente à
      esquerda, nenhum dia futuro, hoje selecionado ao abrir e marcado
      mesmo com outro dia escolhido; o toque troca o dia sem teclado nem
      seletor nativo, sem sair da tela, e o dia sem registro cai no vazio
      da função única (nomeia unidade e dia, sem termo proibido); cabeçalho
      contextual + régua abaixo de 25 % da altura útil; nenhum
      input type=date na tela.
  13. Plano do dia (v75): nas três atividades, sem plano nada aparece (nem linha
      na casa, nem faixa no boletim); com plano, a faixa do topo traz até 3 linhas,
      cada uma em UMA linha visual a 360 px, com a caixinha de status que o app
      troca de ⚪ para ✅ sozinho quando o registro entra (sem redesenhar) e sem
      termo de cobrança; ao enviar, a folha "Amanhã" abre depois do cinto de
      segurança, com dois botões de verbo e "Pular", sem régua, chip removível,
      ação por perfil, botão de avanço, badge nem seletor de data, e o apontamento
      revela ONDE → O QUÊ → DETALHES um passo por vez; a pergunta do motivo aparece
      uma vez por chips e NÃO aparece em dia impedido pelo clima declarado (o desvio
      entra como "clima"); salvar fecha o plano dentro do boletim, envia e guarda o
      plano de amanhã; o cartão da Diretoria ordena por desvios evitáveis, nomeia o
      recorte no vazio e não mostra nome de gerente.
  14. Planejamento (v77): a área Planejamento (Diretoria/Escritório) é medida com as
      MESMAS regras de Cadastros (altura, busca em lista longa, ação principal fixa no
      rodapé, níveis, cabeçalho com voltar, padrão visual) porque usa as classes de
      Cadastros (P10); além disso a ação rápida "⋯" abre no lugar (sem tela nova, sem
      modal, alvo ≥ 44 px) e um toque muda o status; desde a v91 o toque redesenha SÓ o
      cartão (a tarefa não some), deixa "Salvo · … · desfazer" no lugar e o 2º nível
      ("Travado") abre embaixo sem esconder a fileira; travada por chuva ou por terceiro
      fica ⏸️ e NUNCA vermelha; nenhuma pastilha aparece sem pendência; desde a v90 a
      pré-visualização do QUADRO do escritório (matriz fazenda × insumo, o segundo
      formato da mesma colagem) é medida como tela ("Planejamento › Conferir o quadro")
      e provada: o bloco "❓ Confirmar se é a mesma tarefa" tem três chips e nenhum
      campo, o Gravar nasce inativo dizendo a próxima ação e ativa no lugar depois da
      resposta, sem nativo, sem sair da tela e sem termo de cobrança; e na casa do
      gerente a faixa "Tarefas da reunião" traz no máximo 3 linhas, cada uma em UMA
      linha visual a 360 px, na ordem 🔴 → 🟡 → ⏸️ → 🟢, sem termo de cobrança, com um
      toque abrindo a folha e outro mudando o status — sem campo de digitação e sem
      diálogo nativo.
  12. Chips removíveis da multi-seleção (v74): em toda multi-seleção FORA do
      apontamento em 3 passos (café: problemas da irrigação e setores
      fertirrigados; Cadastros: código combinado) a seleção vazia não desenha nada
      (nem contador zerado, nem área reservada); ao escolher, aparecem o
      contador ("N … selecionados") e um chip por item com × à direita
      (44 × 44 px, rótulo acessível "Remover <nome>"), quebrando em linhas
      sem rolar de lado; mais de 6 itens → 6 + "+K" que expande; o × remove
      na hora sem confirmação, sem nativo e sem sair da tela; o toque no
      corpo do chip não faz nada; remover o último volta ao vazio. Nos grãos a
      única multi-seleção (problemas do pivô) mora no cartão de apontamento e por
      isso NÃO recebe o componente — o script prova a ausência com a seleção feita.

  20. Relatórios em três níveis (v99): com 24 textos por unidade + 1 de grupo
      semeados (o relato do Nilo de 16/09/2026), a tela Relatórios cabe em UMA
      tela e tem só duas linhas de menu (Textos para revisar · Números) com o
      estado na própria linha, sem prévia e sem cartão; "Textos para revisar"
      abre com as abas 🏢 Grupo · ☕ Café · 🌾 Grãos · 🐂 Pecuária (contadores
      1 · 10 · 5 · 9 e, desde a v102, 🐃 Confinamento 1) numa fileira que quebra em linhas e nunca passa de 390 px;
      a aba ☕ Café cabe em 2 telas com 10 unidades, uma linha por unidade na
      ordem da tela inicial (nome + estado, sem prévia), atividade decidida
      pelo catálogo por id; o toque abre a folha com o texto integral daquela
      unidade e fechar devolve a mesma aba e a mesma rolagem; unidade sem
      texto lê "sem texto neste período" sem ação; "Números" é o conteúdo de
      antes em tela própria (filtro, lista, relatório com anterior/próximo,
      Compartilhar e PDF) e o voltar devolve um degrau por vez.
  22. Ordem de serviço de máquina (v104): o cartão é o primeiro da tela de atividades (acima do Café); a casa do
      gerente tem UMA porta; o pedido tem três campos e nasce com "Enviar OS" inativo dizendo a próxima ação, ativa
      no lugar; conferência pelo diálogo único; OS sem número fica na fila e o botão do WhatsApp nasce inativo;
      "‹ Voltar" devolve à casa. Prova completa (número do banco simulado, PDF): scripts/teste_os.cjs.
  21. Confinamento (v102; v103: diário por curral, multi-seleção com chips removíveis, tela do lote
      cheia em até 2 telas sem vermelho por falta de dado): a casa do gerente de confinamento (código VF-6318, unidade
      f22f) é medida como casa de gerente (régua de 7 dias, altura, visual); sem lote,
      "Preencher diário" nasce inativo dizendo a próxima ação; a entrada de lote revela
      curral → grupo genético → detalhes um passo por vez (zero campo antes do toque
      anterior, data em chips, nunca input type=date), com "Criar lote" inativo até o que
      falta; a tela do lote mostra números calculados e "sem pesagem desde a entrada" sem
      farol vermelho; o diário (uma linha por lote) é medido como boletim — zero termos de
      café, grãos e pecuária; "Enviar diário" inativo nomeia o lote e o campo que faltam,
      ativa no lugar depois de sobra + curral e fica no rodapé visível sem rolar. As telas
      de café, grãos e pecuária passam a ser varridas também pelos termos do confinamento.
  15. Insumos (v86): a porta única "Colar do WhatsApp" tem uma tela e um campo,
      com o botão de avanço inativo dizendo a próxima ação (sem nativo e sem sair
      da tela); a mensagem do grupo é classificada sozinha e o tipo pode ser
      trocado por chips; a pré-visualização traz os totais de conferência e PEDE a
      unidade do nome que não casou, em vez de adivinhar; no boletim, o cartão de
      chegada é o único elemento novo sempre visível, com três respostas de 44 px,
      um toque que grava no lugar (sem modal e sem nativo) e o desaparecimento
      depois da resposta; a seção de saldo nasce fechada; e no painel da Diretoria
      o cartão "Insumos" nasce recolhido, com a cobrança por fornecedor e sem
      nenhum termo de cobrança ao campo.

 Uso (na raiz do repositório):
   node scripts/checar-poluicao.cjs                # imprime o checklist
   node scripts/checar-poluicao.cjs /tmp/poluicao  # + grava JSON e o .md
   node scripts/checar-poluicao.cjs --so-resumo    # só a linha final

 Precisa do pacote playwright (global) e do Chromium dele — mesma
 exigência do scripts/regressao_render.cjs. Não é parte do app.
 Sai com código 1 quando há algum ❌ (para servir de trava em CI).
*/
const fs = require('fs');
const path = require('path');
const http = require('http');
let pw;
try { pw = require('playwright'); } catch (e) { pw = require('/opt/node22/lib/node_modules/playwright'); }

const RAIZ = path.resolve(__dirname, '..');
const argv = process.argv.slice(2);
const soResumo = argv.includes('--so-resumo');
const saida = argv.find(a => !a.startsWith('--')) || null;
const VP = { width: 390, height: 844 };   /* iPhone 12–14: largura ≤ 400 px */
const ALVO_TELAS = 2;                       /* altura-alvo: 2 telas */
const TOQUE_MIN = 44;                       /* alvo de toque mínimo, px */
const ALVO_PAINEL = 4;                      /* v88: teto de altura do painel da Diretoria ao abrir, em telas (era 4,15 na v87) */
const LISTA_MAX_SEM_BUSCA = 12;
const CODIGOS = { f23: 'VR-7061', f33: 'FM-9028', f26: 'AS-6754', f14c: 'CC-6081', DIRETORIA: 'DIRETORIA-8034', ADMIN: 'ADMIN-9561' };

/* ---------- termos exclusivos por atividade (fonte: docs/catalogos-por-atividade.md) ---------- */
function lerTermos() {
  const md = fs.readFileSync(path.join(RAIZ, 'docs/catalogos-por-atividade.md'), 'utf8').split('\n');
  const ini = md.findIndex(l => /^## .*Termos exclusivos por atividade/i.test(l));
  if (ini < 0) throw new Error('docs/catalogos-por-atividade.md sem a seção "Termos exclusivos por atividade"');
  const termos = {}; let atual = null;
  for (let i = ini + 1; i < md.length; i++) {
    const l = md[i];
    if (/^## /.test(l)) break;
    const h = /^### (Caf[ée]|Gr[ãa]os|Pecu[áa]ria|Confinamento)/i.exec(l);
    if (h) { const k = norm(h[1]); atual = k.startsWith('caf') ? 'CAFE' : k.startsWith('gra') ? 'GRAOS' : k.startsWith('pecu') ? 'PECUARIA' : 'CONFINAMENTO'; termos[atual] = termos[atual] || []; continue; }
    if (!atual || !l.trim() || l.trim().startsWith('>') || l.trim().startsWith('<!--')) continue;
    l.split(/[,;·]/).map(t => t.trim()).filter(Boolean).forEach(t => termos[atual].push(t));
  }
  ['CAFE', 'GRAOS', 'PECUARIA', 'CONFINAMENTO'].forEach(a => { if (!termos[a] || !termos[a].length) throw new Error('lista de termos vazia para ' + a); });
  return termos;
}
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function acharTermos(texto, lista) {
  const t = ' ' + norm(texto).replace(/[^a-z0-9]+/g, ' ') + ' ';
  return lista.filter(termo => t.includes(' ' + norm(termo).replace(/[^a-z0-9]+/g, ' ') + ' '));
}

/* ---------- servidor estático (só os arquivos do app) ---------- */
function servir(dir) {
  return new Promise(res => {
    const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.pdf': 'application/pdf', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
    const srv = http.createServer((req, r) => {
      let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
      const f = path.join(dir, p);
      if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(r);
    });
    srv.listen(0, '127.0.0.1', () => res({ srv, base: 'http://127.0.0.1:' + srv.address().port }));
  });
}

/* ---------- código que roda DENTRO da página ---------- */
const NA_PAGINA = {
  /* medidas gerais da tela como ela abre */
  medir: () => {
    const vis = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const app = document.querySelector('#app');
    const acao = [...app.querySelectorAll('.rodape .btn, .cad-rodape .btn, #bt-enviar, #bt-enviar-pos')].find(vis);
    let acaoVisivel = null;
    if (acao) { const r = acao.getBoundingClientRect(); acaoVisivel = r.top >= 0 && r.bottom <= innerHeight; }
    return {
      altura: document.documentElement.scrollHeight,
      largura: document.documentElement.scrollWidth,
      secoesAbertas: [...app.querySelectorAll('details.secao[open]')].map(d => d.querySelector('summary').textContent.trim().split('\n')[0].replace(/\s+/g, ' ').slice(0, 40)),
      subsecoesAbertas: app.querySelectorAll('details.subsec[open]').length,
      temBusca: !!app.querySelector('.cad-busca, input[placeholder^="Buscar"]'),
      itensLista: app.querySelectorAll('.cad-item, .cad-menu, .perfil-btn').length,
      acaoPrincipal: acao ? acao.textContent.trim().replace(/\s+/g, ' ').slice(0, 40) : null,
      acaoVisivel,
      /* formulário visível fora de "Mais opções"/"Zona de cuidado" (a busca não conta) */
      temForm: [...app.querySelectorAll('input:not(.cad-busca):not([type=file]), select, textarea')].filter(vis).length > 0,
      temVoltar: !!app.querySelector('.topo [data-cadvoltar], .topo [data-voltar], .topo #bt-voltar') || [...app.querySelectorAll('.topo button')].some(b => b.textContent.includes('‹')),
      topoFixo: (() => { const t = app.querySelector('.topo'); return !!t && ['sticky', 'fixed'].includes(getComputedStyle(t).position); })(),
      blocosAbertos: [...app.querySelectorAll('details.cad-bloco[open]')].map(d => d.querySelector('summary').textContent.trim().replace(/\s+/g, ' ').slice(0, 30)),
      titulo: (app.querySelector('.topo h1, h1') || {}).textContent || '',
    };
  },
  /* v71: ações desabilitadas por perfil (.acao-off) — visual, acessibilidade, toque, densidade */
  acoesOff: () => {
    const vis = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const app = document.querySelector('#app');
    const offs = [...app.querySelectorAll('.acao-off[data-papel]')].filter(vis);
    const linhas = [...new Set(offs.map(b => b.parentElement))];
    const total = linhas.reduce((s, l) => s + [...l.querySelectorAll('button')].filter(vis).length, 0);
    const cores = el => { const cs = getComputedStyle(el); return [cs.color, cs.backgroundColor, cs.borderTopColor].join(' | '); };
    const proibidos = /permiss|negad|autoriz|bloquead|privil|proibid/i;
    let alertas = 0; const alertaOrig = window.alert; window.alert = () => { alertas++; };
    const telaAntes = telaAtual, htmlAntes = app.innerHTML.length;
    const itens = offs.map(b => {
      b.click();
      const conteudo = getComputedStyle(b, '::after').content || '';
      const nota = /^"/.test(conteudo) ? conteudo.slice(1, -1) : '';
      const r = {
        rotulo: b.textContent.trim(), ariaDisabled: b.getAttribute('aria-disabled') === 'true', ariaLabel: b.getAttribute('aria-label') || '',
        temAcao: !!(b.id || Object.keys(b.dataset).some(k => k !== 'papel')), estilo: b.classList.contains('acao-off') ? getComputedStyle(b).borderTopStyle : '',
        cores: cores(b), vermelho: /181, 67, 46/.test(cores(b)), icone: /[\u{1F512}\u{1F6AB}\u{26D4}]/u.test(b.textContent),
        nota, mostrou: b.classList.contains('mostra') && nota.length > 0, proibido: proibidos.test(nota + ' ' + (b.getAttribute('aria-label') || '')),
        modal: !!document.querySelector('dialog[open], #folha-texto'),
      };
      b.click();
      return r;
    });
    window.alert = alertaOrig;
    return { itens, total, alertas, mesmaTela: telaAtual === telaAntes && app.innerHTML.length === htmlAntes, tela: telaAtual };
  },
  /* padrão visual da casa, medido no CSS calculado do que está visível */
  visual: () => {
    const vis = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const rot = el => (el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '') + ' "' + (el.textContent || el.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 24) + '"');
    const app = document.querySelector('#app');
    const out = { raio: [], sombra: [], gradiente: [], toque: [] };
    const junta = (arr, el) => { const r = rot(el); if (!arr.includes(r)) arr.push(r); };
    [...app.querySelectorAll('*')].filter(vis).forEach(el => {
      const cs = getComputedStyle(el);
      if (cs.backgroundImage && cs.backgroundImage.includes('gradient')) junta(out.gradiente, el);
      if (cs.boxShadow && cs.boxShadow !== 'none') junta(out.sombra, el);
      if (el.matches('button, input, select, textarea, .cartao, .secao, .subcartao, .aviso, .cad-item, .cad-menu, .cad-bloco, .chip, .tag, .perfil-btn, img, .farol, .ico') && parseFloat(cs.borderTopLeftRadius) > 0 && el.offsetWidth > 20) junta(out.raio, el);
      if (el.matches('button, input, select, textarea, a[href], summary, .chip, .cad-item, .cad-menu') && !el.matches('input[type=file]')) {
        const b = el.getBoundingClientRect(); if (b.height > 0 && b.height < 44) junta(out.toque, el);
      }
    });
    return out;
  },
  /* seções de lançamento: abre uma a uma e conta o que aparece antes do "＋" */
  secoes: () => {
    const vis = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const app = document.querySelector('#app');
    const txt = el => el.textContent.trim().replace(/\s+/g, ' ');
    const inspecionar = (det, nivel) => {
      const corpo = det.querySelector(':scope > .corpo') || det;
      /* v69: o par de chips de resposta explícita de ausência ("Nada a registrar hoje" · "Registrar…", [data-resp-secao])
         faz parte do estado compacto da seção eventual — não é campo de lançamento antes do ＋ */
      const campos = [...corpo.querySelectorAll('input, select, textarea, .chip')].filter(vis).filter(el => !el.closest('[data-resp-secao]')).filter(el => !el.closest('details.subsec, details.fase-op') || el.closest('details.subsec, details.fase-op') === det);
      const botoes = [...corpo.querySelectorAll('button')].filter(vis).filter(b => !b.closest('[data-resp-secao]')).filter(b => !b.classList.contains('chip') && !b.closest('details.subsec') || b.closest('details.subsec') === det);
      const mais = botoes.filter(b => txt(b).startsWith('＋'));
      const outros = botoes.filter(b => !txt(b).startsWith('＋'));
      const camposFora = campos.filter(el => !el.closest('details.subsec') || el.closest('details.subsec') === det);
      return {
        titulo: txt(det.querySelector(':scope > summary')).replace(/›$/, '').trim().slice(0, 48),
        nivel, ehLancamento: mais.length > 0,
        mais: mais.map(txt), camposVisiveis: camposFora.length,
        exemplosCampos: camposFora.slice(0, 5).map(el => el.tagName.toLowerCase() + (el.placeholder ? ' "' + el.placeholder.slice(0, 22) + '"' : el.classList.contains('chip') ? ' "' + txt(el).slice(0, 22) + '"' : '')),
        outrosBotoes: outros.map(txt).slice(0, 6),
        subsecoes: nivel === 1 ? [...det.querySelectorAll('details.subsec')].map(s => { s.open = true; const r = inspecionar(s, 2); s.open = false; return r; }) : [],
      };
    };
    const res = [];
    [...app.querySelectorAll('details.secao')].forEach(det => { det.open = true; res.push(inspecionar(det, 1)); det.open = false; });
    return res;
  },
  /* depois do toque em "＋": o que o cartão novo mostra de uma vez */
  cartaoNovo: (idBotao) => {
    const vis = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const app = document.querySelector('#app');
    const bt = app.querySelector(idBotao); if (!bt) return null;
    const det = bt.closest('details'); if (det) { det.open = true; let d2 = det.parentElement.closest('details'); while (d2) { d2.open = true; d2 = d2.parentElement.closest('details'); } }
    const antes = app.querySelectorAll('input, select, textarea, .chip').length;
    bt.click();
    /* o cartão novo é o que apareceu perto do botão (lista logo acima); a seção pode ter sido re-renderizada */
    const bt2 = app.querySelector(idBotao) || bt;
    const lista = bt2.previousElementSibling && bt2.previousElementSibling.matches('div[id^="lista"], div[id^="bloco"]') ? bt2.previousElementSibling : (bt2.parentElement || app);
    const cartao = lista.lastElementChild && lista.lastElementChild.matches('.subcartao, [data-pecmov], [data-pecsan], [data-pecmassa], [data-pecnut], [data-peclote], [data-pecev], [data-irg], [data-fnrow]') ? lista.lastElementChild : lista;
    const q = s => [...cartao.querySelectorAll(s)].filter(vis);
    const labels = q('label').map(l => l.textContent.trim().replace(/\s+/g, ' ').slice(0, 30));
    return {
      botao: bt.textContent.trim().replace(/\s+/g, ' '),
      selects: q('select').length, inputs: q('input:not([type=file]), textarea').length, chips: q('.chip').length,
      rotulos: labels.slice(0, 8), totalRotulos: labels.length,
      primeiroRotulo: labels[0] || '',
      primeiroControle: (() => { const c = [...cartao.querySelectorAll('select, input:not([type=file]), textarea, .chip')].filter(vis)[0]; return c ? (c.classList.contains('chip') ? 'chip' : c.tagName.toLowerCase()) : ''; })(),
      apareceu: app.querySelectorAll('input, select, textarea, .chip').length - antes,
    };
  },
  /* v68: cartão colapsado do texto longo (tela Relatórios com semente) — mede o 1º cartão (texto longo) e o 2º (texto curto) */
  textoLongo: () => {
    const vis = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const app = document.querySelector('#app');
    const cartoes = [...app.querySelectorAll('.txt-cartao')];
    const h2 = [...app.querySelectorAll('h2, details.secao > summary')].find(h => /Números/.test(h.textContent));
    const olhar = c => {
      if (!c) return null;
      const r = c.getBoundingClientRect(), previa = c.querySelector('.txt-previa'), ler = c.querySelector('.txt-ler'), cop = c.querySelector('[data-txtcopiar]');
      const lh = previa ? parseFloat(getComputedStyle(previa).lineHeight) : 0;
      /* último caractere visível da prévia: o corte é por linha inteira se o que vem depois dele é espaço/quebra (ou fim) */
      let corteInteiro = null, ultimo = '';
      if (previa && previa.firstChild && previa.firstChild.nodeType === 3) {
        const tn = previa.firstChild, lim = previa.getBoundingClientRect().top + previa.clientHeight + 0.5, rg = document.createRange(); let ult = -1;
        for (let i = 0; i < tn.length; i++) { rg.setStart(tn, i); rg.setEnd(tn, i + 1); const rr = rg.getBoundingClientRect(); if (rr.height && rr.bottom <= lim) ult = i; }
        ultimo = tn.data.slice(Math.max(0, ult - 20), ult + 1);
        corteInteiro = ult < 0 || ult >= tn.length - 1 || /\s/.test(tn.data[ult + 1]) || /\s/.test(tn.data[ult]);
      }
      const chave = cop && cop.dataset.txtcopiar, o = chave && textosLongos.get(chave);
      return {
        altura: Math.round(r.height), cabe: r.height < innerHeight,
        linhas: previa && lh ? Math.round(previa.clientHeight / lh) : 0, cortado: !!(previa && previa.classList.contains('cortado')),
        lerVisivel: !!(ler && vis(ler)), copiarVisivel: !!(cop && vis(cop)), copiarNaTela: !!(cop && cop.getBoundingClientRect().bottom <= innerHeight),
        copiaIntegral: !!(o && o.texto && (relCache.find(l => 'rel:' + l.id === chave) || {}).texto === o.texto && o.texto.length >= previa.textContent.length), origem: (c.querySelector('.txt-origem') || {}).textContent || '',
        tag: (c.querySelector('.tag') || {}).textContent || '', corteInteiro, ultimo,
        gradiente: !!(previa && (getComputedStyle(previa, '::after').backgroundImage || '').includes('gradient')),
      };
    };
    return { cartoes: cartoes.length, numerosVisivel: !!(h2 && h2.getBoundingClientRect().top < innerHeight), numerosTopo: h2 ? Math.round(h2.getBoundingClientRect().top) : null,
      longo: olhar(cartoes[0]), curto: olhar(cartoes[1]), rodape: /Confira e ajuste antes de mandar/.test(app.innerText), todas: /todas para conferir/.test(app.innerText) };
  },
  /* v68: folha de leitura em tela cheia (fora do #app) */
  folha: () => {
    const f = document.querySelector('#folha-texto'); if (!f) return null;
    const vis = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const rot = el => (el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '') + ' "' + (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24) + '"');
    const out = { raio: [], sombra: [], gradiente: [], toque: [] };
    const junta = (arr, el) => { const r = rot(el); if (!arr.includes(r)) arr.push(r); };
    [...f.querySelectorAll('*')].filter(vis).forEach(el => {
      const cs = getComputedStyle(el);
      if (cs.backgroundImage && cs.backgroundImage.includes('gradient')) junta(out.gradiente, el);
      if (cs.boxShadow && cs.boxShadow !== 'none') junta(out.sombra, el);
      if (el.matches('button, .cartao, .tag') && parseFloat(cs.borderTopLeftRadius) > 0 && el.offsetWidth > 20) junta(out.raio, el);
      if (el.matches('button')) { const b = el.getBoundingClientRect(); if (b.height > 0 && b.height < 44) junta(out.toque, el); }
    });
    const topo = f.querySelector('.topo'), acao = f.querySelector('.rodape .btn:not(.sec)'), r = acao && acao.getBoundingClientRect();
    return {
      topoFixo: !!topo && ['sticky', 'fixed'].includes(getComputedStyle(topo).position), temVoltar: !!(topo && [...topo.querySelectorAll('button')].some(b => /‹|Fechar/.test(b.textContent))),
      acaoVisivel: !!(r && r.top >= 0 && r.bottom <= innerHeight), acao: acao ? acao.textContent.trim() : '',
      texto: (f.querySelector('.txt-completo') || {}).textContent || '', origem: (f.querySelector('.txt-origem') || {}).textContent || '', tag: (f.querySelector('.tag') || {}).textContent || '',
      bodyTravado: document.body.classList.contains('folha-aberta'), rola: f.scrollHeight > f.clientHeight, visual: out,
    };
  },
  /* todo o texto que o gerente pode ver na tela (tudo aberto), com placeholders e opções */
  textoTudo: () => {
    const app = document.querySelector('#app');
    app.querySelectorAll('details').forEach(d => { d.open = true; });
    const partes = [app.innerText];
    app.querySelectorAll('[placeholder]').forEach(el => partes.push(el.placeholder));
    app.querySelectorAll('select option, select optgroup').forEach(o => partes.push(o.label || o.textContent));
    app.querySelectorAll('[title]').forEach(el => partes.push(el.title));
    return partes.join('\n');
  },
};

/* v73: régua de 7 dias — medidas na casa do gerente / do pós-colheita */
NA_PAGINA.regua = () => {
  const cels = [...document.querySelectorAll('#app .regua-dia')];
  if (!cels.length) return { existe: false };
  const r = document.querySelector('#app .regua').getBoundingClientRect();
  const hoje = hojeBRT();
  const dias = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  return { existe: true, n: cels.length, scrollW: document.documentElement.scrollWidth, larguraRegua: +r.width.toFixed(1),
    minW: Math.min(...cels.map(c => c.getBoundingClientRect().width)), minH: Math.min(...cels.map(c => c.getBoundingClientRect().height)),
    ordem: cels.map(c => c.dataset.regua), futuros: cels.filter(c => c.dataset.regua > hoje).length,
    decrescente: cels.every((c, i) => !i || c.dataset.regua < cels[i - 1].dataset.regua),
    diasPt: cels.every(c => dias.includes(c.querySelector('.ds').textContent.trim())),
    rotulos: cels.map(c => c.querySelector('.ds').textContent.trim()).join(' '),
    hojeSelecionado: (cels.find(c => c.classList.contains('on')) || {}).dataset && cels.find(c => c.classList.contains('on')).dataset.regua === hoje,
    hojeMarcado: cels.some(c => c.classList.contains('hoje') && c.dataset.regua === hoje),
    ariaPressed: cels.every(c => c.getAttribute('aria-pressed') === (c.classList.contains('on') ? 'true' : 'false')),
    conjunto: +r.bottom.toFixed(1), pct: +(r.bottom / innerHeight * 100).toFixed(1), inputsDate: document.querySelectorAll('#app input[type=date]').length };
};
NA_PAGINA.reguaDepois = () => {
  const cels = [...document.querySelectorAll('#app .regua-dia')];
  const on = cels.find(c => c.classList.contains('on')), hj = cels.find(c => c.classList.contains('hoje'));
  const cart = document.querySelector('#app .regua ~ .cartao');
  const texto = cart ? cart.textContent.trim().replace(/\s+/g, ' ') : '';
  return { on: on && on.dataset.regua, hojeAindaMarcado: !!hj && hj.dataset.regua === hojeBRT() && hj !== on,
    hojeBarra: hj ? getComputedStyle(hj).borderBottomWidth : '', texto, temInputDate: !!document.querySelector('#app input[type=date]'),
    foco: document.activeElement ? document.activeElement.tagName : '', tela: telaAtual, nativos: window.__nativos,
    proibido: /n[aã]o fez|n[aã]o realizou|pendente|atrasad|faltou|esqueceu|nada aqui|nenhum dado/i.test(texto),
    nomeiaDia: /\d{2}\/\d{2}\/\d{4}/.test(texto) };
};
async function medirRegua(page) {
  const antes = await page.evaluate(NA_PAGINA.regua);
  if (!antes.existe) return antes;
  await page.click('#app .regua-dia >> nth=1'); await page.waitForTimeout(300);
  antes.depois = await page.evaluate(NA_PAGINA.reguaDepois);
  await page.click('#app .regua-dia >> nth=0'); await page.waitForTimeout(300);
  antes.voltou = await page.evaluate(() => { const on = document.querySelector('#app .regua-dia.on'); return on && on.dataset.regua === hojeBRT(); });
  return antes;
}

/* ---------- cenários ---------- */
async function novaPagina(browser, base, acesso, sessao) {
  const ctx = await browser.newContext({ viewport: VP, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });
  await ctx.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', e => erros.push(String(e).split('\n')[0]));
  /* pedidos de rede abortados (Supabase) são o esperado offline — não contam como erro */
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) erros.push('console: ' + m.text().slice(0, 120)); });
  /* v72: nenhum diálogo nativo pode disparar — conta as chamadas em vez de deixá-las travar a página */
  await ctx.addInitScript(() => { window.__nativos = 0; ['alert', 'confirm', 'prompt'].forEach(k => { window[k] = () => { window.__nativos++; return k === 'confirm' ? true : null; }; }); });
  await page.goto(base + '/index.html');
  await page.evaluate(([a, s]) => { localStorage.clear(); localStorage.setItem('bdf:acesso', JSON.stringify(a)); if (s) localStorage.setItem('bdf:sessao', JSON.stringify(s)); }, [acesso, sessao]);
  await page.reload(); await page.waitForTimeout(900);
  return { page, ctx, erros };
}
const gerente = (fz, atv) => ({ userId: 'u1', papel: 'gerente', nome: 'Gerente', atividade: atv, fazendaId: fz });
/* v77: do dia 10 em diante (ata) e na sexta (semana) a porta da Diretoria/Escritório é a tela curta
   do ritual. É o comportamento esperado; aqui a pessoa pula com um toque e segue para o painel. */
async function pularRitual(page) {
  const bt = await page.$('#bt-plan-ritual-pular');
  if (bt) { await bt.click(); await page.waitForTimeout(300); }
  await page.evaluate(() => { ritualPuladoSessao = true; });
}

/* v74: chips removíveis da multi-seleção — `attr` é o data-* dos chips de opção; `opcoes` são os seletores a tocar.
   Cada toque é um passo separado com espera: a repintura roda um tique depois do toque e, em Cadastros, a tela inteira
   redesenha a cada toque — por isso tudo é consultado de novo no DOM a cada passo. */
const SEL_ESTADO = attr => {
  const box = document.querySelector('.sel-box[data-sel-de="' + attr + '"]'); if (!box) return { existe: false };
  const chips = [...box.querySelectorAll('.chip.sel')], xs = [...box.querySelectorAll('.sel-x')], mais = box.querySelector('.sel-mais'), lista = box.querySelector('.sel-chips');
  return { existe: true, vazio: !box.innerHTML, altura: +box.getBoundingClientRect().height.toFixed(1), display: getComputedStyle(box).display, cont: ((box.querySelector('.sel-cont') || {}).textContent || '').trim(),
    chips: chips.map(c => c.querySelector('.sel-rot').textContent.trim()), n: chips.length, mais: mais ? mais.textContent.trim() : null,
    xMin: xs.length ? +Math.min(...xs.map(x => Math.min(x.getBoundingClientRect().width, x.getBoundingClientRect().height))).toFixed(1) : null,
    aria: xs.map(x => x.getAttribute('aria-label') || ''), scrollW: document.documentElement.scrollWidth, wrap: lista ? getComputedStyle(lista).flexWrap : '',
    rolaLado: lista ? lista.scrollWidth > lista.clientWidth + 1 : false, linhas: new Set(chips.map(c => Math.round(c.getBoundingClientRect().top))).size,
    vermelho: xs.some(x => /181, 67, 46/.test(getComputedStyle(x).color)), sombra: getComputedStyle(box).boxShadow !== 'none' || chips.some(c => getComputedStyle(c).boxShadow !== 'none'),
    gradiente: chips.some(c => /gradient/.test(getComputedStyle(c).backgroundImage)), primeiroX: xs.length ? xs[0].dataset.selRm : null, tela: telaAtual, nativos: window.__nativos };
};
async function medirSelecao(page, attr, opcoes) {
  const est = () => page.evaluate(SEL_ESTADO, attr);
  const toca = async sel => { const ok = await page.evaluate(s => { const el = document.querySelector(s); if (el) el.click(); return !!el; }, sel); await page.waitForTimeout(120); return ok; };
  const r = { antes: await est() };
  if (!r.antes.existe) return { existe: false };
  r.existe = true; r.tela = r.antes.tela; r.nat0 = r.antes.nativos; r.k = 0;
  for (const sel of opcoes) if (await toca(sel)) r.k++;
  r.depois = await est();
  await toca('.sel-box[data-sel-de="' + attr + '"] .sel-rot');           /* corpo do chip: nada acontece */
  r.corpo = await est(); r.corpoTela = r.corpo.tela;
  if (r.depois.mais) { await toca('.sel-box[data-sel-de="' + attr + '"] .sel-mais'); r.expandido = await est(); }
  const val = (r.expandido || r.corpo).primeiroX; const alvoVal = val ? val.slice(attr.length + 1) : null;
  await toca('.sel-box[data-sel-de="' + attr + '"] .sel-x');              /* × do primeiro */
  r.removeu = { est: await est(), opcaoOn: await page.evaluate(([a, v]) => { const o = v === null ? null : document.querySelector('.chip[data-' + a + '="' + CSS.escape(v) + '"]'); return o ? o.classList.contains('on') : null; }, [attr, alvoVal]) };
  r.removeu.tela = r.removeu.est.tela; r.removeu.nativos = r.removeu.est.nativos - r.nat0;
  let guarda = 40; while (guarda-- && await page.evaluate(a => !!document.querySelector('.sel-box[data-sel-de="' + a + '"] .sel-x'), attr)) await toca('.sel-box[data-sel-de="' + attr + '"] .sel-x');
  r.fim = await est(); r.fimTela = r.fim.tela; r.nativos = r.fim.nativos - r.nat0;
  return r;
}

/* v72: validação silenciosa do botão de avanço + diálogo único do "Descartar" (quando houver) */
async function medirDecisao(page, btSel, gatilhoSel, descartarSel) {
  const r = await page.evaluate(sel => {
    const b = document.querySelector(sel); if (!b) return { existe: false };
    const telaAntes = telaAtual, htmlAntes = document.querySelector('#app').innerHTML.length, nat = window.__nativos;
    b.click();
    const conteudo = getComputedStyle(b, '::after').content || '';
    const nota = /^"/.test(conteudo) ? conteudo.slice(1, -1) : '';
    const cs = getComputedStyle(b);
    const r0 = { existe: true, inativo: b.classList.contains('acao-off') && b.getAttribute('aria-disabled') === 'true' && !!b.getAttribute('data-falta'),
      estilo: cs.borderTopStyle, vermelho: /181, 67, 46/.test([cs.color, cs.backgroundColor, cs.borderTopColor].join(' ')), icone: /[\u{1F512}\u{1F6AB}\u{26D4}]/u.test(b.textContent),
      nota, mostrou: b.classList.contains('mostra') && nota.length > 0, proibido: /obrigat|erro de valida|esqueceu|você|faltou|pendente/i.test(nota),
      nativos: window.__nativos - nat };
    b.click(); b.setAttribute('data-marca-teste', '1');   /* 2º toque some a nota; só então compara a tela */
    r0.mesmaTela = telaAtual === telaAntes && document.querySelector('#app').innerHTML.length === htmlAntes + ' data-marca-teste="1"'.length;
    return r0;
  }, btSel);
  if (!r.existe) return r;
  /* satisfaz a pré-condição pela tela (chip de clima / lata do terreiro) e olha o botão sem redesenhar */
  /* pelo DOM (a seção pode estar fechada): chip → click(); campo → valor + evento input, como a digitação */
  await page.evaluate(sel => { const g = document.querySelector(sel); if (!g) return;
    if (g.tagName === 'INPUT') { g.value = '300'; g.dispatchEvent(new Event('input', { bubbles: true })); } else g.click(); }, gatilhoSel);
  await page.waitForTimeout(250);
  r.depois = await page.evaluate(sel => { const b = document.querySelector(sel); return b ? { ativo: !b.classList.contains('acao-off') && !b.getAttribute('aria-disabled') && !b.getAttribute('data-falta'), noLugar: b.getAttribute('data-marca-teste') === '1' } : null; }, btSel);
  if (descartarSel) {
    await page.evaluate(sel => { const b = document.querySelector(sel); if (b) b.click(); }, descartarSel); await page.waitForTimeout(200);
    r.dialogo = await page.evaluate(() => {
      const d = document.querySelector('#dialogo'); if (!d) return null;
      const bts = [...d.querySelectorAll('button')], sim = d.querySelector('#bt-dialogo-sim'), nao = d.querySelector('#bt-dialogo-nao');
      const pergunta = (d.querySelector('.pergunta') || {}).textContent || '';
      const verde = el => /47, 82, 51/.test(getComputedStyle(el).backgroundColor);
      return { botoes: bts.length, campos: d.querySelectorAll('input, select, textarea').length, pergunta, terminaInterrogacao: /\?\s*$/.test(pergunta),
        temCerteza: /tem certeza|!|[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(pergunta), produto: /produto|dose|custo/i.test(pergunta),
        sim: sim ? sim.textContent.trim() : '', nao: nao ? nao.textContent.trim() : '', simGenerico: /^(sim|ok|confirmar|continuar)$/i.test(sim ? sim.textContent.trim() : ''),
        simPalavras: sim ? sim.textContent.trim().split(/\s+/).length : 0, simDestaque: sim ? verde(sim) : false, naoDestaque: nao ? verde(nao) : false, papel: d.getAttribute('role'), modal: d.getAttribute('aria-modal') };
    });
    await page.click('#bt-dialogo-nao').catch(() => {}); await page.waitForTimeout(150);
    r.fechou = await page.evaluate(() => ({ aberto: !!document.querySelector('#dialogo'), tela: telaAtual }));
  }
  return r;
}
/* ---------- 13. Planejamento do dia seguinte × executado (v75) ----------
   Um cenário por atividade: sem plano nada aparece; com plano de hoje semeado (feito "ontem"), a
   faixa do topo do boletim, o status automático, a folha "Amanhã" com os 3 passos e a pergunta do
   motivo, o fechamento dentro do boletim e a regra do dia impedido pelo clima declarado. */
const PLANO_PROIBIDO = /n[ãa]o fez|n[ãa]o realizou|pendente|atrasad|faltou(?! gente| insumo)|esqueceu/i;
NA_PAGINA.planoSemeia = fz => {
  const hoje = hojeBRT();
  D.boletins = D.boletins.filter(b => !(b.fazendaId === fz && b.data === hoje));
  const ondes = planoCat(fz).onde(fz).slice(0, 3).map(o => o.id), ops = planoCat(fz).ops(fz);
  const oq = [ops[0], ops[Math.min(5, ops.length - 1)], ops[Math.min(9, ops.length - 1)]];
  D.planoDia = [{ id: 'chk', fazendaId: fz, data: hoje, criadoEm: diaISO(hoje, -1), por: 'Gerente',
    itens: oq.map((op, i) => ({ op, ondes: [ondes[i] || 'geral'], pessoas: String(8 - i * 2) })), obs: '' }];
  salvarDados(); ir('casa');
  return { ondes, ops: oq };
};
/* a faixa como ela abre: itens, linhas visuais, status e vocabulário */
NA_PAGINA.planoFaixa = () => {
  const f = document.getElementById('plano-faixa');
  if (!f) return { existe: false, scrollW: document.documentElement.scrollWidth };
  const it = [...f.querySelectorAll('.plano-item')];
  return { existe: true, itens: it.length,
    linhas: new Set(it.map(x => Math.round(x.getBoundingClientRect().top))).size,
    altura: +f.getBoundingClientRect().height.toFixed(1), pct: +(f.getBoundingClientRect().height * 100 / innerHeight).toFixed(1),
    conta: ((f.querySelector('.plano-conta') || {}).textContent || '').trim(),
    status: it.map(x => (x.querySelector('.plano-ler') || {}).textContent || ''),
    badges: f.querySelectorAll('.op-cat').length,
    ajustar: !!document.getElementById('bt-plano-ajustar'),
    scrollW: document.documentElement.scrollWidth,
    inputs: f.querySelectorAll('input,select,textarea').length,
    texto: f.textContent.replace(/\s+/g, ' ').trim() };
};
/* estado da folha "Amanhã": botões, motivo, 3 passos e ausências obrigatórias */
NA_PAGINA.planoFolha = () => {
  const f = document.getElementById('folha-plano');
  if (!f) return { existe: false };
  const nv = document.getElementById('plano-novo');
  return { existe: true, titulo: (f.querySelector('.topo h1') || {}).textContent || '',
    rodape: [...f.querySelectorAll('.rodape button')].map(b => b.textContent.trim()),
    pular: !!document.getElementById('bt-plano-pular'),
    motivos: [...f.querySelectorAll('[data-plano-motivo]')].map(b => b.textContent.trim()),
    motivoTxt: !!document.getElementById('plano-motivo-txt'),
    itens: [...f.querySelectorAll('[data-plano-item]')].map(x => x.textContent.replace(/\s+/g, ' ').trim()),
    add: !!document.getElementById('bt-plano-add'),
    novo: nv ? { rotulos: [...nv.querySelectorAll('label')].map(l => l.textContent.trim()),
      chips: nv.querySelectorAll('.chip').length, campos: nv.querySelectorAll('input,textarea').length,
      seletores: nv.querySelectorAll('select').length, ok: !!document.getElementById('bt-plano-ok') } : null,
    /* nada de régua, chip removível, ação por perfil, botão de avanço nem badge no apontamento */
    regua: f.querySelectorAll('.regua').length, selBox: f.querySelectorAll('.sel-box').length,
    acaoOff: f.querySelectorAll('.acao-off').length, falta: f.querySelectorAll('[data-falta]').length,
    badge: f.querySelectorAll('.op-cat').length, dataDate: f.querySelectorAll('input[type=date]').length,
    corpoTravado: document.body.classList.contains('folha-aberta'),
    nativos: window.__nativos, tela: telaAtual,
    texto: f.textContent.replace(/\s+/g, ' ').trim() };
};
async function medirPlano(browser, base, R, rot, fz, atv, chuva, termos) {
  const { page, ctx, erros } = await novaPagina(browser, base, { codigo: CODIGOS[fz], chave: fz }, gerente(fz, atv));
  const P = { nome: rot + (chuva ? ' — plano (dia de chuva)' : ' — plano do dia'), atividade: atv, chuva: !!chuva };
  /* a) sem plano: nem linha na casa, nem faixa no boletim */
  P.semPlano = await page.evaluate(() => { D.planoDia = []; salvarDados(); ir('casa');
    return { linha: !!document.querySelector('.plano-linha-casa') }; });
  await page.click('#bt-preencher'); await page.waitForTimeout(400);
  P.semPlano.faixa = await page.evaluate(() => !!document.getElementById('plano-faixa'));
  /* b) plano de hoje semeado (feito "ontem") */
  const semente = await page.evaluate(NA_PAGINA.planoSemeia, fz);
  await page.waitForTimeout(300);
  P.casa = await page.evaluate(() => { const p = document.querySelector('.plano-linha-casa');
    return { existe: !!p, texto: p ? p.textContent.replace(/\s+/g, ' ').trim() : '' }; });
  await page.click('#bt-preencher'); await page.waitForTimeout(400);
  P.faixa = await page.evaluate(NA_PAGINA.planoFaixa);
  /* a mesma faixa a 360 px: cada item tem de caber em UMA linha visual */
  await page.setViewportSize({ width: 360, height: VP.height }); await page.waitForTimeout(250);
  P.faixa360 = await page.evaluate(NA_PAGINA.planoFaixa);
  await page.setViewportSize(VP); await page.waitForTimeout(250);
  /* c) um lançamento que casa com a 1ª linha do plano → o app troca ⚪ por ✅ sozinho, no lugar */
  P.depoisLancamento = await page.evaluate(([onde, op, ch]) => {
    const r = rascunho;
    r.responsavel = 'Gerente'; r.mo.proprios = '10';
    r.clima.cond = ch ? 'Chuva forte' : 'Ensolarado'; if (ch) r.clima.chuvaMm = '40';
    if (atividadeDe(r.fazendaId) === 'PECUARIA') { r.pecuaria = r.pecuaria || pecVazia();
      r.pecuaria.eventos = [{ tipo: op, talhaoId: onde, qtd: '10' }]; }
    else r.atividades = [{ id: uid(), talhaoId: onde, tipo: op, pessoas: '8', status: 'concluida', obs: '', maquinas: [] }];
    salvarRascunho(); ir('form', null, true);
    const f = document.getElementById('plano-faixa');
    return { conta: ((f.querySelector('.plano-conta') || {}).textContent || '').trim(),
      status: [...f.querySelectorAll('.plano-item .plano-ler')].map(x => x.textContent) };
  }, [semente.ondes[0] || 'geral', semente.ops[0], !!chuva]);
  await page.waitForTimeout(250);
  /* d) responde as seções eventuais (v70) e envia: cinto de segurança e depois a folha "Amanhã" */
  await page.evaluate(() => { const r = rascunho; r.secoes = r.secoes || {};
    secoesEventuaisDa(atividadeDe(r.fazendaId)).forEach(s => { if (!secaoRegistros(r, s)) r.secoes[s.id] = { resposta: 'sem_ocorrencia', por: 'Gerente', em: '12:00' }; });
    salvarRascunho(); ir('form', null, true); });
  await page.waitForTimeout(250);
  await page.evaluate(() => { const b = document.getElementById('bt-enviar'); if (b) b.click(); });
  await page.waitForTimeout(400);
  const cx = await page.$('#bt-dialogo-sim'); if (cx) { await cx.click(); await page.waitForTimeout(400); }
  P.folha = await page.evaluate(NA_PAGINA.planoFolha);
  /* e) 3 passos: ONDE em chips (só ele) → O QUÊ → DETALHES → linha compacta */
  if (await page.$('#bt-plano-add')) {
    await page.click('#bt-plano-add'); await page.waitForTimeout(220);
    P.passo1 = (await page.evaluate(NA_PAGINA.planoFolha)).novo;
    await page.evaluate(() => { const c = document.querySelector('[data-plano-onde]'); if (c) c.click(); }); await page.waitForTimeout(220);
    P.passo2 = (await page.evaluate(NA_PAGINA.planoFolha)).novo;
    await page.evaluate(() => { const c = document.querySelector('[data-plano-op]'); if (c) c.click(); }); await page.waitForTimeout(220);
    P.passo3 = (await page.evaluate(NA_PAGINA.planoFolha)).novo;
    await page.fill('#plano-pessoas', '6'); await page.click('#bt-plano-ok'); await page.waitForTimeout(250);
    P.compacto = await page.evaluate(NA_PAGINA.planoFolha);
  }
  /* f) salvar: grava o plano de amanhã, fecha o de hoje dentro do boletim e envia */
  await page.click('#bt-plano-salvar'); await page.waitForTimeout(700);
  P.fim = await page.evaluate(() => { const b = boletimDoDia(hojeBRT(), sessao.fazendaId);
    const zap = b ? resumoWhats(b) : '';
    return { tela: telaAtual, enviado: !!b, folha: !!document.getElementById('folha-plano'),
      corpoTravado: document.body.classList.contains('folha-aberta'),
      plano: b ? b.plano : null, amanha: (D.planoDia || []).map(p => ({ data: p.data, n: p.itens.length, replan: p.replanejado })),
      zapPlano: zap.split('\n').filter(l => /^📋 Plano/.test(l)), nativos: window.__nativos,
      casa: (document.querySelector('.plano-linha-casa') || {}).textContent || '' }; });
  P.erros = erros.slice();
  /* regra c: nenhum termo de outra atividade na faixa nem na folha do plano */
  {
    const txt = [P.faixa.texto || '', P.folha.texto || ''].join(' ');
    const outras = { CAFE: ['GRAOS', 'PECUARIA', 'CONFINAMENTO'], GRAOS: ['CAFE', 'PECUARIA', 'CONFINAMENTO'], PECUARIA: ['CAFE', 'GRAOS', 'CONFINAMENTO'] }[atv];
    P.termosAlheios = {}; outras.forEach(o => { P.termosAlheios[o] = acharTermos(txt, termos[o]); });
    P.termosProprios = acharTermos(txt, termos[atv]).length;
  }
  R.planos.push(P);
  await ctx.close();
}

/* cartão "📋 Planejado × Executado" da Diretoria: vazio, conteúdo, ordem e privacidade */
async function cenarioPlanoPainel(browser, base, R) {
  const { page, ctx } = await novaPagina(browser, base, { codigo: CODIGOS.DIRETORIA, chave: 'DIRETORIA' },
    { userId: 'u2', papel: 'proprietario', nome: 'Diretoria' });
  await pularRitual(page);
  await page.evaluate(() => ir('painel')); await page.waitForTimeout(300);
  /* v88: o cartão nasce fechado e só lista unidades; a descrição mora na tela da unidade */
  const cartao = () => page.evaluate(() => {
    const det = [...document.querySelectorAll('#app details.secao')]
      .find(d => /Planejado × Executado/.test((d.querySelector('summary') || {}).textContent || ''));
    if (!det) return { existe: false, unidades: [], vazio: '', texto: '' };
    const fechado = !det.open;
    det.open = true;
    const uns = [...det.querySelectorAll('[data-painelun]')];
    const vazio = uns.length ? '' : ((det.querySelector('.corpo p.mut:not([style])') || {}).textContent || '');
    return { existe: true, fechado,
      unidades: uns.map(b => (b.querySelector('b') || {}).textContent.trim()),
      vazio, texto: det.textContent.replace(/\s+/g, ' ').trim() };
  });
  R.planoPainel = await cartao();                                  /* sem plano nenhum: só o vazio */
  const semeado = await page.evaluate(() => {
    const hoje = hojeBRT();
    const it = (a, b, c) => [{ op: 'Colheita', ondes: ['t101'], pessoas: '5', status: a },
      { op: 'Capina manual', ondes: ['t102'], pessoas: '5', status: b }, { op: 'Desbrota', ondes: ['t103'], pessoas: '5', status: c }];
    const mk = (fz, d, itens, motivo, clima) => ({ id: 'chk' + fz + d, fazendaId: fz, data: d, responsavel: 'Gerente',
      clima: clima || { cond: 'Ensolarado', chuvaMm: '' }, mo: { proprios: '10', diaristas: '', funcoes: [] },
      atividades: [], colheita: [], fito: [], ocorrencias: [], obsGeral: '', pendencias: '', secoes: {},
      plano: { data: d, criadoEm: diaISO(d, -1), por: 'Gerente', obs: '', replanejado: false, itens,
        clima: { cond: (clima || {}).cond || 'Ensolarado', chuvaMm: (clima || {}).chuvaMm || '', impedido: !!(clima && clima.cond === 'Chuva forte') },
        motivo, pessoasPrev: 15, pessoasReal: 10 } });
    D.boletins = D.boletins.filter(b => !['f23', 'f33'].includes(b.fazendaId));
    D.boletins.push(mk('f23', diaISO(hoje, -1), it('feito', 'feito', 'nao_feito'), { id: 'maquina' }));
    D.boletins.push(mk('f23', diaISO(hoje, -2), it('feito', 'parcial', 'nao_feito'), { id: 'clima', auto: true, texto: 'Chuva forte' }, { cond: 'Chuva forte', chuvaMm: '40' }));
    D.boletins.push(mk('f33', diaISO(hoje, -1), it('nao_feito', 'nao_feito', 'nao_feito'), { id: 'insumo' }));
    salvarDados(); ir('painel');
    return { r23: planoResumo('f23', 7), r33: planoResumo('f33', 7) };
  });
  await page.waitForTimeout(400);
  const cheio = await cartao();
  /* v88: a descrição inteira (7 e 30 dias, motivos, esforço) está na TELA da unidade, a um toque */
  const detalhe = await page.evaluate(() => {
    const b = document.querySelector('[data-painelun^="plano|"]'); if (!b) return null;
    b.click(); return null;
  });
  await page.waitForTimeout(300);
  const tela = await page.evaluate(() => ({ tela: telaAtual,
    ctx: (document.querySelector('.topo.ctx h1') || {}).textContent || '',
    texto: (document.getElementById('app') || {}).textContent.replace(/\s+/g, ' ').trim(),
    voltar: [...document.querySelectorAll('[data-voltar]')].map(x => x.textContent.trim()).join(' | ') }));
  await page.evaluate(() => { const v = [...document.querySelectorAll('[data-voltar]')].pop(); if (v) v.click(); });
  await page.waitForTimeout(300);
  const devolveu = await page.evaluate(() => telaAtual);
  R.planoPainel = Object.assign(cheio, { vazio: R.planoPainel.vazio,
    ordemOk: cheio.unidades[0] === 'Floramill',                    /* 1 evitável × 1 evitável: empate desfeito pela aderência (17 % × 67 %) */
    evitaveis: semeado.r23.evitaveis, clima: semeado.r23.clima,
    nomes: /Gerente|João|Jo[aã]o Batista/.test(cheio.texto + ' ' + tela.texto),
    un: tela, devolveu });
  void detalhe;
  await ctx.close();
}

/* v99: Relatórios da Diretoria em três níveis — 24 textos por unidade (uma devolutiva semanal por unidade do
   cadastro) + 1 texto de grupo (painel executivo), como na tela que o Nilo relatou em 16/09/2026; mais um
   farol para a linha "Números" ter o que dizer. Roda dentro da página. */
const RELATORIOS_SEMENTE = () => {
  const d = n => { const x = new Date(); x.setDate(x.getDate() - n); return x.toISOString().slice(0, 10); };
  const em = new Date(d(0) + 'T05:35:00-03:00').toISOString(), base = { gerado_em: em, texto_em: em, texto_modelo: 'claude-sonnet-4-6', dados: { composto: true, fontes: [] } };
  const ls = D.fazendas.map((f, i) => ({ id: 'tx-' + f.id, relatorio: 'devolutiva_semanal', periodo_ini: d(12), periodo_fim: d(6), unidade_id: f.id,
    texto: f.nome + ' — devolutiva da semana.\n\n' + 'Boletins: a unidade registrou boletim em 5 dos 6 dias úteis da semana; o dia sem registro foi a quarta-feira. '.repeat(4 + i % 3), ...base }));
  ls.push({ id: 'tx-grupo', relatorio: 'painel_executivo', periodo_ini: d(40).slice(0, 8) + '01', periodo_fim: d(10), unidade_id: null, texto: 'Painel executivo do grupo.\n\nTexto do mês para os sócios.', ...base });
  ls.push({ id: 'n1', relatorio: 'farol_7', periodo_ini: d(7), periodo_fim: d(1), unidade_id: 'f33', dados: { em_dia: false, enviados: 5, uteis: 6, marcas: '●●○●●●' }, gerado_em: em, texto: null });
  ls.push({ id: 'n2', relatorio: 'farol_7', periodo_ini: d(7), periodo_fim: d(1), unidade_id: 'f26', dados: { em_dia: true, enviados: 6, uteis: 6, marcas: '●●●●●●' }, gerado_em: em, texto: null });
  relCache = ls; relEstado.erro = false; relTextosVista.aba = '';
};
const RELATORIOS_PROIBIDO = /n[ãa]o gerou|n[ãa]o fez|n[ãa]o realizou|pendente|atrasad|faltou|esqueceu|\berro\b/i;
/* a frase da v55 "Diferença entre dito e medido é 'para conferir', nunca erro" ENUNCIA a regra — não a fere */
const SEM_A_REGRA = t => String(t || '').replace(/nunca erro/g, '');
async function cenarioRelatorios(browser, base, R) {
  const { page, ctx, erros } = await novaPagina(browser, base, { codigo: CODIGOS.DIRETORIA, chave: 'DIRETORIA' },
    { userId: 'u2', papel: 'proprietario', nome: 'Diretoria' });
  await pularRitual(page);
  await page.evaluate(RELATORIOS_SEMENTE);
  await page.evaluate(() => ir('relatorios')); await page.waitForTimeout(300);
  const V = {};
  /* nível 1: o menu */
  const menu = await medirTela(page, 'Diretoria — Relatórios (menu, 24 textos + 1 de grupo)', 'diretoria');
  menu.menu = await page.evaluate(() => {
    const app = document.querySelector('#app'), it = [...app.querySelectorAll('.cad-item')];
    return { linhas: it.map(b => ({ titulo: (b.querySelector('b') || {}).textContent || '', estado: (b.querySelector('.mut') || {}).textContent || '', botao: b.tagName === 'BUTTON', seta: !!b.querySelector('.seta'), off: b.classList.contains('acao-off'), alt: b.getBoundingClientRect().height })),
      previas: app.querySelectorAll('.txt-previa, .txt-cartao').length, cartoes: app.querySelectorAll('.cartao').length, paragrafos: [...app.querySelectorAll('p')].filter(p => !p.closest('.topo') && !/Atualizar|Sincroniz/.test(p.textContent)).length,
      ambar: !!app.querySelector('.cad-item .rel-conf'), texto: app.innerText.replace(/\s+/g, ' ').trim() };
  });
  R.telas.push(menu); V.menu = menu.menu; V.menuTelas = menu.telas;
  /* nível 2: Textos para revisar */
  await page.click('#bt-rel-textos'); await page.waitForTimeout(300);
  const tx = await medirTela(page, 'Diretoria › Relatórios › Textos para revisar', 'cadastros', { tipo: 'lista', niveis: 2 });
  tx.abas = await page.evaluate(() => {
    const fila = document.querySelector('#app .rel-abas'); if (!fila) return null;
    const chips = [...fila.querySelectorAll('[data-relaba]')];
    return { rotulos: chips.map(b => b.textContent.trim()), on: chips.filter(b => b.classList.contains('on')).map(b => b.dataset.relaba), largura: fila.scrollWidth, cliente: fila.clientWidth, wrap: getComputedStyle(fila).flexWrap,
      minH: Math.min(...chips.map(b => b.getBoundingClientRect().height)), raio: Math.max(...chips.map(b => parseFloat(getComputedStyle(b).borderTopLeftRadius) || 0)), scrollW: document.documentElement.scrollWidth,
      verNumeros: document.querySelectorAll('#app [data-relab]').length, sub: [...document.querySelectorAll('#app p.mut')].map(p => p.textContent.replace(/\s+/g, ' ').trim()).filter(t => /ver com os números/.test(t)), tela: telaAtual };
  });
  R.telas.push(tx); V.tx = tx.abas; V.txTelas = tx.telas;
  /* aba ☕ Café: 10 unidades, uma linha cada */
  await page.click('[data-relaba="CAFE"]'); await page.waitForTimeout(300);
  const cafe = await medirTela(page, 'Diretoria › Relatórios › Textos para revisar (☕ Café)', 'cadastros', { tipo: 'lista', niveis: 2 });
  const LISTA = () => {
    const app = document.querySelector('#app'), it = [...app.querySelectorAll('.cad-item')];
    return { aba: relTextosVista.aba, on: [...app.querySelectorAll('[data-relaba].on')].map(b => b.dataset.relaba),
      linhas: it.map(b => ({ nome: (b.querySelector('b') || {}).textContent || '', estado: (b.querySelector('.mut') || {}).textContent || '', botao: b.tagName === 'BUTTON', seta: !!b.querySelector('.seta'), un: b.dataset.relUn || '', alt: b.getBoundingClientRect().height, atv: b.dataset.relUn && D.fazendas.some(f => f.id === b.dataset.relUn) ? atividadeDe(b.dataset.relUn) : 'GRUPO' })),
      ordem: unidadesPermitidas().filter(f => atividadeDe(f.id) === relTextosVista.aba).map(f => f.nome), previas: app.querySelectorAll('.txt-previa, .txt-cartao').length, cartoes: app.querySelectorAll('.cartao').length,
      campos: app.querySelectorAll('input, select, textarea').length, texto: app.innerText.replace(/\s+/g, ' ').trim(), scrollW: document.documentElement.scrollWidth };
  };
  cafe.lista = await page.evaluate(LISTA);
  /* toque na 3ª unidade abre a folha com o texto integral DAQUELA unidade; fechar devolve aba e rolagem */
  cafe.antesY = await page.evaluate(() => { window.scrollTo(0, 150); return window.scrollY; });
  cafe.alvo = await page.evaluate(() => { const b = document.querySelectorAll('#app [data-txtler]')[2]; if (!b) return null; const l = relCache.find(x => 'rel:' + x.id === b.dataset.txtler); b.click(); return l ? { un: l.unidade_id, nome: relUni(l.unidade_id), texto: l.texto } : null; });
  await page.waitForTimeout(300);
  cafe.folha = await page.evaluate(NA_PAGINA.folha);
  await page.click('#bt-folha-fechar').catch(() => {}); await page.waitForTimeout(250);
  cafe.depois = await page.evaluate(() => ({ y: window.scrollY, aba: relTextosVista.aba, tela: telaAtual, folha: !!document.querySelector('#folha-texto'), travado: document.body.classList.contains('folha-aberta'), on: [...document.querySelectorAll('#app [data-relaba].on')].map(b => b.dataset.relaba) }));
  R.telas.push(cafe); V.cafe = cafe;
  /* unidade sem texto: tira o texto da 2ª unidade de café e redesenha a aba */
  V.semTexto = await page.evaluate(() => {
    const un = unidadesPermitidas().filter(f => atividadeDe(f.id) === 'CAFE')[1]; if (!un) return null;
    relCache = relCache.filter(l => l.unidade_id !== un.id); ir('reltextos', null, true);
    const b = document.querySelector('#app .cad-item[data-rel-un="' + un.id + '"]');
    return { nome: un.nome, existe: !!b, botao: !!b && b.tagName === 'BUTTON', estado: b ? (b.querySelector('.mut') || {}).textContent : '', seta: !!(b && b.querySelector('.seta')), cor: b ? getComputedStyle(b.querySelector('b')).color : '', linhas: document.querySelectorAll('#app .cad-item').length, contador: (document.querySelector('[data-relaba="CAFE"]') || {}).textContent || '' };
  });
  /* as outras abas: contadores e isolamento (nenhuma unidade de outra atividade na aba) */
  V.abas = {};
  for (const k of ['PECUARIA', 'GRAOS', 'GRUPO']) {
    await page.click(`[data-relaba="${k}"]`).catch(() => {}); await page.waitForTimeout(200);
    const l = await page.evaluate(LISTA); V.abas[k] = { n: l.linhas.length, atvs: [...new Set(l.linhas.map(x => x.atv))], nomes: l.linhas.map(x => x.nome), telas: +((await page.evaluate(() => document.documentElement.scrollHeight)) / VP.height).toFixed(2), scrollW: l.scrollW };
  }
  await page.evaluate(() => { const v = [...document.querySelectorAll('#app [data-voltar]')].pop(); if (v) v.click(); }); await page.waitForTimeout(250);
  V.voltouTextos = await page.evaluate(() => telaAtual);
  /* nível 2: Números — o conteúdo de antes em tela própria */
  await page.click('#bt-rel-numeros').catch(() => {}); await page.waitForTimeout(300);
  const num = await medirTela(page, 'Diretoria › Relatórios › Números', 'cadastros', { tipo: 'lista', niveis: 2 });
  num.numeros = await page.evaluate(() => ({ tela: telaAtual, filtros: [...document.querySelectorAll('#app [data-relper]')].map(b => b.textContent.trim()), itens: document.querySelectorAll('#app [data-relab]').length,
    conferir: /para conferir/.test(document.querySelector('#app').innerText), texto: document.querySelector('#app').innerText.replace(/\s+/g, ' ').trim() }));
  await page.click('#app [data-relab] >> nth=0').catch(() => {}); await page.waitForTimeout(300);
  num.relat = await page.evaluate(() => ({ tela: telaAtual, nav: document.querySelectorAll('#app [data-relnav]').length, zap: !!document.querySelector('#bt-rel-zap'), pdf: !!document.querySelector('#bt-rel-pdf') }));
  await page.evaluate(() => { const v = document.querySelector('#app .topo [data-voltar]'); if (v) v.click(); }); await page.waitForTimeout(250);
  num.voltou = await page.evaluate(() => telaAtual);
  await page.evaluate(() => { const v = [...document.querySelectorAll('#app [data-voltar]')].pop(); if (v) v.click(); }); await page.waitForTimeout(250);
  num.voltou2 = await page.evaluate(() => telaAtual);
  R.telas.push(num); V.num = num;
  V.nativos = await page.evaluate(() => window.__nativos);
  V.erros = erros.slice();
  R.relatorios = V;
  await ctx.close();
}

/* v88: cartão do painel em DUAS ETAPAS — nasce fechado, abre em lista de unidades e a descrição
   inteira mora na tela da unidade. Cinco cartões pelo MESMO componente (cartaoUnidades). */
const PAINEL_CARTOES_CHK = [
  ['planejamento', 'Planejamento do mês'],
  ['plano', 'Planejado × Executado'],
  ['solinftec', 'Solinftec — medição de ontem'],
  ['remessas', 'Café em trânsito'],
  ['erp', 'Conferência Agro1 × Boletim'],   /* v96 */
  ['boletins', 'Boletins do período'],
];
async function cenarioPainelCartoes(browser, base, R) {
  const { page, ctx, erros } = await novaPagina(browser, base, { codigo: CODIGOS.DIRETORIA, chave: 'DIRETORIA' },
    { userId: 'u2', papel: 'proprietario', nome: 'Diretoria' });
  await pularRitual(page);
  /* dados para os cinco cartões terem o que mostrar, offline */
  await page.evaluate(() => {
    const ontem = ontemISO(), hoje = hojeBRT();
    D.solinftecDados = [
      { fazenda_id: 'f33', data: ontem, equipamento: 'Trator 01', operacao: 'Plantio', talhao: 'T1', horas: 3.2, area_ha: 12, consumo_l: 40 },
      { fazenda_id: 'f33', data: ontem, equipamento: 'Pulverizador 02', operacao: 'Pulverização', talhao: 'T2', horas: 2.5, area_ha: 9, consumo_l: 22 },
      { fazenda_id: 'f23', data: ontem, equipamento: 'Trator 07', operacao: 'Roçada', talhao: '', horas: 5, area_ha: 4, consumo_l: 30 }];
    const cafes = D.fazendas.filter(f => atividadeDe(f.id) === 'CAFE').map(f => f.id);
    const tal = fz => (talhoesDa(fz).find(t => t.fazendaId === fz) || {}).id || '';
    D.remessas = [
      { id: 'rchk1', status: 'enviada', data: hoje, origem: cafes[0], destino: cafes[1], talhaoId: tal(cafes[0]), carretas: '2' },
      { id: 'rchk2', status: 'enviada', data: hoje, origem: cafes[2] || cafes[0], destino: cafes[1], talhaoId: tal(cafes[2] || cafes[0]), carretas: '1' }];
    /* v96: duas linhas de baixa do Agro1 e a importação delas, para "Conferência Agro1 × Boletim" ter o que listar */
    const agora = new Date().toISOString();
    const b1 = { id: 'erpchk1', impId: 'erpimp1', unidade: 'f23', talhaoId: 't103', glebaErp: 'SETOR 3 ROMARIA', areaGlebaErp: 22.15, produto: 'Ácido Bórico', chave: 'acidoborico', insumoErp: 'ACIDO BORICO', insumoId: '', un: 'KG', areaHa: 22.15, doseHa: 11.2867, qtde: 250,
      competencia: hoje.slice(0, 7), operacaoErp: 'FERTIRRIGACAO', lancadoErpIni: hoje + ' 16:27:54', lancadoErpFim: hoje + ' 17:00:00', emitidoErpEm: hoje + ' 16:39:47', origemHash: 'chk', mensagemId: 'erpmsg1', status: 'vigente', superadaPor: '', criadoPor: 'Escritório', criadoEm: agora,
      casamento: { resultado: 'qtd_dif', soma: 200, vinculos: [{ id: 'x:1', boletimId: 'x', data: diaISO(hoje, -3), talhaoId: 't103', kg: 200, por: 'Gerente', op: 'Adubação via fertirrigação', nome: 'Setor 3' }], texto: 'Setor 3 · ácido bórico · app 200 kg (' + fmtDataCurta(diaISO(hoje, -3)) + ') × Agro1 250 kg' }, conf: { estado: 'aberta', historico: [] } };
    const b2 = { ...b1, id: 'erpchk2', talhaoId: 't108', glebaErp: 'SETOR 8 ROMARIA', areaGlebaErp: 11, areaHa: 11, doseHa: 27.2727, qtde: 300, casamento: { resultado: 'so_erp', soma: 0, vinculos: [], texto: 'Setor 8 · ácido bórico · 300 kg — sem registro no boletim' }, conf: { estado: '', historico: [] } };
    D.baixasErp = [b1, b2];
    D.mensagensImportadas = (D.mensagensImportadas || []).concat([{ id: 'erpmsg1', chave: 'erpchk', tipo: 'erp', texto: '📎 relatorio-erp.pdf', por: 'Escritório', em: agora, data: hoje,
      criados: [{ tipo: 'erp', id: 'erpimp1', unidade: 'f23', competencia: hoje.slice(0, 7), operacaoErp: 'FERTIRRIGACAO', arquivo: 'relatorio-erp.pdf', hash: 'chk', emitidoEm: hoje + ' 16:39:47', linhas: ['erpchk1', 'erpchk2'],
        resumo: { total: 2, bate: 0, sem_qtd: 0, qtd_dif: 1, talhao_dif: 0, fora_janela: 0, so_erp: 1, so_app: 0, ok: 0, conf: 1 }, soApp: [], avisos: [], dose: [], plano: [], glebas: [], textoExtraido: '', comMensagem: false, superadas: 0 }] }]);
    /* uma tarefa da reunião e um plano do dia, para "Planejamento do mês" e "Planejado × Executado" */
    salvarDados();
  });
  /* tarefas da reunião (Planejamento do mês) e plano do dia fechado (Planejado × Executado) */
  await page.evaluate(SEMEAR_PLAN, ATA_TESTE); await page.waitForTimeout(200);
  await page.evaluate(() => {
    const hoje = hojeBRT();
    const itens = [{ op: 'Colheita', ondes: ['t101'], pessoas: '5', status: 'feito' },
      { op: 'Capina manual', ondes: ['t102'], pessoas: '5', status: 'nao_feito' }];
    D.boletins.push({ id: 'chkpc1', fazendaId: 'f23', data: diaISO(hoje, -1), responsavel: 'Gerente',
      clima: { cond: 'Ensolarado', chuvaMm: '' }, mo: { proprios: '10', diaristas: '', funcoes: [] },
      atividades: [], colheita: [], fito: [], ocorrencias: [], obsGeral: '', pendencias: '', secoes: {},
      plano: { data: diaISO(hoje, -1), criadoEm: diaISO(hoje, -2), por: 'Gerente', obs: '', replanejado: false,
        itens, clima: { cond: 'Ensolarado', chuvaMm: '', impedido: false }, motivo: { id: 'maquina' },
        pessoasPrev: 10, pessoasReal: 10 } });
    salvarDados(); ir('painel');
  }); await page.waitForTimeout(400);
  const P = { cartoes: {}, erros: [] };
  P.altura = await page.evaluate(() => document.documentElement.scrollHeight);
  P.abertas = await page.evaluate(() => [...document.querySelectorAll('#app details.secao[open]')]
    .map(d => d.querySelector('summary').textContent.replace(/\s+/g, ' ').trim().slice(0, 40)));
  for (const [chave, titulo] of PAINEL_CARTOES_CHK) {
    const c = await page.evaluate(t => {
      const det = [...document.querySelectorAll('#app details.secao')]
        .find(d => ((d.querySelector('summary') || {}).textContent || '').includes(t));
      if (!det) return null;
      const r = { fechado: !det.open, resumo: ((det.querySelector('summary .resumo') || {}).textContent || '').trim() };
      det.open = true;
      const corpo = det.querySelector('.corpo');
      const uns = [...corpo.querySelectorAll('[data-painelun]')];
      r.unidades = uns.map(b => ((b.querySelector('b') || {}).textContent || '').trim());
      r.alvo = uns.length ? Math.min(...uns.map(b => b.getBoundingClientRect().height)) : 0;
      r.campos = corpo.querySelectorAll('input,select,textarea').length;
      r.cartoes = corpo.querySelectorAll('.cartao').length;
      /* fora das linhas de unidade só pode existir a nota e o rodapé (ambos com style próprio) */
      r.extras = [...corpo.children].filter(el => !el.hasAttribute('data-painelun')
        && !(el.tagName === 'P' && el.classList.contains('mut'))          /* nota e rodapé do cartão */
        && !(el.tagName === 'DIV' && el.className === 'mt')               /* embrulho do vazio da função única */
      ).map(el => el.tagName + '.' + el.className);
      r.texto = corpo.textContent.replace(/\s+/g, ' ').trim();
      return r;
    }, titulo);
    if (!c) { P.cartoes[chave] = null; continue; }
    /* toque na primeira unidade: tem de abrir a TELA da unidade, com cabeçalho contextual */
    await page.evaluate(ch => { const b = document.querySelector(`[data-painelun^="${ch}|"]`); if (b) b.click(); }, chave);
    await page.waitForTimeout(300);
    c.un = await page.evaluate(() => ({
      tela: telaAtual,
      ctx: ((document.querySelector('.topo.ctx h1') || {}).textContent || '').replace(/\s+/g, ' ').trim(),
      cartoes: document.querySelectorAll('#app .cartao').length,
      voltar: [...document.querySelectorAll('#app [data-voltar]')].map(x => x.textContent.trim()).filter(Boolean),
      nativos: window.__nativos,
      texto: (document.getElementById('app') || {}).textContent.replace(/\s+/g, ' ').trim(),
    }));
    await page.evaluate(() => { const v = [...document.querySelectorAll('#app [data-voltar]')].pop(); if (v) v.click(); });
    await page.waitForTimeout(300);
    c.devolveu = await page.evaluate(() => telaAtual);
    P.cartoes[chave] = c;
  }
  P.erros = erros.slice();
  R.painelCartoes = P;
  await ctx.close();
}

/* v89: o "‹ Voltar" do primeiro nível de um módulo devolve para a tela de ONDE ele foi aberto,
   nunca para uma tela fixa. O caminho relatado pelo Nilo (painel → Planejamento → Voltar) é o
   terceiro caso; os outros provam que a mesma regra vale para as outras portas e módulos. */
const ONDE_ESTOU = () => {
  const t = (document.getElementById('app') || {}).textContent || '';
  if (/Qual é a sua atividade\?/.test(t)) return 'entrada';
  if (/unidades enviaram hoje/.test(t)) return 'painel';
  if (/^\s*Planejamento/m.test((document.querySelector('#app .topo h1') || {}).textContent || '')) return 'planejamento';
  if (/Colar do WhatsApp/.test((document.querySelector('#app .topo h1') || {}).textContent || '')) return 'colar';
  if (/Cadastros/.test((document.querySelector('#app .topo h1') || {}).textContent || '')) return 'cadastros';
  if (/Relatórios/.test((document.querySelector('#app .topo h1') || {}).textContent || '')) return 'relatorios';
  return telaAtual;
};
async function cenarioVoltar(browser, base, R) {
  const { page, ctx, erros } = await novaPagina(browser, base, { codigo: CODIGOS.ADMIN, chave: 'ADMIN' }, null);
  await pularRitual(page);
  const onde = () => page.evaluate(ONDE_ESTOU);
  const toca = async sel => { await page.click(sel, { timeout: 4000 }).catch(() => {}); await page.waitForTimeout(350); };
  const V = {};
  /* (1) tela inicial → Planejamento → Voltar devolve à tela inicial */
  await toca('[data-perfil="planejamento"]');
  V.dePlanejamentoEntrada = { abriu: await onde() };
  await toca('[data-planvoltar]');
  V.dePlanejamentoEntrada.voltou = await onde();
  /* (2) dentro do módulo o Voltar sobe UM degrau, sem sair dele */
  await toca('[data-perfil="planejamento"]');
  await toca('[data-planv="semana"]');
  V.dentroDoModulo = { abriu: await page.evaluate(() => (planNav[planNav.length - 1] || {}).v) };
  await toca('[data-planvoltar]');
  V.dentroDoModulo.voltou = await page.evaluate(() => ({ tela: telaAtual, v: (planNav[planNav.length - 1] || {}).v }));
  await toca('[data-planvoltar]');
  /* (3) painel → Planejamento → Voltar devolve ao PAINEL (o caminho relatado em 12/09/2026:
     código de Administrador, painel aberto, Planejamento aberto pelo botão do painel) */
  await toca('[data-perfil="admin"]');
  await pularRitual(page);
  V.painel = await onde();
  await toca('#bt-planejamento');
  V.dePlanejamentoPainel = { abriu: await onde() };
  await toca('[data-planvoltar]');
  V.dePlanejamentoPainel.voltou = await onde();
  /* (4) painel → Cadastros → Voltar devolve ao painel */
  await toca('#bt-cad');
  V.deCadastros = { abriu: await onde() };
  await toca('[data-cadvoltar]');
  V.deCadastros.voltou = await onde();
  /* (5) tela inicial → Relatórios → Voltar devolve à tela inicial (tela sem pilha própria) */
  await toca('#bt-sair');
  await toca('[data-perfil="relatorios"]');
  V.deRelatorios = { abriu: await onde() };
  await toca('[data-voltar]');
  V.deRelatorios.voltou = await onde();
  await toca('[data-perfil="admin"]');
  await pularRitual(page);
  /* (6) Planejamento → Colar do WhatsApp → Voltar devolve ao Planejamento */
  await toca('#bt-planejamento');
  await toca('#bt-ins-colar');
  V.deColar = { abriu: await onde() };
  await toca('[data-insvoltar]');
  V.deColar.voltou = await onde();
  V.erros = erros.slice();
  R.voltar = V;
  await ctx.close();
}

async function medirTela(page, nome, grupo, extra) {
  const m = await page.evaluate(NA_PAGINA.medir);
  const v = await page.evaluate(NA_PAGINA.visual);
  return Object.assign({ nome, grupo, telas: +(m.altura / VP.height).toFixed(2) }, m, { visual: v }, extra || {});
}

/* v63: linhas de exemplo no formato de vw_status_integracoes (uma fonte em dia, outra sem sucesso há 30 h,
   para a variante "velho" aparecer). Horários em UTC, como a visão manda. */
const statusIntegracoesExemplo = () => {
  const agora = Date.now(), t = ms => new Date(agora - ms).toISOString(), dia = ms => new Date(agora - ms).toISOString().slice(0, 10);
  return [
    { fonte: 'icrop', ultima_execucao_em: t(2 * 36e5), ultima_execucao_ok_em: t(2 * 36e5), ultimo_dado_em: t(2 * 36e5), ultimo_dado_origem: dia(0), horas_desde_ultimo_sucesso: 2 },
    { fonte: 'solinftec', ultima_execucao_em: t(1 * 36e5), ultima_execucao_ok_em: t(30 * 36e5), ultimo_dado_em: t(30 * 36e5), ultimo_dado_origem: dia(864e5), horas_desde_ultimo_sucesso: 30 },
  ];
};

/* v68: linhas de exemplo de relatorios_gerados — um texto LONGO (devolutiva, f33) e um CURTO (alerta, f26) do
   robô-redator, mais números (farol_7 nas duas unidades "para conferir" → "todas para conferir"; farol_30 em dia).
   Datas relativas a hoje para caírem no recorte da tela. */
const relatoriosExemplo = () => {
  const d = n => { const x = new Date(); x.setDate(x.getDate() - n); return x.toISOString().slice(0, 10); };
  const em = new Date(d(0) + 'T05:35:00-03:00');   /* 05:35 de Brasília, como o robô grava */
  const longo = ['Floramill — devolutiva da semana de ' + d(7).slice(8) + '/' + d(7).slice(5, 7) + ' a ' + d(1).slice(8) + '/' + d(1).slice(5, 7),
    '',
    'Boletins: a unidade registrou boletim em 5 dos 6 dias úteis da semana. O dia sem registro foi a quarta-feira; o boletim de quinta trouxe as operações dos dois dias, o que mantém o histórico completo para a Diretoria.',
    '',
    'Irrigação: os pivôs 01, 02 e 03 informaram lâmina nos quatro dias em que o iCrop mediu irrigação. No pivô 04 o boletim marcou "Rodou" na terça-feira e o iCrop não registrou lâmina naquele dia — ponto para conferir com o gerente, sem conclusão sobre o que aconteceu no campo.',
    '',
    'Máquinas: a Solinftec mediu 41 horas de motor na semana e o boletim apontou 38 horas nas operações de plantio e pulverização. A diferença de 3 horas está dentro do esperado para deslocamento e abastecimento.',
    '',
    'Clima: 12 mm de chuva acumulados, coerentes com o pluviômetro do iCrop (11 mm).',
    '',
    'Pontos para a conversa da semana: confirmar a irrigação do pivô 04 na terça-feira e lembrar que o boletim de quarta pode ser enviado no dia seguinte, sem prejuízo.'].join('\n');
  const curto = 'Água Santa — ' + d(1).slice(8) + '/' + d(1).slice(5, 7) + ': boletim e medição batem; sem ponto para conferir hoje.';
  const base = { gerado_em: em.toISOString(), texto_em: em.toISOString(), texto_modelo: 'claude-sonnet-4-6' };
  return [
    /* v99: a devolutiva leva uma fonte anexada, para o bloco "📊 Números — Floramill" existir na tela do relatório narrativo */
    { id: 'ex-txt-1', relatorio: 'devolutiva_semanal', periodo_ini: d(7), periodo_fim: d(1), unidade_id: 'f33', dados: { composto: true, fontes: [{ relatorio: 'farol_7', periodo_ini: d(7), periodo_fim: d(1), dados: { em_dia: false, enviados: 5, uteis: 6, marcas: '●●○●●●' } }] }, texto: longo, ...base },
    { id: 'ex-txt-2', relatorio: 'alerta_divergencia', periodo_ini: d(1), periodo_fim: d(1), unidade_id: 'f26', dados: { composto: true, fontes: [] }, texto: curto, ...base },
    { id: 'ex-num-1', relatorio: 'farol_7', periodo_ini: d(7), periodo_fim: d(1), unidade_id: 'f33', dados: { em_dia: false, enviados: 5, uteis: 6, marcas: '●●○●●●' }, gerado_em: em.toISOString(), texto: null },
    { id: 'ex-num-2', relatorio: 'farol_7', periodo_ini: d(7), periodo_fim: d(1), unidade_id: 'f26', dados: { em_dia: false, enviados: 4, uteis: 6, marcas: '●○○●●●' }, gerado_em: em.toISOString(), texto: null },
    { id: 'ex-num-3', relatorio: 'farol_30', periodo_ini: d(30), periodo_fim: d(1), unidade_id: 'f33', dados: { em_dia: true, enviados: 24, uteis: 26, marcas: '' }, gerado_em: em.toISOString(), texto: null },
  ];
};

async function cenarioBoletim(browser, base, R, rot, fz, atv, termos) {
  const { page, ctx, erros } = await novaPagina(browser, base, { codigo: CODIGOS[fz], chave: fz }, gerente(fz, atv));
  /* v63: dado de integração do dia + estado dos robôs, para os cartões iCrop/Solinftec e a linha
     "Dados do iCrop de hoje, 04:05" entrarem na medição. v64: café também (decisão do Nilo, 08/09/2026). */
  {
    await page.evaluate(([f, st]) => {
      const hoje = hojeISO();
      statusIntegracoes = st;
      D.solinftecDados = [{ fazenda_id: f, data: hoje, equipamento: 'Trator 01', operacao: 'Operação 205', talhao: '', horas: 3.2, area_ha: 12, consumo_l: 40 }];
      if (temCultura(f, 'GRAOS')) D.icropDados = [{ fazenda: 'NC Naves - Floramill', equipamento: 'Pivô 01', parcela: 'Gleba A', data: hoje, atualizado_em: new Date().toISOString(), irrigacao_mm: 4.2, precipitacao_mm: 0, etc: 3, eto: 4 }];
      ir('casa');
    }, [fz, statusIntegracoesExemplo()]);
    await page.waitForTimeout(300);
  }
  const casa = await medirTela(page, rot + ' — casa do gerente', 'gerente');
  casa.regua = await medirRegua(page);   /* v73 */
  await page.click('#bt-preencher'); await page.waitForTimeout(400);
  const form = await medirTela(page, rot + ' — boletim (ao abrir)', 'boletim', { atividade: atv });
  form.secoes = await page.evaluate(NA_PAGINA.secoes);
  /* v72: ainda com o formulário vazio — Enviar inativo, toque explica, clima ativa no lugar; Descartar abre o diálogo único */
  form.decisao = await medirDecisao(page, '#bt-enviar', '[data-clima]', '#bt-descartar');
  /* toca em cada "＋" (um por seção/subseção) e olha o cartão novo */
  /* "＋ adicionar todos os pivôs" é ação em massa, não abre cartão — fica de fora */
  const ids = await page.evaluate(() => [...document.querySelectorAll('#app details.secao button')].filter(b => b.textContent.trim().startsWith('＋') && b.id && !/todos/i.test(b.textContent)).map(b => '#' + b.id));
  form.cartoes = [];
  for (const id of ids) {
    const c = await page.evaluate(NA_PAGINA.cartaoNovo, id).catch(e => ({ botao: id, erro: String(e).split('\n')[0] }));
    await page.waitForTimeout(150);
    if (c) form.cartoes.push(Object.assign({ id }, c));
  }
  /* pecuária: as pastagens têm select "Outro…"; grãos: escolher um talhão para ver o 2º passo */
  form.texto = await page.evaluate(NA_PAGINA.textoTudo);
  const outras = { CAFE: ['GRAOS', 'PECUARIA', 'CONFINAMENTO'], GRAOS: ['CAFE', 'PECUARIA', 'CONFINAMENTO'], PECUARIA: ['CAFE', 'GRAOS', 'CONFINAMENTO'] }[atv];   /* v102 */
  form.termosAlheios = {};
  outras.forEach(o => { form.termosAlheios[o] = acharTermos(form.texto, termos[o]); });
  form.termosProprios = acharTermos(form.texto, termos[atv]).length;
  form.erros = erros.slice();
  form.acoesOffForm = await page.evaluate(() => document.querySelectorAll('#app .acao-off[data-papel]').length);
  /* v74: chips removíveis das multi-seleções do boletim (café: problemas da irrigação e setores fertirrigados; grãos:
     problemas do pivô — precisa de um pivô lançado com "Não rodou"; pecuária: não tem multi-seleção — nada a medir) */
  form.selecoes = [];
  await page.evaluate(() => document.querySelectorAll('#app details').forEach(d => { d.open = true; }));
  if (atv === 'CAFE') {
    await page.evaluate(() => { const b = document.querySelector('[data-irrst="Rodou com problema"]'); if (b) b.click(); }); await page.waitForTimeout(100);
    form.selecoes.push(Object.assign({ nome: 'Irrigação › Qual foi o problema? (2 de 8)' }, await medirSelecao(page, 'irrpb', ['[data-irrpb="Bomba"]', '[data-irrpb="Filtro"]'])));
    await page.evaluate(() => { const b = document.querySelector('[data-irrft="Sim"]'); if (b) b.click(); }); await page.waitForTimeout(100);
    const setores = await page.evaluate(() => [...document.querySelectorAll('[data-irrfsec]')].map(c => '[data-irrfsec="' + c.dataset.irrfsec + '"]'));
    form.selecoes.push(Object.assign({ nome: `Irrigação › Fertirrigação › Em quais setores? (${setores.length} de ${setores.length})` }, await medirSelecao(page, 'irrfsec', setores)));
  }
  if (atv === 'GRAOS') {
    /* a única multi-seleção dos grãos (problemas do pivô) mora DENTRO do cartão de apontamento em 3 passos:
       por desenho (regra 7) ela não recebe o componente — o script prova a ausência, com a seleção feita */
    await page.evaluate(() => { const b = [...document.querySelectorAll('#app details.secao button')].find(x => /todos os piv/i.test(x.textContent)); if (b) b.click(); }); await page.waitForTimeout(300);
    await page.evaluate(() => { const s = document.querySelector('[data-igst$="|Não rodou"]'); if (s) s.click(); }); await page.waitForTimeout(200);
    form.selApontamento = await page.evaluate(() => {
      [...document.querySelectorAll('[data-igpb]')].slice(0, 2).forEach(c => c.click());
      return { escolhidos: document.querySelectorAll('#app .chip.on[data-igpb]').length, caixas: document.querySelectorAll('#app .sel-box').length };
    }); await page.waitForTimeout(200);
  }
  R.telas.push(casa, form);
  /* v71: boletim enviado visto pelo gerente — "Marcar como visto" (ação da Diretoria) aparece desabilitado */
  await page.evaluate(f => {
    const hoje = hojeISO();
    D.boletins.push({ id: 'ex-det-' + f, exemplo: true, data: hoje, fazendaId: f, responsavel: 'Exemplo', enviadoEm: hoje + ' 18:00',
      clima: { cond: 'Sol', chuvaMm: 0 }, mo: { proprios: 2, diaristas: 0, faltas: 0, horasExtras: 0, funcoes: [] }, atividades: [], colheita: [], fito: [], ocorrencias: [] });
    ir('detalhe', 'ex-det-' + f);
  }, fz); await page.waitForTimeout(300);
  const det = await medirTela(page, rot + ' — boletim enviado (gerente)', 'gerente');
  det.acoesOff = await page.evaluate(NA_PAGINA.acoesOff);
  det.nativos = await page.evaluate(() => window.__nativos);
  R.telas.push(det);
  await ctx.close();
}

async function cenarioPos(browser, base, R, termos) {
  const { page, ctx, erros } = await novaPagina(browser, base, { codigo: CODIGOS.f23, chave: 'f23' }, { userId: 'u4', papel: 'pos', nome: 'Pós-colheita', fazendaId: 'f23' });
  const casaPos = await medirTela(page, 'Pós-colheita (f23) — casa', 'gerente');   /* v73: régua na casa do pós */
  casaPos.regua = await medirRegua(page);
  casaPos.erros = erros.slice();
  R.telas.push(casaPos);
  await page.click('#bt-preencher-pos').catch(() => {}); await page.waitForTimeout(400);
  const form = await medirTela(page, 'Pós-colheita (f23) — registro (ao abrir)', 'boletim', { atividade: 'CAFE' });
  form.secoes = await page.evaluate(NA_PAGINA.secoes);
  form.cartoes = [];
  form.texto = await page.evaluate(NA_PAGINA.textoTudo);
  form.termosAlheios = { GRAOS: acharTermos(form.texto, termos.GRAOS), PECUARIA: acharTermos(form.texto, termos.PECUARIA), CONFINAMENTO: acharTermos(form.texto, termos.CONFINAMENTO) };
  form.erros = erros.slice();
  form.decisao = await medirDecisao(page, '#bt-enviar-pos', 'input[data-pt="entradaLatas"]', null);
  R.telas.push(form);
  await ctx.close();
}

/* ---------- 22. Ordem de serviço de máquina (v104) ----------
   Porta na tela de atividades (Administrador) e na casa do gerente (código de uma unidade), tela da OS (lista),
   pedido (medido como Cadastros: cabeçalho fixo com voltar e ação principal fixa no rodapé) e OS aberta sem número.
   Sem rede: nenhuma chamada à função do banco acontece (cada uma consumiria um número real de OS). */
async function cenarioOS(browser, base, R) {
  const O = {};
  const adm = await novaPagina(browser, base, { codigo: CODIGOS.ADMIN, chave: 'ADMIN' }, null);
  await adm.page.evaluate(() => { sessao = null; ir('entrada'); }); await adm.page.waitForTimeout(200);
  O.entrada = await adm.page.evaluate(() => { const bs = [...document.querySelectorAll('#app .perfil-btn')];
    return { os: bs.findIndex(b => b.dataset.osAbrir !== undefined), cafe: bs.findIndex(b => b.dataset.atividade === 'CAFE'), alvo: bs[0] ? bs[0].getBoundingClientRect().height : 0 }; });
  await adm.ctx.close();
  const { page, ctx, erros } = await novaPagina(browser, base, { codigo: CODIGOS.f23, chave: 'f23' }, gerente('f23', 'CAFE'));
  O.porta = await page.evaluate(() => { const b = [...document.querySelectorAll('#app [data-os-abrir]')]; return { n: b.length, alvo: b[0] ? b[0].getBoundingClientRect().height : 0, texto: b[0] ? b[0].textContent.trim() : '' }; });
  await page.click('#app [data-os-abrir]'); await page.waitForTimeout(250);
  const casa = await medirTela(page, 'Ordem de serviço (f23) — lista vazia', 'gerente'); casa.erros = erros.slice(); R.telas.push(casa);
  O.vazio = await page.evaluate(() => document.querySelector('#app').innerText.replace(/\s+/g, ' '));
  await page.click('#bt-os-nova'); await page.waitForTimeout(250);
  const form = await medirTela(page, 'Ordem de serviço › Pedido (ao abrir)', 'cadastros', { tipo: 'detalhe', niveis: 2 }); form.erros = erros.slice(); R.telas.push(form);
  O.form = await page.evaluate(() => { const b = document.querySelector('#bt-os-enviar'); b.__mesmo = true; b.click();
    return { campos: [...document.querySelectorAll('#app input, #app textarea, #app select')].map(e => e.id), datas: document.querySelectorAll('#app input[type=date]').length,
      inativo: b.classList.contains('acao-off') && b.getAttribute('aria-disabled') === 'true', falta: b.getAttribute('data-falta') || '', estilo: getComputedStyle(b).borderTopStyle, dialogo: !!document.querySelector('#dialogo'), texto: document.querySelector('#app').innerText.replace(/\s+/g, ' ') }; });
  await page.fill('#os-maq', '45'); await page.click('#app [data-os-parada="SIM"]'); await page.fill('#os-defeito', 'pino do engate'); await page.fill('#os-destino', 'Torneadora São José'); await page.fill('#os-nome', 'João'); await page.waitForTimeout(150);
  O.ativo = await page.evaluate(() => { const b = document.querySelector('#bt-os-enviar'); return { ativo: !b.classList.contains('acao-off'), noLugar: b.__mesmo === true }; });
  await page.click('#bt-os-enviar'); await page.waitForTimeout(200);
  O.dialogo = await page.evaluate(() => { const d = document.querySelector('#dialogo'); if (!d) return null;
    return { pergunta: d.querySelector('.pergunta').textContent, botoes: [...d.querySelectorAll('button')].map(b => ({ t: b.textContent.trim(), sec: b.classList.contains('sec') })), campos: d.querySelectorAll('input,textarea,select').length }; });
  await page.click('#bt-dialogo-sim'); await page.waitForTimeout(600);
  const ver = await medirTela(page, 'Ordem de serviço › OS aberta (sem número)', 'gerente'); ver.erros = erros.slice(); R.telas.push(ver);
  O.ver = await page.evaluate(() => { const b = document.querySelector('#bt-os-zap');
    return { inativo: !!b && b.classList.contains('acao-off'), falta: b ? b.getAttribute('data-falta') || '' : '', fila: syncFila.filter(x => x.t === 'os').length, texto: document.querySelector('#app').innerText.replace(/\s+/g, ' ') }; });
  await page.click('#app .topo [data-voltar]'); await page.waitForTimeout(200);
  const lista = await medirTela(page, 'Ordem de serviço (f23) — lista com uma OS', 'gerente'); lista.erros = erros.slice(); R.telas.push(lista);
  await page.click('#app .topo [data-voltar]'); await page.waitForTimeout(200);
  O.voltou = await page.evaluate(() => telaAtual);
  O.nativos = await page.evaluate(() => window.__nativos || 0);
  O.erros = erros.slice();
  R.os = O;
  await ctx.close();
}

/* ---------- 21. Confinamento (v102) ----------
   Casa, entrada de lote em 3 passos, tela do lote e diário do gerente de confinamento (código VF-6318, unidade
   f22f). Casa e lote são medidos como casa de gerente; a entrada de lote como Cadastros (cabeçalho fixo, ação
   principal no rodapé); o diário como boletim (altura, termos de outra atividade, ação principal visível). */
async function cenarioConf(browser, base, R, termos) {
  const sess = { userId: 'u5', papel: 'conf', nome: 'Gerente de Confinamento', atividade: 'CONFINAMENTO', fazendaId: 'f22f' };
  const { page, ctx, erros } = await novaPagina(browser, base, { codigo: 'VF-6318', chave: 'f22f' }, sess);
  const C = {};
  const vis = sel => page.evaluate(s => [...document.querySelectorAll('#app ' + s)].filter(el => el.getClientRects().length).length, sel);
  const casa0 = await medirTela(page, 'Confinamento (f22f Vereda) — casa sem lote', 'gerente');
  casa0.regua = await medirRegua(page);
  casa0.erros = erros.slice();
  R.telas.push(casa0);
  C.semLote = await page.evaluate(() => { const b = document.querySelector('#bt-preencher-cf');
    return { inativo: !!b && b.classList.contains('acao-off'), falta: b ? b.getAttribute('data-falta') || '' : '', texto: document.querySelector('#app').innerText.replace(/\s+/g, ' ') }; });
  /* entrada de lote: 3 passos */
  await page.click('#bt-cf-novo'); await page.waitForTimeout(300);
  R.telas.push(await medirTela(page, 'Confinamento › Entrada de lote (ao abrir)', 'cadastros', { tipo: 'detalhe', niveis: 2 }));
  C.passo1 = { inputs: await vis('input, select, textarea'), chips: await vis('[data-cfncur]'), gen: await vis('[data-cfngen]') };
  await page.click('[data-cfncur="tcf01"]'); await page.waitForTimeout(200);
  C.passo2 = { inputs: await vis('input, select, textarea'), gen: await vis('[data-cfngen]') };
  await page.click('[data-cfngen="NELORE"]'); await page.waitForTimeout(200);
  R.telas.push(await medirTela(page, 'Confinamento › Entrada de lote (detalhes)', 'cadastros', { tipo: 'detalhe', niveis: 2 }));
  C.passo3 = await page.evaluate(() => { const b = document.querySelector('#bt-cf-criar');
    return { inputs: document.querySelectorAll('#app input').length, inativo: !!b && b.classList.contains('acao-off'), falta: b ? b.getAttribute('data-falta') || '' : '', dataDate: document.querySelectorAll('#app input[type=date]').length }; });
  await page.evaluate(() => { cfNovo.cabecas = '120'; cfNovo.peso = '380'; cfNovo.jejum = 'NAO'; cfNovo.origem = 'RECRIA'; cfCriarLote(); }); await page.waitForTimeout(300);   /* v103: jejum obrigatório */
  const lote = await medirTela(page, 'Confinamento › Lote (CF-VER-<ano>-01)', 'gerente');
  lote.erros = erros.slice();
  R.telas.push(lote);
  C.lote = await page.evaluate(() => ({ tela: telaAtual, texto: document.querySelector('#app').innerText.replace(/\s+/g, ' '), vermelho: document.querySelectorAll('#app .farol.critico').length }));
  await page.evaluate(() => ir('casa')); await page.waitForTimeout(200);
  R.telas.push(await medirTela(page, 'Confinamento (f22f Vereda) — casa com lote', 'gerente'));
  await page.click('#bt-preencher-cf'); await page.waitForTimeout(300);
  const form = await medirTela(page, 'Confinamento (f22f Vereda) — diário (ao abrir)', 'boletim', { atividade: 'CONFINAMENTO' });
  form.secoes = []; form.cartoes = [];
  form.texto = await page.evaluate(NA_PAGINA.textoTudo);
  form.termosAlheios = {}; ['CAFE', 'GRAOS', 'PECUARIA'].forEach(o => { form.termosAlheios[o] = acharTermos(form.texto, termos[o]); });
  form.termosProprios = acharTermos(form.texto, termos.CONFINAMENTO || []).length;
  form.erros = erros.slice();
  form.acoesOffForm = await page.evaluate(() => document.querySelectorAll('#app .acao-off[data-papel]').length);
  R.telas.push(form);
  /* decisão (c10): o botão inativo explica ao toque; sobra + curral ativam no lugar, sem redesenhar */
  C.decisao = await page.evaluate(() => {
    const b = document.querySelector('#bt-enviar-cf'); if (!b) return { existe: false };
    const telaAntes = telaAtual, nat = window.__nativos;
    b.click();
    const conteudo = getComputedStyle(b, '::after').content || ''; const nota = /^"/.test(conteudo) ? conteudo.slice(1, -1) : '';
    const cs = getComputedStyle(b);
    const r = { existe: true, inativo: b.classList.contains('acao-off') && b.getAttribute('aria-disabled') === 'true', estilo: cs.borderTopStyle,
      vermelho: /181, 67, 46/.test([cs.color, cs.backgroundColor, cs.borderTopColor].join(' ')), nota, mostrou: b.classList.contains('mostra') && nota.length > 0,
      proibido: /obrigat|erro de valida|esqueceu|você|faltou|pendente/i.test(nota), nativos: window.__nativos - nat, mesmaTela: telaAtual === telaAntes };
    b.click(); b.setAttribute('data-marca-teste', '1');
    document.querySelector('[data-cfsobra="0:2"]').click(); document.querySelector('[data-cfcur="0:SECO"]').click();
    const beb = document.querySelector('[data-cfbeb="0:OK"]'); if (beb) beb.click();   /* v103: bebedouro do curral */
    const b2 = document.querySelector('#bt-enviar-cf');
    r.depois = { ativo: !b2.classList.contains('acao-off') && !b2.getAttribute('data-falta'), noLugar: b2.getAttribute('data-marca-teste') === '1' };
    const x = b2.getBoundingClientRect(); r.rodape = x.top >= 0 && x.bottom <= innerHeight;
    return r; });
  /* v103: segundo lote no MESMO curral → um cartão de curral com duas sublinhas; "Algo fora do normal?" é multi-seleção
     fora do apontamento → chips removíveis (c12); tela do lote com projeção, pesagem, morte e diários (tudo aceso) */
  C.v103 = await page.evaluate(() => {
    const l0 = D.cfLotes[0], hoje = hojeBRT();
    D.cfLotes.push(Object.assign({}, l0, { id: l0.id.replace(/-01$/, '-02'), seq: 2, genetica: 'CRUZADO_ANGUS' }));
    rascunhoConf = null; ir('casa'); document.querySelector('#bt-preencher-cf').click();
    const r = { cartoes: document.querySelectorAll('#app [data-cfc]').length, sublinhas: document.querySelectorAll('#app [data-cfc] .cf-sublote').length, sobras: document.querySelectorAll('#app [data-cfgrupo="sobra"]').length };
    document.querySelector('[data-cffora="0:MONTA"]').click(); document.querySelector('[data-cffora="0:BRIGA"]').click(); pintarSelecoes();
    const box = document.querySelector('#app [data-cfl="0"] .sel-box[data-sel-de="cffora"]');
    r.selecao = box ? box.innerText.replace(/\s+/g, ' ') : ''; r.removiveis = box ? box.querySelectorAll('[data-sel-rm]').length : 0;
    r.textoLivre = document.querySelectorAll('#app [data-cfd="obs"]').length;
    /* lote sem dado nenhum: nada vermelho; com tudo: até 2 telas */
    ir('cflote', l0.id); r.semDado = { vermelho: document.querySelectorAll('#app .farol.critico, #app .farol.espera').length };
    l0.projecao = { gmdAlvo: 1.5, cmsPrevisto: 9.5, diasPrevistos: 100 };
    (D.cfPesagens = D.cfPesagens || []).push({ id: 'pz', loteId: l0.id, data: hoje, cabecasPesadas: 20, pesoMedioKg: 380, jejum: 'NAO' });
    ['-3', '-2', '-1', '0'].forEach((o, i) => { const data = diaISO(hoje, +o);
      D.cfDiarios.push({ id: 'cz' + i, unidadeId: l0.unidadeId, data, currais: [{ curralId: l0.curralId, cms: ['9,0', '9,2', '9,1', '7,9'][i], sobra: '1', cond: 'POEIRA', bebedouro: 'OK', ofegacao: '2' }],
        lotes: [{ loteId: l0.id, curralId: l0.curralId, enfEntraram: '1', enfMotivos: ['RESPIRATORIO'], enfEstao: '1', foraNormal: [] }] }); });
    ir('cflote', l0.id);
    r.cheio = { telas: Math.round(document.documentElement.scrollHeight / innerHeight * 100) / 100, farois: document.querySelectorAll('#app .cf-farois .farol').length, txt: document.querySelector('#app').innerText.replace(/\s+/g, ' ') };
    return r; });
  C.nativos = await page.evaluate(() => window.__nativos);
  C.erros = erros.slice();
  R.conf = C;
  await ctx.close();
}

async function cenarioDiretoria(browser, base, R) {
  const { page, ctx, erros } = await novaPagina(browser, base, { codigo: CODIGOS.DIRETORIA, chave: 'DIRETORIA' }, null);
  await pularRitual(page);
  await page.click('[data-perfil="proprietario"]').catch(() => {}); await page.waitForTimeout(500);
  await pularRitual(page);
  /* v64: medição de ontem (iCrop e Solinftec) + estado dos robôs, para os cartões do painel e a linha de origem entrarem na medição */
  await page.evaluate(st => {
    const ontem = ontemISO();
    statusIntegracoes = st;
    D.solinftecDados = [{ fazenda_id: 'f33', data: ontem, equipamento: 'Trator 01', operacao: 'Operação 205', talhao: '', horas: 3.2, area_ha: 12, consumo_l: 40 }];
    D.icropDados = [{ fazenda: 'NC Naves - Floramill', equipamento: 'Pivô 01', parcela: 'Gleba A', data: ontem, atualizado_em: new Date().toISOString(), irrigacao_mm: 4.2, precipitacao_mm: 0, etc: 3, eto: 4 }];
    ir('painel');
  }, statusIntegracoesExemplo()); await page.waitForTimeout(300);
  const painel = await medirTela(page, 'Diretoria — painel', 'diretoria');
  painel.acoesOff = await page.evaluate(NA_PAGINA.acoesOff);   /* v71: "⚙ Cadastros" do administrador, desabilitado */
  R.telas.push(painel);
  /* v71: boletim enviado visto pela Diretoria — "Corrigir" (ação do gerente) aparece desabilitado */
  await page.evaluate(() => ir('detalhe', (D.boletins.find(b => b.fazendaId === 'f22c') || D.boletins[0] || {}).id)); await page.waitForTimeout(300);
  const det = await medirTela(page, 'Diretoria — boletim enviado', 'diretoria');
  det.acoesOff = await page.evaluate(NA_PAGINA.acoesOff);
  R.telas.push(det);
  await page.evaluate(() => ir('relatorios')); await page.waitForTimeout(300);
  R.telas.push(await medirTela(page, 'Diretoria — Relatórios', 'diretoria'));
  /* v68: textos do robô-redator semeados — cartão colapsado, "Números" sem rolar, folha de leitura, rolagem devolvida.
     v99: o cartão colapsado saiu da lista (que passou a ter uma linha por unidade, sem prévia) e vive na tela do relatório
     narrativo, aberta por "ver com os números ›" — é lá que o componente da v68 é medido agora */
  await page.evaluate(ex => { relCache = ex; relEstado.erro = false; relVista = { rel: 'devolutiva_semanal', ini: ex[0].periodo_ini, fim: ex[0].periodo_fim, de: 'reltextos' }; ir('relat'); }, relatoriosExemplo()); await page.waitForTimeout(300);
  const relTx = await medirTela(page, 'Diretoria — Relatório narrativo (texto do redator, "ver com os números")', 'diretoria');
  relTx.textoLongo = await page.evaluate(NA_PAGINA.textoLongo);
  relTx.antesY = await page.evaluate(() => { window.scrollTo(0, 120); return window.scrollY; });
  await page.click('#app .txt-ler >> nth=0').catch(() => {}); await page.waitForTimeout(250);
  relTx.folha = await page.evaluate(NA_PAGINA.folha);
  relTx.folhaVisual = relTx.folha ? relTx.folha.visual : null;
  await page.click('#bt-folha-fechar').catch(() => {}); await page.waitForTimeout(250);
  relTx.depois = await page.evaluate(() => ({ y: window.scrollY, folha: !!document.querySelector('#folha-texto'), travado: document.body.classList.contains('folha-aberta') }));
  /* o texto CURTO (alerta, f26) é outro relatório narrativo: mede o cartão dele na tela própria */
  await page.evaluate(ex => { relVista = { rel: 'alerta_divergencia', ini: ex[1].periodo_ini, fim: ex[1].periodo_fim, de: 'reltextos' }; ir('relat'); }, relatoriosExemplo()); await page.waitForTimeout(300);
  relTx.textoLongo.curto = (await page.evaluate(NA_PAGINA.textoLongo)).longo;
  /* "N unidades · todas para conferir" mora na lista de Números (v99: tela própria) */
  await page.evaluate(() => ir('relnumeros')); await page.waitForTimeout(300);
  relTx.textoLongo.todas = await page.evaluate(() => /todas para conferir/.test(document.querySelector('#app').innerText));
  R.telas.push(relTx);
  await page.evaluate(() => { relCache = []; window.scrollTo(0, 0); });
  await page.evaluate(() => ir('relatorio')); await page.waitForTimeout(300);
  R.telas.push(await medirTela(page, 'Diretoria — Resumo do período', 'diretoria'));
  /* Faróis de registro (v60): tela nova da Diretoria, medida com os padrões de Cadastros (P1–P10).
     Offline não há visão baixada, então a página recebe linhas de exemplo no formato de vw_farol_registro. */
  await page.evaluate(() => {
    const OPS = {
      PECUARIA: [['PEC-SUPLEMENTACAO', 'Suplementação (sal mineral / proteinado / ração)', 7, 3], ['PEC-CONTAGEM', 'Contagem', 30, 10], ['PEC-VACINACAO', 'Vacinação (especificar)', 180, 30], ['PEC-ROCADA', 'Roçada', null, null]],
      GRAOS: [['GRAOS-MONITORAMENTO_DE_PRAGAS_E_DOENCAS', 'Monitoramento de pragas e doenças', 7, 3], ['GRAOS-FUNGICIDA', 'Fungicida', null, null]],
      /* v65: café entra sem janela (decisão da v60) — a unidade aparece no fim da lista e a tela dela mostra só "Operações sem janela" */
      CAFE: [['CAFE-ADUBACAO_VIA_LANCO', 'Adubação via lanço', null, null], ['CAFE-PULVERIZACAO', 'Pulverização', null, null], ['CAFE-DESBROTA', 'Desbrota', null, null]],
    };
    const EX = [[0, 'verde', 'registrado hoje'], [12, 'amarelo', 'sem registro há 12 dias · janela aberta, fecha em 2 dias'], [47, 'vermelho', 'sem registro há 47 dias · janela fechada há 7 dias'], [3, 'verde', 'registrado há 3 dias']];
    farolCache = D.fazendas.filter(f => temCultura(f.id, 'GRAOS') || temCultura(f.id, 'PECUARIA') || temCultura(f.id, 'CAFE')).flatMap((f, k) => {
      const atv = temCultura(f.id, 'PECUARIA') ? 'PECUARIA' : temCultura(f.id, 'GRAOS') ? 'GRAOS' : 'CAFE';
      return OPS[atv].map(([id, nome, c, tol], i) => { const e = EX[(i + k) % 4]; return { unidade_id: f.id, operacao_id: id, atividade: atv, operacao_nome: nome, fase: null, data_ultimo_registro: '2026-08-20', dias_sem_registro: e[0], nunca_registrado: false, primeiro_boletim: '2026-07-01', cadencia_dias: c, tolerancia_dias: tol, janela_origem: c ? 'proposta' : null, farol: c ? e[1] : null, fecha_em_dias: c ? 2 : null, situacao: c ? e[2] : null }; });
    });
    farolBaixadoEm = '2026-09-07T12:00:00Z';
    /* v62: ritmo observado (vw_ritmo_operacoes) — linhas de exemplo (v65: nas três atividades); a 2ª operação de cada unidade fica sem intervalo (linha omitida) */
    ritmoCache = farolCache.map((l, i) => ({ unidade_id: l.unidade_id, operacao_id: l.operacao_id, atividade: l.atividade, qtd_registros: i % 2 ? 1 : 6, qtd_intervalos: i % 2 ? 0 : 5, intervalo_mediano_dias: i % 2 ? null : 7 + (i % 3) * 5, intervalo_minimo_dias: i % 2 ? null : 5, intervalo_maximo_dias: i % 2 ? null : 30, data_ultimo_registro: '2026-08-20' }));
    ir('farois');
  }); await page.waitForTimeout(300);
  R.telas.push(await medirTela(page, 'Diretoria › Faróis de registro', 'cadastros', { tipo: 'lista', niveis: 2 }));
  const unFarol = await page.evaluate(() => (D.fazendas.find(f => temCultura(f.id, 'PECUARIA')) || {}).id || '');
  await page.evaluate(u => ir('farol', u), unFarol); await page.waitForTimeout(300);
  R.telas.push(await medirTela(page, 'Diretoria › Faróis › unidade', 'cadastros', { tipo: 'detalhe', niveis: 3 }));
  /* v65: unidade de café (sem janela): vazio pela função única + bloco "Operações sem janela" fechado, com dias sem registro e ritmo */
  const unFarolCafe = await page.evaluate(() => (D.fazendas.find(f => temCultura(f.id, 'CAFE')) || {}).id || '');
  await page.evaluate(u => ir('farol', u), unFarolCafe); await page.waitForTimeout(300);
  R.telas.push(await medirTela(page, 'Diretoria › Faróis › unidade (café)', 'cadastros', { tipo: 'detalhe', niveis: 3 }));
  R.errosDiretoria = erros.slice();
  await ctx.close();
}

/* v77: área Planejamento (Diretoria/Escritório) + faixa do gerente. As telas do módulo usam as
   classes de Cadastros (P10) e por isso entram no MESMO grupo de medida — altura, busca em lista
   longa, ação principal fixa, níveis, cabeçalho e padrão visual valem igual. As provas próprias do
   módulo (ação rápida no lugar, faixa de 3 linhas, travada nunca vermelha) viram o grupo 14. */
const ATA_TESTE = [
  '2.1 – Vereda',
  '- Colheita varrição falta setor 4,5,8 e 9 + - 96 há, tem 12 miac 3 dias de sol voltamos a levantar e 4 dias de serviço acabamos – PRAZO: 20/09/26',
  '- Fazer KCL e ferti PRAZO: 25/09/26',
  '- Instalar caixa dágua no setor 8 e quadra da represa (Tirar 2 caixas do Laboratório Biológico –(Renatinho/ Renato) PRAZO: 30/09/26',
  '- Calcario (aguardando repasse) - PRAZO: 10/10/26',
  '- Acompanhar as Irrigações.',
  '2.11 – Mata Preta',
  '- Kcl em andamento - PRAZO: 15/09/26',
  '- Montagem da irrigação Finalizado. - PRAZO: 30/09/26',
  '- Conserto Talude Piscinão quando parar chuvas - PRAZO: 30/09/26',
  '2.12 – Lagamar (Grupo)',
  '- Pós colheita Ok',
  '- Kcl falta chegar para aplicar (Cobrar Cooxupé entrega) - PRAZO: 30/09/26',
  '- Desbrota café novo iniciar na segunda. - PRAZO: 05/10/26',
  'Assuntos gerais',
  '- Trânsito de caminhões na sede (Definido com Cristian)',
  'Necessidades de investimento',
  '- MIAC novo para a Vereda'
].join('\n');
/* v90: o quadro do escritório (matriz fazenda × insumo) colado por cima da ata acima — três células de KCl parecidas */
const QUADRO_TESTE = [
  'PLANEJAMENTO CAFEICULTURA 14/09/2026',
  'Fazenda | Uréia | Nitrato | KCl | Phusion | Sulf. Manganês | Ácido Bórico | Sulf. Zinco | Pulverização',
  'MATA PRETA | OK | — | OK | — | OK | OK | OK | REALIZAR',
  'RIO PRETO CAFÉ GRUPO | REALIZANDO | — | REALIZANDO | — | REALIZANDO | REALIZANDO | REALIZANDO | REALIZAR',
  'VEREDA 365 | REALIZAR | — | REALIZAR | — | REALIZAR | REALIZAR | REALIZAR | REALIZAR',
  'ROMARIA | REALIZANDO | — | REALIZANDO | — | REALIZANDO | REALIZANDO | REALIZANDO | REALIZAR',
  'MARIMBONDO | OK | — | OK | — | OK | OK | OK | REALIZAR'
].join('\n');
/* prazos relativos a hoje, para o farol ter as quatro cores em qualquer dia em que o script rodar */
const SEMEAR_PLAN = txt => {
  planNav = [{ v: 'menu' }, { v: 'importar' }];
  planUI.rodadaNome = 'Reunião de teste';
  planUI.ata = ataParsear(txt);
  planAtaGravar();
  const ls = planTarefas().filter(t => t.unidade === 'f23' || t.unidade === 'f22c');
  const abertas = planTarefas().filter(t => t.unidade === 'f22c' && planAberta(t) && !planPausada(t));
  if (abertas[0]) { abertas[0].prazo = hojeBRT(); abertas[0].prazoOriginal = abertas[0].prazo; }
  if (abertas[1]) { abertas[1].prazo = diaISO(hojeBRT(), 5); abertas[1].prazoOriginal = abertas[1].prazo; }
  if (abertas[2]) { abertas[2].prazo = diaISO(hojeBRT(), 30); abertas[2].prazoOriginal = abertas[2].prazo; }
  /* a mesma rodada também para a unidade medida na casa do gerente (f23 Vereda Romaria),
     com um lançamento casado no boletim — é o que liga o placar da faixa e a etiqueta 📋 */
  planTarefas().filter(t => t.unidade === 'f22c').slice(0, 4).forEach(t => {
    const c = JSON.parse(JSON.stringify(t)); c.id = uid(); c.unidade = 'f23';
    if (Number(c.area) === 96) { c.status = 'em_execucao'; c.inicioReal = diaISO(hojeBRT(), -6); }
    planTarefas().push(c);
  });
  const t23 = talhoesDa('f23').filter(x => x.fazendaId === 'f23' && x.tipo !== 'ESTRUTURA' && x.tipo !== 'ARRENDADO').slice(0, 2);
  t23.forEach((tal, i) => D.boletins.push({ id: 'chk23' + i, fazendaId: 'f23', data: diaISO(hojeBRT(), -(2 - i)),
    responsavel: i ? 'João Batista' : 'Maria', clima: { cond: 'Ensolarado', chuvaMm: '' }, mo: { proprios: '8', diaristas: '', funcoes: [] },
    atividades: [{ id: 'a23' + i, tipo: 'Levantar café', talhaoId: tal.id, status: 'concluida', pessoas: '6' }],
    colheita: [], fito: [], ocorrencias: [], secoes: {} }));
  const s = planSemanaAtual() || planSemanaCriar(planSegundaDe(hojeBRT()));
  planTarefas().filter(t => t.unidade === 'f22c' && planAberta(t)).slice(0, 3).forEach(t => planComprometer(t.id, s.id));
  /* v78: lançamentos no boletim — dois que CASAM com a tarefa de 96 ha (executado + rastreabilidade)
     e um que NÃO casa (executado fora do plano). Sem isso o trio nasce zerado e não há o que medir. */
  const t96 = planTarefas().find(x => Number(x.area) === 96);
  if (t96) { planMudarStatus(t96.id, 'em_execucao'); t96.inicioReal = diaISO(hojeBRT(), -6); }
  const tals = talhoesDa('f22c').filter(x => x.fazendaId === 'f22c' && x.tipo !== 'ESTRUTURA' && x.tipo !== 'ARRENDADO').slice(0, 3);
  tals.slice(0, 2).forEach((tal, i) => D.boletins.push({ id: 'chkexec' + i, fazendaId: 'f22c', data: diaISO(hojeBRT(), -(3 - i)),
    responsavel: i ? 'João Batista' : 'Maria', clima: { cond: 'Ensolarado', chuvaMm: '' }, mo: { proprios: '8', diaristas: '', funcoes: [] },
    atividades: [{ id: 'ax' + i, tipo: 'Levantar café', talhaoId: tal.id, status: 'concluida', pessoas: '6' }],
    colheita: [], fito: [], ocorrencias: [], secoes: {} }));
  if (tals[2]) D.boletins.push({ id: 'chkfora', fazendaId: 'f22c', data: diaISO(hojeBRT(), -1), responsavel: 'Maria',
    clima: { cond: 'Ensolarado', chuvaMm: '' }, mo: { proprios: '4', diaristas: '', funcoes: [] },
    atividades: [{ id: 'af', tipo: 'Catação', talhaoId: tals[2].id, status: 'concluida', pessoas: '4' }],
    colheita: [], fito: [], ocorrencias: [], secoes: {} });
  salvarDados(); planMotor(true);
  return { tarefas: planTarefas().length, ls: ls.length };
};
async function cenarioPlanejamento(browser, base, R) {
  const { page, ctx, erros } = await novaPagina(browser, base, { codigo: CODIGOS.ADMIN, chave: 'ADMIN' }, null);
  await pularRitual(page);
  await page.click('[data-perfil="admin"]').catch(() => {}); await page.waitForTimeout(300);
  await page.evaluate(SEMEAR_PLAN, ATA_TESTE); await page.waitForTimeout(200);
  const rodada = await page.evaluate(() => (planRodadas()[0] || {}).id || '');
  const niveis = [
    ['Planejamento — menu', [{ v: 'menu' }], 'lista', 1],
    ['Planejamento › Semana', [{ v: 'menu' }, { v: 'semana' }], 'lista', 2],
    ['Planejamento › Mês por unidade', [{ v: 'menu' }, { v: 'mes' }], 'lista', 2],
    ['Planejamento › Rodadas da reunião', [{ v: 'menu' }, { v: 'rodadas' }], 'lista', 2],
    ['Planejamento › Rodada › fechamento', [{ v: 'menu' }, { v: 'rodadas' }, { v: 'rodada', id: rodada }], 'lista', 3],
    ['Planejamento › Pendências com terceiros', [{ v: 'menu' }, { v: 'terceiros' }], 'lista', 2],
    ['Planejamento › Arrastadas', [{ v: 'menu' }, { v: 'arrastadas' }], 'lista', 2],
    ['Planejamento › Assuntos e investimentos', [{ v: 'menu' }, { v: 'assuntos' }], 'lista', 2],
    ['Planejamento › Todas as tarefas', [{ v: 'menu' }, { v: 'lista' }], 'lista', 2],
    ['Planejamento › Executado fora do plano', [{ v: 'menu' }, { v: 'fora' }], 'lista', 2],
    ['Planejamento › Textos prontos', [{ v: 'menu' }, { v: 'saidas' }], 'lista', 2],
    ['Planejamento › Nova tarefa', [{ v: 'menu' }, { v: 'nova' }], 'detalhe', 2],
    ['Planejamento › Importar ata', [{ v: 'menu' }, { v: 'importar' }], 'detalhe', 2],
  ];
  for (const [nome, pilha, tipo, n] of niveis) {
    await page.evaluate(p => { planNav = p; planLimpar(); planUI.ata = null; ir('planejamento'); }, pilha);
    await page.waitForTimeout(200);
    R.telas.push(await medirTela(page, nome, 'cadastros', { tipo, niveis: n }));
  }
  /* pré-visualização da ata (a tela mais densa do módulo) */
  await page.evaluate(txt => { planNav = [{ v: 'menu' }, { v: 'importar' }]; planUI.ata = ataParsear(txt); ir('planejamento'); }, ATA_TESTE);
  await page.waitForTimeout(200);
  R.telas.push(await medirTela(page, 'Planejamento › Conferir a ata', 'cadastros', { tipo: 'lista', niveis: 3 }));
  /* v90: pré-visualização do quadro (segundo formato da mesma colagem), com o bloco ❓ e a conciliação */
  await page.evaluate(txt => { planNav = [{ v: 'menu' }, { v: 'importar' }]; planUI.ata = null; planUI.quadro = quadroParsear(txt); ir('planejamento'); }, QUADRO_TESTE);
  await page.waitForTimeout(200);
  R.telas.push(await medirTela(page, 'Planejamento › Conferir o quadro', 'cadastros', { tipo: 'lista', niveis: 3 }));
  R.quadro = await page.evaluate(async () => {
    const antes = telaAtual, nat0 = window.__nativos || 0;
    const q = planUI.quadro, c = quadroConciliar(q);
    const perg = [...document.querySelectorAll('#app .plan-perg')];
    const chips = perg.map(p => [...p.querySelectorAll('.chip')].map(b => b.textContent.trim()));
    const campos = perg.reduce((s, p) => s + p.querySelectorAll('input, select, textarea').length, 0);
    const alvo = Math.min(...perg.flatMap(p => [...p.querySelectorAll('.chip')].map(b => b.getBoundingClientRect().height)), ...[...document.querySelectorAll('#app [data-plan-qincl]')].map(b => b.getBoundingClientRect().height));
    const bt = document.getElementById('bt-plan-quadro-ok');
    const inativo = !!bt && bt.classList.contains('acao-off'), falta = bt ? bt.getAttribute('data-falta') || '' : '';
    const grupos = [...document.querySelectorAll('#app .cad-grupo')].map(e => e.textContent.trim());
    const texto = document.querySelector('#app').textContent.replace(/\s+/g, ' ');
    const tAntes = planTarefas().length, hAntes = planHist().length;
    /* responde as perguntas num toque cada: nada é gravado antes disso */
    c.perguntas.forEach(p => { const b = document.querySelector('[data-plan-qresp="' + p.cel.k + ':mesma:' + p.t.id + '"]'); if (b) b.click(); });
    await new Promise(r => setTimeout(r, 200));
    const bt2 = document.getElementById('bt-plan-quadro-ok');
    const c2 = quadroConciliar(planUI.quadro);
    return { perguntas: c.perguntas.length, chips, campos, alvo: +alvo.toFixed(1), inativo, falta, grupos, cobranca: /(não fez|não realizou|pendente|faltou|esqueceu|campo obrigatório)/i.test(texto),
      exclamacao: /!/.test(texto), ativou: !!bt2 && !bt2.classList.contains('acao-off'), mesmaTela: telaAtual === antes, nativos: (window.__nativos || 0) - nat0,
      gravouAntes: planTarefas().length !== tAntes || planHist().length !== hAntes, soma: c2.atualiza.length + c2.sem.length + c2.criar.length, preenchidas: c2.preenchidas, total: c2.total, vazias: c2.vazias };
  });
  await page.evaluate(() => { planUI.quadro = null; planUI.quadroEdit = ''; });
  /* revisão das arrastadas */
  await page.evaluate(() => { planRevisaoAbrir(); }); await page.waitForTimeout(250);
  R.telas.push(await medirTela(page, 'Planejamento › Revisão das arrastadas', 'cadastros', { tipo: 'lista', niveis: 3 }));
  /* rituais que se abrem sozinhos */
  for (const [rot, tipo] of [['semana', 'Fechar a semana'], ['ata', 'Importar a ata']]) {
    await page.evaluate(r => { planUI.ritual = r; planNav = [{ v: 'ritual' }]; ir('planejamento'); }, rot);
    await page.waitForTimeout(200);
    R.telas.push(await medirTela(page, 'Planejamento › Ritual (' + tipo + ')', 'cadastros', { tipo: 'lista', niveis: 1 }));
  }
  /* ação rápida "⋯": abre no lugar, um toque muda o status, sem tela nova e sem diálogo nativo */
  await page.evaluate(() => { planNav = [{ v: 'menu' }, { v: 'lista' }]; planLimpar(); ir('planejamento'); });
  await page.waitForTimeout(250);
  R.planejamento = await page.evaluate(async () => {
    const antesTela = telaAtual, antesAltura = document.documentElement.scrollHeight;
    const bt = document.querySelector('#app [data-plan-acoes]');
    const id = bt ? bt.dataset.planAcoes : '';
    const de = id ? planTarefa(id).status : '';
    if (bt) bt.click();
    await new Promise(r => setTimeout(r, 200));
    const caixa = document.querySelector('#app .plan-acoes');
    const acoes = caixa ? [...caixa.querySelectorAll('.chip')].map(c => c.textContent.trim()) : [];
    const alvo = caixa ? Math.min(...[...caixa.querySelectorAll('.chip')].map(c => c.getBoundingClientRect().height)) : 0;
    const alvoSt = de === 'em_execucao' ? 'finalizado' : 'em_execucao';
    const b2 = document.querySelector('#app [data-plan-st="' + id + '|' + alvoSt + '"]');
    if (b2) b2.click();
    await new Promise(r => setTimeout(r, 200));
    /* v91: o cartão permanece e só ele redesenha, com "Salvo · … · desfazer"; "Travado" aberto mantém a fileira;
       "desfazer" volta o status no lugar */
    const cartao = document.querySelector('#app [data-plan-linha="' + id + '"]');
    const bd = cartao && cartao.querySelector('[data-plan-desfazer]');
    const v91 = { permanece: !!cartao, salvo: cartao ? ((cartao.querySelector('.plan-salvo') || {}).textContent || '').replace(/\s+/g, ' ').trim() : '',
      desfazer: bd ? +bd.getBoundingClientRect().height.toFixed(1) : 0,
      estado: cartao ? ((cartao.querySelector('.cad-item .mut') || {}).textContent || '') : '' };
    const bt3 = cartao && cartao.querySelector('[data-plan-trava]'); if (bt3) bt3.click();
    await new Promise(r => setTimeout(r, 200));
    const ac = document.querySelector('#app [data-plan-linha="' + id + '"] .plan-acoes');
    v91.fileira = ac ? ac.querySelectorAll(':scope > .chips:not(.plan-sub) > .chip').length : 0;
    v91.rotulo = ac && ac.querySelector('.plan-sub .cad-filtro-rot') ? ac.querySelector('.plan-sub .cad-filtro-rot').textContent.trim() : '';
    v91.motivos = ac ? ac.querySelectorAll('.plan-sub [data-plan-mot]').length : 0;
    v91.scrollW = document.documentElement.scrollWidth;
    v91.raio = ac ? [...ac.querySelectorAll('.chip')].filter(c => parseFloat(getComputedStyle(c).borderTopLeftRadius) > 0).length : 0;
    const bd2 = document.querySelector('#app [data-plan-desfazer="' + id + '"]'); if (bd2) bd2.click();
    await new Promise(r => setTimeout(r, 200));
    v91.desfez = !!bd2 && planTarefa(id).status === de;
    v91.cartaoDepois = !!document.querySelector('#app [data-plan-linha="' + id + '"]');
    /* devolve o status ao esperado da prova anterior (o "um toque muda o status") */
    if (bd2) planMudarStatus(id, alvoSt);
    /* travar por chuva: status próprio, nunca vermelho */
    const t2 = planTarefas().filter(t => planAberta(t))[0];
    planMudarStatus(t2.id, 'aguardando_clima', { motivo: 'chuva', texto: 'aguardando o tempo firmar' });
    const b3 = planTarefas().filter(t => planAberta(t)).find(t => t.status === 'aguardando_terceiro');
    return { telaDepois: telaAtual, mesmaTela: telaAtual === antesTela, acoes, alvo: +alvo.toFixed(1),
      de, para: id ? planTarefa(id).status : '', esperado: alvoSt,
      modal: !!document.querySelector('dialog[open], .folha'), nativos: window.__nativos,
      farolClima: planFarol(planTarefa(t2.id)), farolTerceiro: b3 ? planFarol(b3) : '',
      crescimento: document.documentElement.scrollHeight - antesAltura, v91,
      pastilhasSemPendencia: (() => { const g = D.tarefas; D.tarefas = []; const n = planPastilhas().length; D.tarefas = g; return n; })() };
  });
  /* v78: três números + barra na lista, e o toque em "executado" abrindo a rastreabilidade no lugar */
  await page.evaluate(() => { planNav = [{ v: 'menu' }, { v: 'lista' }]; planLimpar(); planUI.filtroUnid = 'f22c'; ir('planejamento'); });
  await page.waitForTimeout(250);
  R.trio = await page.evaluate(async () => {
    const antes = telaAtual;
    const alvo = planTarefas().find(t => t.unidade === 'f22c' && planMeta(t) > 0 && planExecucao(t).n > 0);
    const bt = alvo && document.querySelector('#app [data-plan-exec="' + alvo.id + '"]');
    const linha = bt && bt.closest('.plan-linha');
    const cel = linha ? [...linha.querySelectorAll('.plan-tres > span')].slice(0, 3).map(x => x.textContent.replace(/\s+/g, ' ').trim()) : [];
    const barra = linha && linha.querySelector('.plan-trio .plan-barra > span');
    if (bt) bt.click();
    await new Promise(r => setTimeout(r, 250));
    const cel2 = document.querySelector('#app .plan-tres > span');
    const lista = document.querySelector('#app .plan-exec-lista');
    const linhas = lista ? [...lista.querySelectorAll('.plan-exec-l')] : [];
    return { cel, barra: barra ? barra.style.width : '', linhas: linhas.length,
      alvo: cel2 ? +cel2.getBoundingClientRect().height.toFixed(1) : 0,
      texto: lista ? lista.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) : '',
      mesmaTela: telaAtual === antes, modal: !!document.querySelector('dialog[open], .folha'),
      scrollW: document.documentElement.scrollWidth, nativos: window.__nativos };
  });
  /* executado fora do plano, por unidade */
  await page.evaluate(() => { planNav = [{ v: 'menu' }, { v: 'fora' }]; planLimpar(); ir('planejamento'); });
  await page.waitForTimeout(250);
  R.foraPlano = await page.evaluate(() => {
    const r = planForaDoPlano('f22c', planMesDe(hojeBRT()));
    const txt = document.querySelector('#app').textContent.replace(/\s+/g, ' ');
    return { total: r.total, fora: r.fora, pct: r.pct, ops: r.grupos.map(g => g.op),
      naTela: /fora do plano/i.test(txt), cobranca: /(não fez|não realizou|faltou|esqueceu|culpa)/i.test(txt),
      avisa: /Não é cobrança/i.test(txt) };
  });
  R.errosPlanejamento = erros.slice();
  await ctx.close();
  /* faixa do gerente a 360 px (a medida exigida na tarefa) */
  const g = await novaPagina(browser, base, { codigo: CODIGOS.f23, chave: 'f23' }, gerente('f23', 'CAFE'));
  await g.page.evaluate(SEMEAR_PLAN, ATA_TESTE);
  await g.page.setViewportSize({ width: 360, height: 844 });
  await g.page.evaluate(() => ir('casa')); await g.page.waitForTimeout(350);
  R.faixaTarefas = await g.page.evaluate(async () => {
    const box = document.getElementById('tar-faixa');
    if (!box) return { existe: false };
    const itens = [...box.querySelectorAll('.tar-item')];
    const r = { existe: true, itens: itens.length,
      linhas: new Set(itens.map(i => Math.round(i.getBoundingClientRect().top))).size,
      alvo: itens.length ? +Math.min(...itens.map(i => i.getBoundingClientRect().height)).toFixed(1) : 0,
      farois: itens.map(i => (i.querySelector('.tar-farol') || {}).textContent.trim() || ''),
      texto: box.textContent.replace(/\s+/g, ' ').trim(), scrollW: document.documentElement.scrollWidth,
      altura: +box.getBoundingClientRect().height.toFixed(1), mais: !!box.querySelector('[data-tar-todas]') };
    /* um toque abre a folha e um toque muda o status: nenhum campo de digitação, nada nativo */
    box.querySelector('[data-tar]').click();
    await new Promise(x => setTimeout(x, 200));
    const folha = document.getElementById('folha-tarefa');
    r.folha = !!folha;
    r.campos = folha ? folha.querySelectorAll('input, select, textarea').length : -1;
    const alvoT = planAbertasDa('f23')[0];
    const st = alvoT.status === 'em_execucao' ? 'finalizado' : 'em_execucao';
    const bt = folha && folha.querySelector('[data-plan-st="' + alvoT.id + '|' + st + '"]');
    if (bt) bt.click();
    await new Promise(x => setTimeout(x, 200));
    r.mudou = planTarefa(alvoT.id).status === st;
    r.tela = telaAtual; r.nativos = window.__nativos;
    /* v78: os três números na folha do gerente, a rastreabilidade num toque e zero digitação.
       O caminho é o real: voltar à lista da folha e abrir a tarefa que tem execução. */
    const comExec = planAbertasDa('f23').find(t => planMeta(t) > 0 && planExecucao(t).n > 0);
    if (comExec) {
      const voltar = document.getElementById('bt-tar-fechar');
      if (voltar && tarUI && tarUI.id) { tarUI.fz = 'f23'; voltar.click(); await new Promise(x => setTimeout(x, 200)); }
      const item = document.querySelector('#folha-tarefa [data-tar-abrir="' + comExec.id + '"]');
      if (item) { item.click(); await new Promise(x => setTimeout(x, 200)); }
    }
    const f2 = document.getElementById('folha-tarefa');
    r.trio = f2 ? [...f2.querySelectorAll('.plan-tres > span')].map(x => x.textContent.replace(/\s+/g, ' ').trim()) : [];
    const be = f2 && f2.querySelector('.plan-exec');
    if (be) be.click();
    await new Promise(x => setTimeout(x, 250));
    const f3 = document.getElementById('folha-tarefa');
    r.rastreio = f3 ? f3.querySelectorAll('.plan-exec-l').length : 0;
    r.camposDepois = f3 ? f3.querySelectorAll('input, select, textarea').length : -1;
    return r;
  });
  /* etiqueta 📋 no lançamento do boletim enviado */
  R.vinculo = await g.page.evaluate(async () => {
    const b = D.boletins.filter(x => x.fazendaId === 'f23' && (x.atividades || []).some(a => a.tipo)).sort((a, c) => a.data < c.data ? 1 : -1)[0];
    if (!b) return { existe: false };
    ir('detalhe', b.id); await new Promise(r => setTimeout(r, 300));
    const v = document.querySelector('#app .plan-vinc');
    return { existe: !!v, texto: v ? v.textContent.trim() : '', botao: v ? v.tagName === 'BUTTON' : false,
      cor: v ? getComputedStyle(v).color : '' };
  });
  R.telas.push(await medirTela(g.page, 'Gerente (casa) — com tarefas da reunião', 'gerente'));
  R.errosFaixa = g.erros.slice();
  await g.ctx.close();
}

async function cenarioCadastros(browser, base, R) {
  const { page, ctx, erros } = await novaPagina(browser, base, { codigo: CODIGOS.ADMIN, chave: 'ADMIN' }, null);
  await pularRitual(page);
  await page.click('[data-perfil="admin"]').catch(() => {}); await page.waitForTimeout(400);
  /* v63: estado dos robôs (vw_status_integracoes) para o bloco de leitura de Integrações e robôs aparecer preenchido */
  await page.evaluate(st => { statusIntegracoes = st; }, statusIntegracoesExemplo());
  const ids = await page.evaluate(() => ({
    fz: D.fazendas[0].id, tal: D.talhoes[0].id,
    grao: (D.talhoes.find(t => t.tipo === 'GRAO_ANUAL') || {}).id || '',
    pec: (D.fazendas.find(f => temCultura(f.id, 'PECUARIA')) || {}).id || '',
    plano: Object.keys(PLANO_FAZENDA_APP)[0],
  }));
  const niveis = [
    ['Cadastros — menu', [{ v: 'menu' }], 'lista'],
    ['Cadastros › Fazendas e unidades', [{ v: 'fazendas' }], 'lista'],
    ['Cadastros › Fazendas › detalhe', [{ v: 'fazendas' }, { v: 'fazenda', id: ids.fz }], 'detalhe'],
    ['Cadastros › Talhões, pivôs e pastos', [{ v: 'talhoes' }], 'lista'],
    ['Cadastros › Talhões › detalhe', [{ v: 'talhoes' }, { v: 'talhao', id: ids.tal }], 'detalhe'],
    ['Cadastros › Talhões › novo', [{ v: 'talhoes' }, { v: 'talhao', id: 'novo' }], 'detalhe'],
    ['Cadastros › Ciclos e plantios', [{ v: 'ciclos' }], 'lista'],
    ['Cadastros › Ciclos › detalhe', [{ v: 'ciclos' }, { v: 'ciclo', id: ids.grao }], 'detalhe'],
    ['Cadastros › Lotes e inventário', [{ v: 'lotes' }], 'lista'],
    ['Cadastros › Lotes › detalhe', [{ v: 'lotes' }, { v: 'lote', id: ids.pec }], 'detalhe'],
    ['Cadastros › Plano do mês', [{ v: 'plano' }], 'lista'],
    ['Cadastros › Plano › fazenda', [{ v: 'plano' }, { v: 'planofz', id: ids.plano }], 'detalhe'],
    ['Cadastros › Códigos de acesso', [{ v: 'codigos' }], 'lista'],
    ['Cadastros › Códigos › detalhe', [{ v: 'codigos' }, { v: 'codigo', id: ids.fz }], 'detalhe'],
    ['Cadastros › Códigos › novo combinado', [{ v: 'codigos' }, { v: 'codigonovo' }], 'detalhe'],
    ['Cadastros › Catálogos', [{ v: 'catalogos' }], 'lista'],
    ['Cadastros › Catálogos › Café', [{ v: 'catalogos' }, { v: 'catalogo', id: 'CAFE' }], 'lista'],
    ['Cadastros › Catálogos › Grãos', [{ v: 'catalogos' }, { v: 'catalogo', id: 'GRAOS' }], 'lista'],
    ['Cadastros › Catálogos › Pecuária', [{ v: 'catalogos' }, { v: 'catalogo', id: 'PECUARIA' }], 'lista'],
    ['Cadastros › Catálogos › Máquinas', [{ v: 'catalogos' }, { v: 'maquinas' }], 'lista'],
    ['Cadastros › Insumos e remessas', [{ v: 'insumos' }], 'lista'],
    ['Cadastros › Insumos › Remessas programadas', [{ v: 'insumos' }, { v: 'insremessas' }], 'lista'],
    ['Cadastros › Insumos › Baixas do Agro1', [{ v: 'insumos' }, { v: 'insbaixas' }], 'lista'],   /* v96 */
    ['Cadastros › Integrações e robôs', [{ v: 'integracoes' }], 'detalhe'],
    ['Cadastros › Importações manuais', [{ v: 'importacoes' }], 'lista'],
    ['Cadastros › Sincronização e dados', [{ v: 'sync' }], 'detalhe'],
    ['Cadastros › Sobre', [{ v: 'sobre' }], 'lista'],
  ];
  for (const [nome, pilha, tipo] of niveis) {
    await page.evaluate(p => { cadNav = [{ v: 'menu' }]; cadLimpar(); p.filter(x => x.v !== 'menu').forEach(x => cadNav.push(x)); if (p.length && p[p.length - 1].v === 'codigonovo') novoCombo = { ativs: [], unis: [] }; ir('cadastros'); }, pilha);
    await page.waitForTimeout(250);
    R.telas.push(await medirTela(page, nome, 'cadastros', { tipo, niveis: pilha.length }));
  }
  await page.evaluate(() => ir('importar')); await page.waitForTimeout(250);
  R.telas.push(await medirTela(page, 'Escritório › Importar telemetria', 'cadastros', { tipo: 'detalhe', niveis: 3 }));
  /* v74: chips removíveis na multi-seleção de Cadastros › Códigos › novo combinado (9 unidades → 6 + "+3"; a tela redesenha a cada toque) */
  await page.evaluate(() => { cadNav = [{ v: 'menu' }, { v: 'codigos' }, { v: 'codigonovo' }]; novoCombo = { ativs: [], unis: [] }; ir('cadastros'); }); await page.waitForTimeout(250);
  const unis = await page.evaluate(() => D.fazendas.slice(0, 9).map(f => '[data-combo-uni="' + f.id + '"]'));
  const combo = await medirSelecao(page, 'combo-uni', unis);
  combo.nome = 'Unidades avulsas (9 de ' + await page.evaluate(() => D.fazendas.length) + ')';
  const cadTela = R.telas.find(t => t.nome === 'Cadastros › Códigos › novo combinado');
  if (cadTela) cadTela.selecoes = [combo];
  R.errosCadastros = erros.slice();
  await ctx.close();
}

/* semente do módulo de insumos (v86): a mensagem REAL do grupo, importada pela porta única.
   f23 (Vereda Romaria) é a unidade medida no boletim do gerente. */
const MSG_INS = ['Relação de NITRATO que a Cooxupé vai entregar nas fazendas:',
  '106.000 kg - VEREDA', '50.000 kg - ROMARIA', '44.000 kg - MATA PRETA'].join('\n');
/* v93: a mensagem REAL do grupo de aplicações (15/09/2026); "Caxico arrendo" = talhão t055 de f14c */
const MSG_APLIC = ['Aplicação de Quatermon Caxico arrendo', '', '2lts Quatermon', 'Dose/ 400lts , vazão 100lts / hectares',
  'Gastou 5 arbus', '', 'Obs: daqui a 15 dias vamos repetir a aplicação'].join('\n');
async function cenarioInsumos(browser, base, R) {
  const { page, ctx, erros } = await novaPagina(browser, base, { codigo: CODIGOS.ADMIN, chave: 'ADMIN' }, null);
  await pularRitual(page);
  await page.click('[data-perfil="admin"]').catch(() => {}); await page.waitForTimeout(300);

  /* 1ª tela: um campo só, botão de avanço inativo explicando o que falta */
  await page.evaluate(() => { insLimpar(); insNav = [{ v: 'colar' }]; ir('colar'); }); await page.waitForTimeout(250);
  R.telas.push(await medirTela(page, 'Colar do WhatsApp — colar a mensagem', 'cadastros', { tipo: 'detalhe', niveis: 1 }));
  R.colar = await page.evaluate(async () => {
    const campos = [...document.querySelectorAll('#app textarea, #app input:not([type=hidden])')].length;
    const bt = document.getElementById('bt-ins-ler');
    const inativo = !!bt && bt.classList.contains('acao-off');
    const falta = bt ? bt.getAttribute('data-falta') || '' : '';
    if (bt) bt.click();
    await new Promise(r => setTimeout(r, 120));
    return { campos, inativo, falta, telaDepois: telaAtual, nativos: window.__nativos,
      alvo: bt ? +bt.getBoundingClientRect().height.toFixed(1) : 0 };
  });
  /* pré-visualização da remessa: totais de conferência e nome não casado com escolha */
  R.prev = await page.evaluate(async ([msg]) => {
    insUI.texto = msg + '\n30.000 kg - FAZENDA QUE NAO EXISTE';
    insUI.auto = insClassificar(insUI.texto); insUI.tipo = insUI.auto.tipo; insAbrirPrev(); ir('colar');
    await new Promise(r => setTimeout(r, 150));
    const sub = document.querySelector('#app .topo .sub');
    const bt = document.getElementById('bt-ins-importar');
    return { tipo: insUI.tipo, resumo: sub ? sub.textContent.trim() : '',
      chipsTipo: [...document.querySelectorAll('#app [data-ins-tipo]')].map(c => c.textContent.trim()),
      naoCasado: document.querySelectorAll('#app [data-insprev$="|unidade"]').length,
      falta: bt ? bt.getAttribute('data-falta') || '' : '', nativos: window.__nativos,
      texto: document.querySelector('#app').textContent.replace(/\s+/g, ' ') };
  }, [MSG_INS]);
  await page.waitForTimeout(150);
  R.telas.push(await medirTela(page, 'Colar do WhatsApp › Conferir a remessa', 'cadastros', { tipo: 'lista', niveis: 2 }));
  /* v93: relato de aplicação — a pré-visualização pergunta a atividade (nunca adivinha) e leva ao boletim */
  R.aplicPrev = await page.evaluate(async ([msg]) => {
    insLimpar(); insUI.texto = msg; insUI.auto = insClassificar(msg); insUI.tipo = insUI.auto.tipo; insUI.lida = true; insAbrirPrev(); ir('colar');
    await new Promise(r => setTimeout(r, 150));
    const bt = document.getElementById('bt-ins-importar');
    const it = insUI.prev.itens[0];
    return { tipo: insUI.tipo, unidade: it.unidade, talhao: it.talhaoId, operacao: insUI.prev.operacao,
      falta: bt ? bt.getAttribute('data-falta') || '' : '', inativo: !!bt && bt.classList.contains('acao-off'),
      selects: document.querySelectorAll('#app select[data-insprev]').length, nativos: window.__nativos,
      /* v100: o talhão é multi-seleção em chips (c12) — chips removíveis com o × ≥ 44 px, fileira sem rolar de lado */
      chipsTal: document.querySelectorAll('#app [data-ins-tal]').length, acesos: document.querySelectorAll('#app .chip.on[data-ins-tal]').length,
      contador: ((document.querySelector('#app .sel-box .sel-cont') || {}).textContent || '').trim(),
      alvoX: Math.min(...[...document.querySelectorAll('#app .sel-box .sel-x')].map(b => b.getBoundingClientRect().height), 999),
      rola: (() => { const f = document.querySelector('#app .plan-acoes .chips'); return !!f && f.scrollWidth > f.clientWidth + 1; })(),
      texto: document.querySelector('#app').textContent.replace(/\s+/g, ' ') };
  }, [MSG_APLIC]);
  R.telas.push(await medirTela(page, 'Colar do WhatsApp › Conferir a aplicação', 'cadastros', { tipo: 'detalhe', niveis: 2 }));
  await page.evaluate(() => { insUI.prev.operacao = 'Pulverização mecanizada'; insImportar(); });
  await page.waitForTimeout(150);
  /* v93 (ajuste): com o boletim de ontem já enviado, a mesma mensagem LIGA ao lançamento em vez de perguntar */
  R.aplicLiga = await page.evaluate(async ([msg]) => {
    const s0 = sessao; sessao = { userId: 'u1', papel: 'gerente', nome: 'Rubens', atividade: 'CAFE', fazendaId: 'f14c' };
    const b = novoRascunho(diaISO(hojeBRT(), -1)); sessao = s0; b.id = 'b-ontem-f14c'; b.fazendaId = 'f14c'; b.data = diaISO(hojeBRT(), -1); b.responsavel = 'Rubens';
    b.atividades = [{ id: 'a-ontem', talhaoId: 't055', tipo: 'Aplicação via drench / via solo', pessoas: '1', obs: '', status: '', falta: '', receita: 'Quatermon', tanques: '', ltanque: '', insumos: [], maquinas: [] }];
    D.boletins.push(b); salvarDados();
    insLimpar(); insUI.texto = msg + ' (ontem)'; insUI.auto = insClassificar(insUI.texto); insUI.tipo = insUI.auto.tipo; insUI.lida = true; insAbrirPrev(); ir('colar');
    await new Promise(r => setTimeout(r, 150));
    const bt = document.getElementById('bt-ins-importar');
    const out = { vinculo: !!insUI.prev.vinculo, rotulo: bt ? bt.textContent.trim() : '', inativo: !!bt && bt.classList.contains('acao-off'),
      selects: document.querySelectorAll('#app select[data-insprev]').length, nativos: window.__nativos,
      texto: document.querySelector('#app').textContent.replace(/\s+/g, ' ') };
    const antes = D.boletins.length, ativ = b.atividades.length;
    insImportar(); await new Promise(r => setTimeout(r, 100));
    out.criou = (D.boletins.length - antes) + (D.boletins.find(x => x.id === 'b-ontem-f14c').atividades.length - ativ);
    out.ligados = insAplicacoesRelatadas().filter(c => c.vinculo).length;
    /* limpa para o cenário do gerente continuar medindo a pergunta do relato solto */
    D.boletins = D.boletins.filter(x => x.id !== 'b-ontem-f14c');
    insMensagens().forEach(m => { m.criados = (m.criados || []).filter(c => !c.vinculo); });
    salvarDados();
    return out;
  }, [MSG_APLIC]);
  R.telas.push(await medirTela(page, 'Colar do WhatsApp › Conferir a aplicação (ligada ao lançamento)', 'cadastros', { tipo: 'detalhe', niveis: 2 }));
  /* grava e mede a trilha de origem */
  await page.evaluate(msg => { insUI.texto = msg; insUI.tipo = 'remessa'; insAbrirPrev(); insImportar();
    /* anúncio de 10 dias atrás: é assim que a cobrança por fornecedor aparece (INS_COBRANCA_DIAS = 7) */
    insRemessas().forEach(r => { r.data = diaISO(hojeBRT(), -10); }); }, MSG_INS);
  await page.waitForTimeout(250);
  await page.evaluate(() => { insNav = [{ v: 'colar' }, { v: 'mensagens' }]; ir('colar'); }); await page.waitForTimeout(200);
  R.telas.push(await medirTela(page, 'Colar do WhatsApp › Mensagens importadas', 'cadastros', { tipo: 'lista', niveis: 2 }));
  const msgId = await page.evaluate(() => (insMensagens()[0] || {}).id || '');
  await page.evaluate(id => { insNav = [{ v: 'colar' }, { v: 'mensagens' }, { v: 'mensagem', id }]; ir('colar'); }, msgId);
  await page.waitForTimeout(200);
  R.telas.push(await medirTela(page, 'Colar do WhatsApp › Mensagem (texto original)', 'cadastros', { tipo: 'detalhe', niveis: 3 }));
  /* v96: baixa do Agro1 — o PDF da fixture entra pela mesma porta, o app casa sozinho e abre a conferência */
  R.erpPrev = await page.evaluate(async base => {
    /* dois lançamentos de fertirrigação em Vereda Romaria (set/2026, a competência do relatório): um com quantidade
       diferente da baixa (⚠️) e um com insumo que não está no PDF (🔸) — para a conferência ter o que abrir */
    const mk = (id, data, ativs) => ({ id, fazendaId: 'f23', data, responsavel: 'Gerente Romaria', clima: { cond: 'Ensolarado', chuvaMm: '' }, mo: { proprios: '', diaristas: '', funcoes: [] },
      atividades: ativs, colheita: [], fito: [], ocorrencias: [], obsGeral: '', pendencias: '', secoes: {}, enviadoEm: data + 'T18:00:00' });
    const fert = (id, t, prod, kg, area) => ({ id, talhaoId: t, tipo: 'Adubação via fertirrigação', pessoas: '2', obs: '', status: '', insProduto: prod, insDoseKgHa: String(kg / area), insAreaHa: String(area) });
    D.boletins.push(mk('erp-b1', '2026-09-12', [fert('erp-a1', 't103', 'Ácido Bórico', 200, 22.15)]), mk('erp-b2', '2026-09-08', [fert('erp-a2', 't102', 'KCl', 200, 22.15)]));
    salvarDados();
    insLimpar(); insNav = [{ v: 'colar' }]; ir('colar'); await new Promise(r => setTimeout(r, 120));
    const campos = [...document.querySelectorAll('#app textarea, #app input:not([type=hidden])')].length;
    const bt = document.getElementById('bt-ins-pdf');
    const alvoBt = bt ? +bt.getBoundingClientRect().height.toFixed(1) : 0;   /* medido ANTES de anexar: a tela troca */
    const buf = await (await fetch(base + '/tests/fixtures/erp-ferti-vereda-romaria-2026-09-15.pdf')).arrayBuffer();
    window.__nativos = 0;
    const L = await erpAnexarBytes(buf, 'erp-ferti-vereda-romaria-2026-09-15.pdf');
    const p = insUI.prev, bi = document.getElementById('bt-ins-importar');
    const out = { campos, botao: bt ? bt.textContent.trim() : '', alvo: alvoBt, ok: L.ok, n: L.n, tipo: insUI.tipo, tela: telaAtual,
      selects: document.querySelectorAll('#app select[data-erpsel^="gleba"]').length, inativo: !!bi && bi.classList.contains('acao-off'), falta: bi ? bi.getAttribute('data-falta') || '' : '', nativos: window.__nativos,
      texto: document.querySelector('#app').textContent.replace(/\s+/g, ' ') };
    /* o escritório liga as glebas (por id) — a pré-visualização vira o relatório da conferência */
    p.glebas.forEach((g, i) => { g.talhaoId = 't10' + (i + 1); }); erpRecalcular(p); ir('colar'); await new Promise(r => setTimeout(r, 120));
    const bi2 = document.getElementById('bt-ins-importar');
    out.depois = { rotulo: bi2 ? bi2.textContent.trim() : '', inativo: !!bi2 && bi2.classList.contains('acao-off'), resumo: p.resumo,
      grupos: [...document.querySelectorAll('#app details[data-erp-grupo]')].map(d => d.dataset.erpGrupo + (d.open ? ':aberto' : ':fechado')),
      texto: document.querySelector('#app').textContent.replace(/\s+/g, ' ') };
    return out;
  }, base);
  R.telas.push(await medirTela(page, 'Colar do WhatsApp › Conferir o relatório do Agro1', 'cadastros', { tipo: 'lista', niveis: 2 }));
  R.erpConf = await page.evaluate(async () => {
    window.__nativos = 0;
    const antesB = erpBaixas().length, antesBol = JSON.stringify(D.boletins);
    document.getElementById('bt-ins-importar').click(); await new Promise(r => setTimeout(r, 250));
    const out = { gravadas: erpBaixas().length - antesB, boletinsIguais: JSON.stringify(D.boletins) === antesBol, tela: telaAtual, nav: (insNav[insNav.length - 1] || {}).v, nivel: insNav.length,
      h1: (document.querySelector('#app .topo h1') || {}).textContent.replace(/\s+/g, ' ').trim(),
      grupos: [...document.querySelectorAll('#app details[data-erp-grupo]')].map(d => d.dataset.erpGrupo + (d.open ? ':aberto' : ':fechado')),
      itens: document.querySelectorAll('#app [data-erp-abrir]').length, campos: document.querySelectorAll('#app input:not(.cad-busca), #app select, #app textarea').length,
      alvo: Math.min(...[...document.querySelectorAll('#app [data-erp-abrir]')].map(b => b.getBoundingClientRect().height)),
      chipsAntes: document.querySelectorAll('#app [data-erp-res]').length, pastilha: planPastilhas().map(x => x.txt).find(x => /🔎/.test(x)) || '',
      texto: document.querySelector('#app').textContent.replace(/\s+/g, ' ') };
    const primeiro = document.querySelector('#app [data-erp-abrir]'); const id = primeiro.getAttribute('data-erp-abrir');
    const telaAntes = telaAtual, altura = document.documentElement.scrollHeight;
    primeiro.click(); await new Promise(r => setTimeout(r, 120));
    const chips = [...document.querySelectorAll('#app [data-erp-res^="' + id + '|"]')];
    out.aberto = { chips: chips.map(c => c.textContent.trim()), alvo: chips.length ? Math.min(...chips.map(c => c.getBoundingClientRect().height)) : 0, mesmaTela: telaAtual === telaAntes, modal: !!document.querySelector('dialog[open], .folha'),
      ladoALado: /Agro1\s*SETOR/.test(document.querySelector('[data-erp-item="' + id + '"]').textContent.replace(/\s+/g, ' ')) && /Boletim/.test(document.querySelector('[data-erp-item="' + id + '"]').textContent) };
    chips[0].click(); await new Promise(r => setTimeout(r, 120));
    out.resolvido = { abertos: erpAbertos().length, desfazer: !!document.querySelector('[data-erp-res="' + id + '|desfazer"]'), mesmaTela: telaAtual === telaAntes, nativos: window.__nativos, cresceu: document.documentElement.scrollHeight - altura };
    document.querySelector('[data-erp-res="' + id + '|desfazer"]').click(); await new Promise(r => setTimeout(r, 120));
    out.desfeito = { abertos: erpAbertos().length };
    return out;
  });
  R.telas.push(await medirTela(page, 'Colar do WhatsApp › Conferência Agro1 × Boletim', 'cadastros', { tipo: 'detalhe', niveis: 3 }));
  await page.evaluate(() => { insNav = [{ v: 'colar' }, { v: 'erp' }]; ir('colar'); }); await page.waitForTimeout(200);
  R.telas.push(await medirTela(page, 'Colar do WhatsApp › Conferência Agro1 × Boletim (lista)', 'cadastros', { tipo: 'lista', niveis: 2 }));
  /* o gerente e o painel de baixo NÃO recebem o dado do Agro1 — a medição deles continua a da v86 */
  await page.evaluate(() => { D.baixasErp = []; insMensagens().forEach(m => { m.criados = (m.criados || []).filter(c => c.tipo !== 'erp' && c.tipo !== 'erp_relato'); }); D.deparaAta = null; D.boletins = D.boletins.filter(b => !/^erp-b/.test(b.id)); salvarDados(); });
  /* painel da Diretoria: o cartão nasce recolhido */
  R.insPainel = await page.evaluate(async () => {
    sessao = { userId: 'u2', papel: 'proprietario', nome: 'Diretoria' }; ritualPuladoSessao = true; ir('painel');
    await new Promise(r => setTimeout(r, 200));
    const s = [...document.querySelectorAll('#app details.secao')].find(d => /Insumos/.test(d.querySelector('summary').textContent));
    if (!s) return { existe: false };
    const aberto = s.open; s.querySelector('summary').click();
    await new Promise(r => setTimeout(r, 120));
    const txt = s.textContent.replace(/\s+/g, ' ');
    return { existe: true, aberto, txt: txt.slice(0, 400), cobranca: /A cobrar do fornecedor/.test(txt),
      proibido: /não fez|não realizou|pendente|atrasad|faltou|esqueceu/i.test(txt) };
  });
  const estado = await page.evaluate(() => JSON.stringify(D));
  R.errosInsumos = erros.slice();
  await ctx.close();

  /* o gerente: cartão de chegada no topo do boletim e a seção de saldo fechada */
  const g = await novaPagina(browser, base, { codigo: CODIGOS.f23, chave: 'f23' },
    { userId: 'u1', papel: 'gerente', nome: 'Gerente — Vereda Romaria', atividade: 'CAFE', fazendaId: 'f23' });
  await g.page.evaluate(x => { D = JSON.parse(x); salvarDados(); }, estado);
  await g.page.evaluate(() => { rascunho = novoRascunho(); ir('form'); }); await g.page.waitForTimeout(300);
  R.telas.push(await medirTela(g.page, 'Boletim do gerente com chegada pendente (f23)', 'boletim', { tipo: 'detalhe', niveis: 1 }));
  R.insBoletim = await g.page.evaluate(async () => {
    const c = document.querySelector('#app [data-ins-cartao]');
    if (!c) return { existe: false };
    const bts = [...c.querySelectorAll('[data-ins-rec]')];
    const alvo = Math.min(...bts.map(b => b.getBoundingClientRect().height));
    const sec = [...document.querySelectorAll('#app details.secao')].find(d => /Insumos na fazenda/.test(d.textContent));
    const antes = telaAtual, altura = document.documentElement.scrollHeight;
    bts[0].click();
    await new Promise(r => setTimeout(r, 250));
    const depois = document.querySelector('#app [data-ins-cartao]');
    return { existe: true, botoes: bts.map(b => b.textContent.trim()), alvo: +alvo.toFixed(1),
      altura: +(c.getBoundingClientRect().height).toFixed(0), secaoFechada: !!sec && !sec.open,
      mesmaTela: telaAtual === antes, modal: !!document.querySelector('dialog[open], .folha'),
      nativos: window.__nativos, sumiu: !depois, recebido: insRecebimentos().length,
      texto: c.textContent.replace(/\s+/g, ' ').trim(),
      cresceu: document.documentElement.scrollHeight - altura };
  });
  R.errosInsumos.push(...g.erros);
  await g.ctx.close();

  /* v93: o gerente de Monte Carmelo — Café vê a aplicação relatada como pergunta no topo do boletim */
  const m = await novaPagina(browser, base, { codigo: CODIGOS.f14c, chave: 'f14c' },
    { userId: 'u1', papel: 'gerente', nome: 'Gerente — Monte Carmelo — Café', atividade: 'CAFE', fazendaId: 'f14c' });
  await m.page.evaluate(x => { D = JSON.parse(x); salvarDados(); }, estado);
  await m.page.evaluate(() => { rascunho = novoRascunho(); ir('form'); }); await m.page.waitForTimeout(300);
  R.telas.push(await medirTela(m.page, 'Boletim do gerente com aplicação relatada (f14c)', 'boletim', { tipo: 'detalhe', niveis: 1 }));
  R.aplicBoletim = await m.page.evaluate(async () => {
    const c = document.querySelector('#app [data-ins-relato]');
    if (!c) return { existe: false };
    const bts = [...c.querySelectorAll('[data-ins-aplic]')];
    const alvo = Math.min(...bts.map(b => b.getBoundingClientRect().height));
    const campos = c.querySelectorAll('input, textarea, select').length;
    const alturaCartao = +(c.getBoundingClientRect().height).toFixed(0);
    const antes = telaAtual, ativAntes = rascunho.atividades.length;
    window.__nativos = 0;
    bts[0].click();
    await new Promise(r => setTimeout(r, 250));
    const a = rascunho.atividades[0] || {};
    return { existe: true, botoes: bts.map(b => b.textContent.trim()), alvo: +alvo.toFixed(1), campos,
      altura: alturaCartao, texto: c.textContent.replace(/\s+/g, ' ').trim(),
      mesmaTela: telaAtual === antes, modal: !!document.querySelector('dialog[open], .folha'), nativos: window.__nativos,
      sumiu: !document.querySelector('#app [data-ins-relato]'), criou: rascunho.atividades.length - ativAntes,
      atividade: [a.tipo, a.talhaoId, a.receita, a.tanques, a.ltanque].join(' · '),
      editavel: !!document.querySelector('#app [data-ativ="' + a.id + '"] [data-troca-op]') };
  });
  R.errosInsumos.push(...m.erros);
  await m.ctx.close();
}

/* ---------- avaliação: transforma medidas em ✅/❌ ---------- */
function avaliar(R) {
  const itens = []; /* {grupo, nome, ok, detalhe} */
  const add = (grupo, nome, ok, detalhe) => itens.push({ grupo, nome, ok: !!ok, detalhe: detalhe || '' });
  const boletins = R.telas.filter(t => t.grupo === 'boletim');
  const cads = R.telas.filter(t => t.grupo === 'cadastros');

  /* 1. renderização a ≤ 400 px, sem erro e sem rolagem lateral */
  R.telas.forEach(t => add('1. Renderiza a ≤ 400 px', t.nome, t.largura <= VP.width && !(t.erros || []).length,
    t.largura > VP.width ? `rola de lado: ${t.largura} px de largura` : (t.erros || []).length ? 'erro de página: ' + t.erros[0] : `${t.largura} px`));

  /* 2. altura ao abrir */
  boletins.forEach(t => add('2. Altura ao abrir', t.nome + ' — nenhuma seção aberta por padrão', !t.secoesAbertas.length && !t.subsecoesAbertas,
    t.secoesAbertas.length ? 'abertas: ' + t.secoesAbertas.join(', ') : `${t.telas} telas de altura, tudo fechado`));
  cads.forEach(t => add('2. Altura ao abrir', `${t.nome} — ${t.telas} telas` + (t.temBusca ? ' (com busca)' : ''), t.telas <= ALVO_TELAS || t.temBusca,
    t.telas > ALVO_TELAS && !t.temBusca ? `acima de ${ALVO_TELAS} telas sem busca` : ''));
  R.telas.filter(t => t.grupo === 'diretoria' || t.grupo === 'gerente').forEach(t => add('2. Altura ao abrir', `${t.nome} — ${t.telas} telas` + (t.temBusca ? ' (com busca)' : ''), t.telas <= ALVO_TELAS || t.temBusca,
    t.telas > ALVO_TELAS ? (t.temBusca ? `acima de ${ALVO_TELAS} telas, mas com busca` : `acima de ${ALVO_TELAS} telas sem busca`) : ''));

  /* 3. seções de lançamento: só lista compacta + ＋ */
  boletins.forEach(t => (t.secoes || []).forEach(s => {
    const olhar = (sec, pref) => {
      if (!sec.ehLancamento) return;
      const ok = sec.camposVisiveis === 0 && sec.outrosBotoes.length === 0;
      add('3. Seção de lançamento ao abrir: só lista + ＋', `${t.nome.split(' — ')[0]} › ${pref}${sec.titulo}`, ok,
        ok ? sec.mais.join(' · ') : `${sec.camposVisiveis} campo(s) visíveis antes do ＋` + (sec.exemplosCampos.length ? ' (' + sec.exemplosCampos.join(', ') + ')' : '') + (sec.outrosBotoes.length ? '; botões extras: ' + sec.outrosBotoes.join(', ') : ''));
    };
    olhar(s, '');
    (s.subsecoes || []).forEach(sub => olhar(sub, s.titulo + ' › '));
    if ((s.subsecoes || []).length) add('3. Seção de lançamento ao abrir: só lista + ＋', `${t.nome.split(' — ')[0]} › ${s.titulo} — sem acordeão dentro de acordeão`, false, `${s.subsecoes.length} sub-acordeões dentro da seção`);
  }));

  /* 4. três passos após o ＋ */
  boletins.forEach(t => (t.cartoes || []).forEach(c => {
    if (c.erro) { add('4. Três passos após o ＋ (ONDE em chips, só ele)', `${t.nome.split(' — ')[0]} › ${c.botao}`, false, c.erro); return; }
    const soOnde = c.selects === 0 && c.inputs === 0 && c.chips > 0;
    add('4. Três passos após o ＋ (ONDE em chips, só ele)', `${t.nome.split(' — ')[0]} › ${c.botao}`, soOnde,
      soOnde ? `${c.chips} chips de ${c.primeiroRotulo || 'ONDE'}` : `aparecem de uma vez: ${c.selects} seletor(es), ${c.inputs} campo(s), ${c.chips} chip(s)` + (c.totalRotulos ? ` — ${c.totalRotulos} rótulos: ${c.rotulos.join(' / ')}${c.totalRotulos > c.rotulos.length ? '…' : ''}` : ''));
  }));

  /* 5. termos de outra atividade (a própria atividade serve de prova de que o detector enxerga) */
  boletins.forEach(t => {
    const propria = t.termosProprios ? ` (detector ativo: ${t.termosProprios} termos da própria atividade na tela)` : '';
    Object.entries(t.termosAlheios || {}).forEach(([atv, achados]) => {
      const rot = { CAFE: 'café', GRAOS: 'grãos', PECUARIA: 'pecuária', CONFINAMENTO: 'confinamento' }[atv];
      add('5. Zero termos de outra atividade', `${t.nome.split(' — ')[0]} — termos de ${rot}`, !achados.length, achados.length ? achados.join(', ') : 'nenhum' + propria);
    });
  });

  /* 6. listas > 12 com busca; detalhe com ação principal visível; níveis; cabeçalho; blocos fechados */
  cads.forEach(t => {
    if (t.tipo === 'lista') add('6a. Lista > 12 itens tem busca', `${t.nome} — ${t.itensLista} itens`, t.itensLista <= LISTA_MAX_SEM_BUSCA || t.temBusca, t.itensLista > LISTA_MAX_SEM_BUSCA && !t.temBusca ? 'sem busca' : (t.temBusca ? 'com busca' : ''));
    if (t.acaoPrincipal !== null) add('6b. Ação principal visível sem rolar', `${t.nome} — "${t.acaoPrincipal}"`, t.acaoVisivel, t.acaoVisivel ? 'fixa no rodapé' : 'fora da tela ao abrir');
    else if (t.tipo === 'detalhe') add('6b. Ação principal visível sem rolar', `${t.nome}`, !t.temForm, t.temForm ? 'formulário sem botão principal fixo no rodapé' : 'tela só de leitura (ações em Zona de cuidado / Mais opções)');
    add('6c. Menu → lista → detalhe (máx. 3 níveis)', `${t.nome} — nível ${t.niveis}`, t.niveis <= 3, '');
    add('6d. Cabeçalho fixo com voltar', t.nome, t.topoFixo && (t.temVoltar || t.niveis === 1), !t.topoFixo ? 'cabeçalho não é fixo' : (!t.temVoltar && t.niveis > 1 ? 'sem "‹ Voltar"' : ''));
    add('6e. "Mais opções" e "Zona de cuidado" fechados ao abrir', t.nome, !t.blocosAbertos.length, t.blocosAbertos.length ? 'abertos: ' + t.blocosAbertos.join(', ') : '');
  });
  boletins.forEach(t => add('6b. Ação principal visível sem rolar', `${t.nome} — "${t.acaoPrincipal || '—'}"`, t.acaoVisivel === true, t.acaoVisivel ? 'fixa no rodapé' : 'fora da tela ao abrir'));

  /* 7. padrão visual */
  const porGrupo = {};
  R.telas.forEach(t => { const g = porGrupo[t.grupo] = porGrupo[t.grupo] || { raio: new Set(), sombra: new Set(), gradiente: new Set(), toque: new Set() }; ['raio', 'sombra', 'gradiente', 'toque'].forEach(k => t.visual[k].forEach(x => g[k].add(x))); });
  const rotG = { gerente: 'Gerente (casa)', boletim: 'Boletim (café, grãos, pecuária, pós)', diretoria: 'Diretoria', cadastros: 'Cadastros / Escritório' };
  Object.entries(porGrupo).forEach(([g, v]) => {
    const ex = s => [...s].slice(0, 4).join('; ') + (s.size > 4 ? ` … (+${s.size - 4})` : '');
    add('7. Padrão visual — sem gradiente', rotG[g], !v.gradiente.size, v.gradiente.size ? ex(v.gradiente) : '');
    add('7. Padrão visual — sem sombra', rotG[g], !v.sombra.size, v.sombra.size ? ex(v.sombra) : '');
    add('7. Padrão visual — sem canto arredondado', rotG[g], !v.raio.size, v.raio.size ? ex(v.raio) : '');
    add('7. Padrão visual — toque ≥ 44 px', rotG[g], !v.toque.size, v.toque.size ? ex(v.toque) : '');
  });
  /* 8. texto longo em lista (v68) */
  R.telas.filter(t => t.textoLongo).forEach(t => {
    const g = '8. Texto longo em lista: colapsado, copiar sem expandir, folha de leitura', x = t.textoLongo, L = x.longo || {}, C = x.curto || {}, F = t.folha, nome = t.nome.split(' — ')[0] + ' › Relatório narrativo';
    add(g, `${nome} — cartão nasce colapsado (prévia de 3 linhas)`, x.cartoes >= 1 && L.linhas === 3 && L.cortado, `${x.cartoes} cartão(ões); prévia com ${L.linhas} linhas${L.cortado ? ', com reticências' : ', sem reticências'}`);
    add(g, `${nome} — cartão colapsado cabe em menos de uma tela`, L.cabe, `${L.altura} px de ${VP.height}`);
    add(g, `${nome} — bloco "Números" visível sem rolar, abaixo do texto`, x.numerosVisivel, x.numerosTopo === null ? 'sem bloco Números' : `topo a ${x.numerosTopo} px`);
    add(g, `${nome} — copiar visível no cartão colapsado e copia o texto integral`, L.copiarVisivel && L.copiaIntegral, `${L.copiarVisivel ? 'botão visível' : 'botão ausente'}; ${L.copiaIntegral ? 'texto integral' : 'texto diferente da linha'}`);
    add(g, `${nome} — prévia corta por linha inteira, nunca no meio da palavra`, L.corteInteiro === true && !L.gradiente, `…${(L.ultimo || '').trim()}${L.gradiente ? ' (fade em gradiente)' : ''}`);
    add(g, `${nome} — texto curto sem "ler texto completo" e sem reticências`, C.altura > 0 && !C.lerVisivel && !C.cortado, `${C.linhas} linha(s); ler ${C.lerVisivel ? 'visível' : 'oculto'}; ${C.cortado ? 'com' : 'sem'} reticências`);
    add(g, `${nome} — origem compacta "robô-redator · dd/mm hh:mm" no cartão; aviso só no badge`, /^robô-redator · \d\d\/\d\d \d\d:\d\d$/.test(L.origem) && !x.rodape && /revisar antes de enviar/.test(L.tag), `"${L.origem}"${x.rodape ? '; ainda há "Confira e ajuste antes de mandar"' : ''}`);
    add(g, `${nome} — "N unidades · todas para conferir" quando os números coincidem`, x.todas, x.todas ? '' : 'texto não encontrado');
    add(g, `${nome} — "ler texto completo" abre folha de tela cheia (não expande na lista)`, !!F && F.bodyTravado, F ? (F.bodyTravado ? 'folha aberta, lista travada por baixo' : 'folha aberta sem travar a lista') : 'folha não abriu');
    add(g, `${nome} — folha: cabeçalho fixo com Fechar e ação principal visível sem rolar`, !!F && F.topoFixo && F.temVoltar && F.acaoVisivel, F ? `${F.topoFixo ? 'cabeçalho fixo' : 'cabeçalho solto'}; "${F.acao}" ${F.acaoVisivel ? 'no rodapé' : 'fora da tela'}` : '');
    add(g, `${nome} — folha: texto completo, badge e origem completa`, !!F && F.texto.length > 400 && /revisar antes de enviar/.test(F.tag) && /^Redigido no Supabase por .+ em \d\d\/\d\d, \d\d:\d\d/.test(F.origem), F ? `${F.texto.length} caracteres; "${F.origem}"` : '');
    add(g, `${nome} — folha: padrão visual (sem gradiente, sem sombra, sem canto, toque ≥ 44 px)`, !!F && !F.visual.gradiente.length && !F.visual.sombra.length && !F.visual.raio.length && !F.visual.toque.length, F ? ['gradiente', 'sombra', 'raio', 'toque'].filter(k => F.visual[k].length).map(k => k + ': ' + F.visual[k].slice(0, 3).join('; ')).join(' | ') : '');
    add(g, `${nome} — ao fechar a folha volta à posição de rolagem anterior`, !!t.depois && !t.depois.folha && !t.depois.travado && t.depois.y === t.antesY, t.depois ? `antes ${t.antesY} px, depois ${t.depois.y} px${t.depois.travado ? '; corpo continua travado' : ''}` : '');
  });
  /* 9. ação desabilitada por perfil (v71) */
  {
    const g = '9. Ação desabilitada por perfil: cinza neutro, explica ao toque, nunca mais da metade';
    R.telas.filter(t => t.acoesOffForm !== undefined).forEach(t => add(g, `${t.nome} — nenhuma ação desabilitada na tela de apontamento`, t.acoesOffForm === 0, `${t.acoesOffForm} encontrada(s)`));
    R.telas.filter(t => t.acoesOff).forEach(t => {
      const x = t.acoesOff, it = x.itens, rot = it.map(i => `"${i.rotulo}"`).join(', ');
      add(g, `${t.nome} — ação de outro papel aparece desabilitada, com aria-disabled e sem id/data de ação`, it.length > 0 && it.every(i => i.ariaDisabled && !i.temAcao && /—/.test(i.ariaLabel)), it.length ? `${rot}; aria-label ${it.map(i => `"${i.ariaLabel}"`).join(', ')}` : 'nenhuma');
      add(g, `${t.nome} — cinza neutro: sem vermelho, borda tracejada, sem cadeado/ícone`, it.length > 0 && it.every(i => !i.vermelho && i.estilo === 'dashed' && !i.icone), it.map(i => i.cores).join(' ; '));
      add(g, `${t.nome} — toque mostra quem executa, sem modal, sem alert e sem mudar de tela`, it.length > 0 && it.every(i => i.mostrou && !i.modal) && !x.alertas && x.mesmaTela, it.map(i => `"${i.nota}"`).join(', ') + (x.alertas ? `; ${x.alertas} alert` : '') + (x.mesmaTela ? '' : '; a tela mudou'));
      add(g, `${t.nome} — texto nomeia o papel ("Ação do/da …"), sem "sem permissão / acesso negado / bloqueado"`, it.length > 0 && it.every(i => /^Ação d[oa] /.test(i.nota) && !i.proibido), it.map(i => `"${i.nota}"`).join(', '));
      add(g, `${t.nome} — no máximo metade das ações da linha desabilitada`, it.length > 0 && it.length * 2 <= x.total, `${it.length} de ${x.total} botões`);
    });
  }
  /* 10. decisão e confirmação (v72) */
  {
    const g = '10. Decisão e confirmação: validação silenciosa, diálogo único, sem confirm/alert nativo';
    R.telas.filter(t => t.nativos !== undefined).forEach(t => add(g, `${t.nome.split(' — ')[0]} — nenhum confirm()/alert()/prompt() nativo disparou no cenário`, t.nativos === 0, `${t.nativos} chamada(s)`));
    R.telas.filter(t => t.decisao && t.decisao.existe).forEach(t => {
      const x = t.decisao, nome = t.nome;
      add(g, `${nome} — botão de avanço nasce inativo no formulário vazio, com o visual do botão de perfil (cinza, tracejado, aria-disabled)`, x.inativo && x.estilo === 'dashed' && !x.vermelho && !x.icone, `${x.inativo ? 'inativo' : 'ativo'}; borda ${x.estilo}${x.vermelho ? '; vermelho' : ''}`);
      add(g, `${nome} — toque no botão inativo mostra o que falta (próxima ação), sem acusar, sem alert e sem sair da tela`, x.mostrou && !x.proibido && x.mesmaTela && x.nativos === 0, `"${x.nota}"${x.proibido ? ' (termo proibido)' : ''}${x.mesmaTela ? '' : '; a tela mudou'}${x.nativos ? '; ' + x.nativos + ' nativo(s)' : ''}`);
      add(g, `${nome} — satisfeita a pré-condição, o botão ativa no lugar, sem redesenhar a tela`, !!x.depois && x.depois.ativo && x.depois.noLugar, x.depois ? `${x.depois.ativo ? 'ativo' : 'ainda inativo'}${x.depois.noLugar ? ', mesmo elemento' : ', elemento redesenhado'}` : 'botão sumiu');
      if (x.dialogo !== undefined) {
        const d = x.dialogo;
        add(g, `${nome} — "Descartar" abre o diálogo único: dois botões, nenhum campo, role alertdialog`, !!d && d.botoes === 2 && d.campos === 0 && d.papel === 'alertdialog' && d.modal === 'true', d ? `${d.botoes} botões, ${d.campos} campo(s), role ${d.papel}` : 'diálogo não abriu');
        add(g, `${nome} — pergunta termina em "?", sem "tem certeza", emoji ou exclamação, sem produto/dose/custo`, !!d && d.terminaInterrogacao && !d.temCerteza && !d.produto, d ? `"${d.pergunta}"` : '');
        add(g, `${nome} — afirmativa com verbo e objeto (≤ 3 palavras, nunca Sim/OK/Confirmar); negativa "Cancelar"/"Voltar"/"Revisar"`, !!d && !d.simGenerico && d.simPalavras >= 2 && d.simPalavras <= 3 && /^(Cancelar|Voltar|Revisar)$/.test(d.nao), d ? `"${d.nao}" · "${d.sim}"` : '');
        add(g, `${nome} — ação destrutiva sem destaque: nenhum dos dois botões em verde`, !!d && !d.simDestaque && !d.naoDestaque, d ? `sim ${d.simDestaque ? 'verde' : 'neutro'}, cancelar ${d.naoDestaque ? 'verde' : 'neutro'}` : '');
        add(g, `${nome} — "Cancelar" fecha o diálogo e mantém a tela`, !!x.fechou && !x.fechou.aberto && x.fechou.tela === 'form', x.fechou ? `${x.fechou.aberto ? 'ainda aberto' : 'fechado'}; tela ${x.fechou.tela}` : '');
      }
    });
  }
  /* 11. régua de 7 dias (v73) */
  {
    const g = '11. Régua de 7 dias: sete células fixas, pt-BR, hoje marcado, toque sem seletor nativo, vazio nomeia o dia';
    R.telas.filter(t => t.regua).forEach(t => {
      const r = t.regua, nome = t.nome;
      add(g, `${nome} — régua presente com 7 células, sem rolar de lado, cada uma ≥ ${TOQUE_MIN} px`, r.existe && r.n === 7 && r.scrollW <= VP.width && r.minW >= TOQUE_MIN && r.minH >= TOQUE_MIN, r.existe ? `${r.n} células de ${r.minW.toFixed(1)} × ${r.minH} px; ${r.larguraRegua} px em ${r.scrollW} px` : 'sem régua');
      if (!r.existe) return;
      add(g, `${nome} — dias em português (seg…dom), do mais recente à esquerda, nenhum dia futuro`, r.diasPt && r.decrescente && r.futuros === 0, `${r.rotulos}; ${r.futuros} futuro(s)`);
      add(g, `${nome} — hoje selecionado ao abrir, marcado (barra) e aria-pressed coerente`, r.hojeSelecionado && r.hojeMarcado && r.ariaPressed, `selecionado ${r.ordem[0]}`);
      add(g, `${nome} — toque em ontem troca o dia sem teclado nem seletor nativo, sem sair da tela; hoje continua marcado`, !!r.depois && r.depois.on === r.ordem[1] && r.depois.hojeAindaMarcado && r.depois.hojeBarra === '3px' && !r.depois.temInputDate && r.depois.foco !== 'INPUT' && r.depois.tela === 'casa' && r.depois.nativos === 0 && r.voltou, r.depois ? `escolhido ${r.depois.on}; tela ${r.depois.tela}; ${r.depois.nativos} nativo(s); volta a hoje ${r.voltou ? 'ok' : 'falhou'}` : '');
      add(g, `${nome} — dia sem registro cai no vazio da função única: nomeia unidade e dia, sem termo proibido`, !!r.depois && r.depois.nomeiaDia && !r.depois.proibido && /^Sem /.test(r.depois.texto), r.depois ? `"${r.depois.texto.slice(0, 90)}"` : '');
      add(g, `${nome} — cabeçalho contextual + régua abaixo de 25 % da altura útil; nenhum input type=date`, r.pct <= 25 && r.inputsDate === 0, `${r.conjunto} px = ${r.pct} % de ${VP.height} px; ${r.inputsDate} input date`);
    });
  }
  /* 12. chips removíveis da multi-seleção (v74) */
  {
    const g = '12. Chips removíveis: vazio sem área, contador + chips, × de 44 px remove na hora, quebra sem rolar, +K expande';
    R.telas.filter(t => t.selApontamento).forEach(t => add(g, `${t.nome} — nenhum chip removível dentro do cartão de apontamento em 3 passos`, t.selApontamento.caixas === 0 && t.selApontamento.escolhidos === 2, `${t.selApontamento.escolhidos} problema(s) escolhido(s) no pivô; ${t.selApontamento.caixas} contêiner(es) na tela`));
    R.telas.filter(t => t.selecoes).forEach(t => {
      const tela = t.nome.split(' — ')[0];
      if (!t.selecoes.length) { add(g, `${tela} — sem multi-seleção fora do apontamento: nada a medir`, true, t.selApontamento ? 'a única multi-seleção (problemas do pivô) mora no cartão de apontamento' : 'pecuária escolhe um valor por campo'); return; }
      t.selecoes.forEach(s => {
        const nome = `${tela} › ${s.nome}`;
        if (!s.existe) { add(g, `${nome} — componente presente`, false, 'sem .sel-box'); return; }
        const A = s.antes, D = s.depois, F = s.fim, X = s.removeu, k = s.k, vis = Math.min(k, 6);
        add(g, `${nome} — seleção vazia não desenha nada (nem contador zerado, nem área reservada)`, A.vazio && A.altura === 0 && A.display === 'none', `${A.altura} px; display ${A.display}`);
        add(g, `${nome} — contador "${k} … selecionad…" e um chip por item, rótulo + × à direita`, new RegExp('^' + k + ' .*selecionad[oa]s?$').test(D.cont) && D.n === vis && D.aria.every(a => /^Remover .+/.test(a)), `"${D.cont}"; ${D.n} chip(s): ${D.chips.slice(0, 4).join(', ')}${D.n > 4 ? ' …' : ''}`);
        add(g, `${nome} — × com 44 × 44 px, rótulo acessível "Remover <nome>", sem vermelho`, D.xMin >= TOQUE_MIN && D.aria.length === D.n && !D.vermelho, `× ${D.xMin} px; aria "${D.aria[0] || ''}"`);
        add(g, `${nome} — quebra em linhas, sem rolar de lado; sem sombra nem gradiente`, D.wrap === 'wrap' && !D.rolaLado && D.scrollW <= VP.width && !D.sombra && !D.gradiente, `${D.linhas} linha(s); página ${D.scrollW} px de largura`);
        if (k > 6) add(g, `${nome} — mais de 6 itens: 6 chips + "+${k - 6}", que expande para todos`, D.mais === '+' + (k - 6) && !!s.expandido && s.expandido.n === k && !s.expandido.mais, `"${D.mais}" → ${s.expandido ? s.expandido.n : '?'} chips`);
        else add(g, `${nome} — até 6 itens: todos os chips, sem "+K"`, D.mais === null, D.mais ? `"${D.mais}"` : '');
        add(g, `${nome} — toque no corpo do chip não faz nada`, s.corpo.n === D.n && s.corpo.cont === D.cont && s.corpoTela === s.tela, `${s.corpo.n} chip(s) depois; tela ${s.corpoTela}`);
        add(g, `${nome} — × remove na hora: sem confirmação, sem nativo, sem sair da tela; a opção apaga`, X.est.n === k - 1 && X.opcaoOn === false && X.nativos === 0 && X.tela === s.tela, `${X.est.n} chip(s); "${X.est.cont}"; opção ${X.opcaoOn ? 'ainda acesa' : 'apagada'}; ${X.nativos} nativo(s); tela ${X.tela}`);
        add(g, `${nome} — remover o último volta ao vazio (estado válido, nenhum aviso)`, F.vazio && F.altura === 0 && s.nativos === 0 && s.fimTela === s.tela, `${F.altura} px; ${s.nativos} nativo(s)`);
      });
    });
  }
  /* 13. planejamento do dia seguinte × executado (v75) */
  {
    const g = '13. Plano do dia: faixa de 3 linhas, status automático, folha "Amanhã" em 3 passos, motivo sem bloquear';
    (R.planos || []).forEach(P => {
      const nome = P.nome;
      add(g, `${nome} — sem plano, nem linha na casa nem faixa no boletim (unidade sem plano não mostra nada)`,
        !P.semPlano.linha && !P.semPlano.faixa, `linha ${P.semPlano.linha}; faixa ${P.semPlano.faixa}`);
      add(g, `${nome} — linha única na casa, em tom de espelho e sem termo proibido`,
        P.casa.existe && /^📋 Plano de /.test(P.casa.texto) && !PLANO_PROIBIDO.test(P.casa.texto), `"${P.casa.texto.slice(0, 90)}"`);
      const F = P.faixa, F3 = P.faixa360;
      add(g, `${nome} — faixa no topo do boletim com as linhas planejadas (até 3), sem campo de digitação`,
        F.existe && F.itens === 3 && F.itens <= 3 && F.inputs === 0 && F.ajustar, F.existe ? `${F.itens} linha(s); ${F.inputs} campo(s)` : 'sem faixa');
      add(g, `${nome} — a 360 px cada linha do plano ocupa UMA linha visual, no máximo 3, sem rolar de lado`,
        F3.existe && F3.itens <= 3 && F3.linhas === F3.itens && F3.scrollW <= 360, F3.existe ? `${F3.itens} item(ns) em ${F3.linhas} linha(s) visuais; página ${F3.scrollW} px; faixa ${F3.altura} px = ${F3.pct} %` : '');
      add(g, `${nome} — caixinha de status começa em ⚪ e vira ✅ sozinha quando o registro entra, sem redesenhar`,
        F.conta === '0 de 3 ✅' && F.status.every(x => x === 'não feito') && P.depoisLancamento.conta === '1 de 3 ✅' && P.depoisLancamento.status[0] === 'feito',
        `ao abrir "${F.conta}" → depois de 1 lançamento "${P.depoisLancamento.conta}"`);
      add(g, `${nome} — status relata REGISTRO: sem "não fez", "pendente", "atrasado", "faltou", "esqueceu"`,
        !PLANO_PROIBIDO.test(F.texto), F.texto.slice(0, 110));
      const H = P.folha;
      add(g, `${nome} — a folha "Amanhã" abre depois do cinto de segurança, sem sair do formulário e sem nativo`,
        H.existe && H.titulo === '📋 Amanhã' && H.tela === 'form' && H.nativos === 0 && H.corpoTravado, H.existe ? `título "${H.titulo}"; tela ${H.tela}; ${H.nativos} nativo(s)` : 'não abriu');
      if (!H.existe) return;
      add(g, `${nome} — pulável com um toque: dois botões no rodapé, com verbo, e "Pular" entre eles`,
        H.rodape.length === 2 && H.pular && /^(Pular|Voltar)$/.test(H.rodape[0]) && /^Salvar plano$/.test(H.rodape[1]), H.rodape.join(' · '));
      add(g, `${nome} — nada de régua, chip removível, ação por perfil, botão de avanço, badge ou seletor de data na folha`,
        H.regua === 0 && H.selBox === 0 && H.acaoOff === 0 && H.falta === 0 && H.badge === 0 && H.dataDate === 0,
        `régua ${H.regua} · sel-box ${H.selBox} · acao-off ${H.acaoOff} · data-falta ${H.falta} · badge ${H.badge} · input date ${H.dataDate}`);
      if (P.chuva) add(g, `${nome} — dia impedido pelo clima declarado não pergunta motivo (o desvio já é "clima")`,
        H.motivos.length === 0, `${H.motivos.length} chip(s) de motivo`);
      else add(g, `${nome} — com ⚪/◐ pergunta o motivo UMA vez, por chips, sem campo aberto por padrão`,
        H.motivos.length === 6 && !H.motivoTxt && H.motivos[0] === 'Choveu', `${H.motivos.length} chip(s): ${H.motivos.join(' · ')}`);
      const p1 = P.passo1, p2 = P.passo2, p3 = P.passo3;
      add(g, `${nome} — 1º passo depois do ＋: só os chips do ONDE, nenhum campo e nenhum seletor`,
        !!p1 && p1.chips > 0 && p1.campos === 0 && p1.seletores === 0 && p1.rotulos.length === 1, p1 ? `${p1.chips} chip(s), ${p1.campos} campo(s), ${p1.seletores} seletor(es) — rótulo: ${p1.rotulos.join(' / ')}` : 'sem ＋');
      add(g, `${nome} — 2º passo só depois do ONDE: chips do O QUÊ, ainda sem campo`,
        !!p2 && p2.rotulos.length === 2 && p2.campos === 0 && p2.chips > p1.chips, p2 ? `rótulos: ${p2.rotulos.join(' / ')}; ${p2.campos} campo(s)` : '');
      add(g, `${nome} — 3º passo só depois do O QUÊ: um campo (pessoas previstas) e a ação de adicionar`,
        !!p3 && p3.rotulos.length === 3 && p3.campos === 1 && p3.ok, p3 ? `rótulos: ${p3.rotulos.join(' / ')}; ${p3.campos} campo(s)` : '');
      add(g, `${nome} — depois de adicionar, a linha fica compacta e o cartão de lançamento fecha`,
        !!P.compacto && P.compacto.novo === null && P.compacto.itens.length === 1, P.compacto ? `${P.compacto.itens.length} linha(s): "${P.compacto.itens[0] || ''}"` : '');
      const Z = P.fim;
      add(g, `${nome} — salvar fecha a folha, devolve o corpo e envia o boletim (nunca bloqueia)`,
        !Z.folha && !Z.corpoTravado && Z.enviado && Z.tela === 'casa' && Z.nativos === 0, `tela ${Z.tela}; enviado ${Z.enviado}; ${Z.nativos} nativo(s)`);
      add(g, `${nome} — o plano de hoje fecha DENTRO do boletim, com status calculado (nada digitado)`,
        !!Z.plano && Z.plano.itens.length === 3 && Z.plano.itens[0].status === 'feito' && Z.plano.itens.filter(i => i.status === 'nao_feito').length === 2,
        Z.plano ? Z.plano.itens.map(i => i.status).join(' · ') : 'sem b.plano');
      add(g, P.chuva ? `${nome} — desvio de dia de chuva entra como "clima", nunca como evitável` : `${nome} — motivo respondido fica gravado; sem resposta grava "não informado" e não bloqueia`,
        P.chuva ? !!(Z.plano && Z.plano.motivo && Z.plano.motivo.id === 'clima' && Z.plano.clima.impedido)
                : !!(Z.plano && Z.plano.motivo && Z.plano.motivo.id === ''),
        Z.plano ? `motivo ${JSON.stringify(Z.plano.motivo)}; impedido ${Z.plano.clima.impedido}` : '');
      add(g, `${nome} — o plano de amanhã fica guardado para o dia seguinte`,
        Z.amanha.length === 1 && Z.amanha[0].n === 1, JSON.stringify(Z.amanha));
      add(g, `${nome} — a aderência não entra no resumo do WhatsApp fora de sexta`,
        (new Date().getDay() === 5) ? Z.zapPlano.length === 1 : Z.zapPlano.length === 0, `${Z.zapPlano.length} linha(s) 📋 Plano (hoje é dia ${new Date().getDay()})`);
      add(g, `${nome} — nenhum erro de página no cenário do plano`, !P.erros.length, P.erros[0] || 'sem erro');
      Object.keys(P.termosAlheios || {}).forEach(o => add(g, `${nome} — zero termos de ${o.toLowerCase()} na faixa e na folha`,
        !P.termosAlheios[o].length, P.termosAlheios[o].length ? P.termosAlheios[o].join(', ') : `nenhum (detector ativo: ${P.termosProprios} termo(s) da própria atividade)`));
    });
    /* cartão da Diretoria */
    if (R.planoPainel) {
      const C = R.planoPainel;
      add(g, 'Diretoria — cartão "📋 Planejado × Executado" lista as unidades e a aderência abre na tela da unidade', C.existe && C.unidades.length === 2 && /aderência/.test(C.texto) && !!C.un && /em 7 dias/.test(C.un.texto) && /em 30 dias/.test(C.un.texto), `${C.unidades.length} unidade(s): ${C.unidades.join(', ')}`);
      add(g, 'Diretoria — ordem por unidades com mais desvios evitáveis (apoio, não ranking de gerente)', C.ordemOk && !!C.un && /desvios evitáveis/.test(C.un.texto) && !/pior|ranking|gerente [A-Z]/.test(C.texto), C.unidades.join(' → '));
      add(g, 'Diretoria — desvio de dia de chuva conta como clima, não como evitável', C.evitaveis === 1 && C.clima === 1, `evitáveis ${C.evitaveis} · clima ${C.clima}`);
      add(g, 'Diretoria — sem plano no período, o vazio nomeia o recorte pela função única', /^Sem plano do dia registrado/.test(C.vazio) && !PLANO_PROIBIDO.test(C.vazio), `"${C.vazio.slice(0, 100)}"`);
      add(g, 'Diretoria — o cartão não mostra um gerente para outro (nenhum nome de pessoa)', !C.nomes, C.nomes ? 'achou nome de pessoa' : 'só nome de unidade');
    }
  }
  /* agrupa por item, mantendo a ordem de chegada dentro de cada um */
  /* 14. Planejamento (v77): ação em um toque, no lugar; faixa de 3 linhas; travada nunca vermelha */
  {
    const G = '14. Planejamento: um toque, no lugar, sem cobrar o campo';
    const P = R.planejamento || {}, F = R.faixaTarefas || {};
    add(G, 'Área Planejamento — "⋯" abre a ação rápida no lugar, sem tela nova e sem modal',
      P.mesmaTela && P.acoes && P.acoes.length >= 4 && !P.modal, (P.acoes || []).join(' · ') || 'não abriu');
    add(G, 'Área Planejamento — um toque muda o status (alvo ≥ 44 px, nenhum diálogo nativo)',
      P.para === P.esperado && P.alvo >= TOQUE_MIN && P.nativos === 0,
      `${P.de} → ${P.para}; alvo ${P.alvo} px; ${P.nativos} nativo(s)`);
    add(G, 'Área Planejamento — travada por chuva e por terceiro ficam ⏸️ (nunca vermelho)',
      P.farolClima === 'cinza' && (!P.farolTerceiro || P.farolTerceiro === 'cinza'),
      `clima: ${P.farolClima || '—'}; terceiro: ${P.farolTerceiro || '—'}`);
    add(G, 'Nenhuma pastilha aparece sem pendência', P.pastilhasSemPendencia === 0, (P.pastilhasSemPendencia || 0) + ' pastilha(s)');
    add(G, 'Gerente — faixa "Tarefas da reunião" com no máximo 3 linhas a 360 px',
      F.existe && F.itens >= 1 && F.itens <= 3 && F.linhas === F.itens && F.scrollW <= 360,
      F.existe ? `${F.itens} item(ns) em ${F.linhas} linha(s); página ${F.scrollW} px; faixa ${F.altura} px` : 'faixa não apareceu');
    add(G, 'Gerente — alvo de toque da linha ≥ 44 px e "＋N tarefas" para o resto', F.alvo >= TOQUE_MIN && (F.mais || F.itens < 3), `alvo ${F.alvo} px`);
    const ordem = { '🔴': 0, '🟡': 1, '⏸️': 2, '🟢': 3 };
    const seq = (F.farois || []).map(x => ordem[x]);
    add(G, 'Gerente — ordem 🔴 → 🟡 → ⏸️ → 🟢', seq.length > 0 && seq.every((x, i) => i === 0 || seq[i - 1] <= x), (F.farois || []).join(' '));
    /* "ATRASADO" é permitido de propósito: é o rótulo do PRAZO vencido, exigido na tarefa da v77 e
       documentado em CLAUDE.md, c15 — descreve a data, nunca a pessoa. Cobrança é que não entra. */
    add(G, 'Gerente — faixa sem termo de cobrança ("não fez", "pendente", "faltou", "esqueceu")',
      F.texto !== undefined && !/não fez|não realizou|pendente|atrasad[oa]s? há|faltou|esqueceu/i.test(F.texto), (F.texto || '').slice(0, 100));
    add(G, 'Gerente — um toque abre a folha e outro muda o status, sem digitar e sem nativo',
      F.folha && F.campos === 0 && F.mudou && F.tela === 'casa' && F.nativos === 0,
      `${F.campos} campo(s) de digitação; tela ${F.tela}; ${F.nativos} nativo(s)`);
    /* v78: planejado × executado × restante, rastreabilidade e executado fora do plano */
    const T = R.trio || {}, F2 = R.foraPlano || {}, V = R.vinculo || {};
    add(G, 'Área Planejamento — três números na tarefa (planejado · executado · restante) com barra',
      (T.cel || []).length === 3 && /planejado/.test((T.cel || [])[0] || '') && /executado/.test((T.cel || [])[1] || '')
      && /restante/.test((T.cel || [])[2] || '') && /%$/.test(T.barra || ''), (T.cel || []).join(' · ') + ' · barra ' + (T.barra || '—'));
    add(G, 'Área Planejamento — tocar em "executado" lista os lançamentos no lugar (alvo ≥ 44 px, sem modal)',
      T.linhas > 0 && T.alvo >= TOQUE_MIN && T.mesmaTela && !T.modal && T.nativos === 0 && T.scrollW <= VP.width,
      `${T.linhas} lançamento(s); alvo ${T.alvo} px; página ${T.scrollW} px`);
    add(G, 'Rastreabilidade — cada linha traz data, local, quem lançou e a área',
      /\d{2}\/\d{2}/.test(T.texto || '') && /ha/.test(T.texto || ''), (T.texto || '').slice(0, 120));
    add(G, 'Executado fora do plano — o lançamento sem tarefa casada aparece por unidade',
      F2.fora >= 1 && F2.naTela && (F2.ops || []).length > 0, `${F2.fora} de ${F2.total} lançamentos (${F2.pct}%) · ${(F2.ops || []).join(', ')}`);
    add(G, 'Executado fora do plano — texto sem cobrança e com o aviso de que não é cobrança',
      F2.cobranca === false && F2.avisa === true, F2.cobranca ? 'termo de cobrança na tela' : 'sem termo de cobrança');
    add(G, 'Gerente — folha com os três números e a rastreabilidade, ainda sem nenhum campo de digitação',
      (F.trio || []).length === 3 && F.rastreio > 0 && F.camposDepois === 0,
      (F.trio || []).join(' · ') + ' · ' + F.rastreio + ' lançamento(s) · ' + F.camposDepois + ' campo(s)');
    add(G, 'Gerente — o lançamento do boletim mostra que abateu a tarefa (📋), como etiqueta e não como botão',
      V.existe && /^📋 abate:/.test(V.texto || '') && V.botao === false, V.texto || 'sem etiqueta');
    /* v90: o quadro do escritório — segundo formato da mesma colagem, conciliado antes de gravar */
    const Q = R.quadro || {};
    add(G, 'Conferir o quadro — "❓ Confirmar se é a mesma tarefa" com três chips por pergunta e nenhum campo de digitação',
      Q.perguntas >= 1 && (Q.chips || []).every(c => c.join('·') === 'É a mesma·São diferentes·Decidir depois') && Q.campos === 0 && Q.alvo >= TOQUE_MIN,
      `${Q.perguntas || 0} pergunta(s) · ${Q.campos || 0} campo(s) · alvo ${Q.alvo || 0} px`);
    add(G, 'Conferir o quadro — Gravar nasce inativo dizendo a próxima ação, e nada é gravado antes da resposta',
      Q.inativo && /Responda as \d+ pergunta/.test(Q.falta || '') && Q.gravouAntes === false, `"${Q.falta || ''}"`);
    add(G, 'Conferir o quadro — respondidas as perguntas, o Gravar ativa no lugar, sem nativo e sem sair da tela',
      Q.ativou && Q.mesmaTela && Q.nativos === 0, `${Q.nativos || 0} nativo(s); tela ${Q.mesmaTela ? 'a mesma' : 'trocou'}`);
    add(G, 'Conferir o quadro — grupos contáveis (Atualiza · Sem mudança · Criar · Só na ata) e a soma fecha com as células preenchidas',
      (Q.grupos || []).some(g => /^Criar · \d+/.test(g)) && (Q.grupos || []).some(g => /^Só na ata · \d+/.test(g)) && Q.soma === Q.preenchidas && Q.preenchidas + Q.vazias === Q.total,
      `${(Q.grupos || []).join(' · ')} · ${Q.soma}/${Q.preenchidas} · ${Q.preenchidas}+${Q.vazias}=${Q.total}`);
    add(G, 'Conferir o quadro — sem termo de cobrança e sem exclamação', Q.cobranca === false && Q.exclamacao === false, Q.cobranca ? 'termo de cobrança na tela' : (Q.exclamacao ? 'exclamação na tela' : 'sem cobrança'));
    /* v91: ações da tarefa no lugar — fileira que não some, retorno visível, desfazer no lugar de diálogo */
    const N = P.v91 || {};
    add(G, 'Ações da tarefa (v91) — depois do toque o cartão PERMANECE na lista, com a linha "Salvo · … · desfazer" (alvo ≥ 44 px) e o estado na própria linha',
      N.permanece && /Salvo · (finalizada|em execução)/.test(N.salvo || '') && N.desfazer >= TOQUE_MIN && /(finalizado hoje|em execução)/.test(N.estado || ''),
      `"${N.salvo || ''}" · ${N.desfazer || 0} px · ${(N.estado || '').slice(0, 60)}`);
    add(G, 'Ações da tarefa (v91) — "Travado" aberto mantém a fileira inteira (5 chips) e abre o 2º nível embaixo, com rótulo "Por quê?", sem rolar de lado e sem pílula',
      N.fileira === 5 && N.rotulo === 'Por quê?' && N.motivos === 6 && N.scrollW <= VP.width && N.raio === 0,
      `${N.fileira || 0} chips · "${N.rotulo || ''}" · ${N.motivos || 0} motivos · ${N.scrollW || 0} px · ${N.raio || 0} com raio`);
    add(G, 'Ações da tarefa (v91) — "desfazer" devolve o status anterior no lugar, sem diálogo (nenhuma confirmação nova)',
      N.desfez && N.cartaoDepois && P.nativos === 0, N.desfez ? 'status de volta, cartão no lugar' : 'não desfez');
    add(G, 'Nenhum erro de JavaScript no módulo', !(R.errosPlanejamento || []).length && !(R.errosFaixa || []).length,
      [...(R.errosPlanejamento || []), ...(R.errosFaixa || [])].join(' | '));
  }

  /* 15. Insumos (v86): porta única, cartão de chegada em um toque e saldo calculado */
  {
    const G = '15. Insumos: uma colagem, um toque, saldo calculado';
    const C = R.colar || {}, P = R.prev || {}, B = R.insBoletim || {}, PA = R.insPainel || {};
    add(G, 'Colar do WhatsApp — uma tela, um campo', C.campos === 1, (C.campos || 0) + ' campo(s) na tela');
    add(G, 'Colar do WhatsApp — botão nasce inativo dizendo a próxima ação, sem nativo e sem sair da tela',
      C.inativo && /Cole a mensagem/.test(C.falta || '') && C.telaDepois === 'colar' && C.nativos === 0 && C.alvo >= TOQUE_MIN,
      `"${C.falta || ''}" · alvo ${C.alvo} px · ${C.nativos} nativo(s)`);
    add(G, 'Classificação automática — a mensagem do grupo é reconhecida e o tipo pode ser trocado',
      P.tipo === 'remessa' && (P.chipsTipo || []).length === 6, P.tipo + ' · ' + (P.chipsTipo || []).join(' · '));   /* v96: + "Aplicação realizada (baixa do Agro1)" */
    add(G, 'Pré-visualização — totais de conferência antes de gravar', /fazendas/.test(P.resumo || '') && /kg|t$/.test(P.resumo || ''), P.resumo || '');
    add(G, 'Pré-visualização — nome não casado NÃO é adivinhado: a tela pede a unidade',
      P.naoCasado === 1 && /unidade/i.test(P.falta || ''), P.naoCasado + ' linha(s) para decidir · botão: "' + (P.falta || '') + '"');
    add(G, 'Pré-visualização — sem termo de cobrança', !/não fez|não realizou|faltou|esqueceu/i.test(P.texto || ''), '');
    add(G, 'Boletim — cartão de chegada é o único elemento novo sempre visível, com três respostas',
      B.existe && (B.botoes || []).length === 3, (B.botoes || []).join(' · ') || 'cartão não apareceu');
    add(G, 'Boletim — alvo de toque ≥ 44 px e a seção de saldo nasce fechada',
      B.alvo >= TOQUE_MIN && B.secaoFechada, `alvo ${B.alvo} px · seção ${B.secaoFechada ? 'fechada' : 'aberta'}`);
    add(G, 'Boletim — UM toque grava a chegada, no lugar, sem modal e sem nativo',
      B.recebido === 1 && B.mesmaTela && !B.modal && B.nativos === 0, `${B.recebido} recebimento · tela ${B.mesmaTela ? 'a mesma' : 'trocou'} · ${B.nativos} nativo(s)`);
    add(G, 'Boletim — respondida a chegada, o cartão sai da tela (nada fica cobrando)', B.sumiu === true, B.sumiu ? 'saiu' : 'continuou na tela');
    add(G, 'Boletim — o cartão não cobra quem recebe', !/não fez|pendente|atrasad|faltou|esqueceu/i.test(B.texto || ''), (B.texto || '').slice(0, 90));
    add(G, 'Painel da Diretoria — o cartão "Insumos" nasce recolhido (P5) e traz a cobrança por fornecedor',
      PA.existe && PA.aberto === false && PA.cobranca, PA.existe ? (PA.aberto ? 'nasceu aberto' : 'recolhido') + (PA.cobranca ? ' · com cobrança' : ' · sem cobrança') : 'cartão não encontrado');
    add(G, 'Painel da Diretoria — divergência é assunto do escritório, sem termo de cobrança ao campo', PA.existe && !PA.proibido, PA.proibido ? 'termo proibido na tela' : '');
    add(G, 'Nenhum erro de JavaScript no módulo', !(R.errosInsumos || []).length, (R.errosInsumos || []).join(' | '));
  }

  /* 18. Relato de aplicação (v93): o escritório cola, o gerente confirma com um toque, nada entra sozinho */
  if (R.aplicPrev) {
    const G = '18. Relato de aplicação: uma colagem, uma pergunta no boletim, um toque';
    const P = R.aplicPrev, B = R.aplicBoletim || {};
    add(G, 'Porta única — a mensagem do grupo de aplicações é reconhecida e o talhão vem do de-para por id',
      P.tipo === 'aplicacao' && P.unidade === 'f14c' && P.talhao === 't055', P.tipo + ' · ' + P.unidade + ' / ' + P.talhao);
    add(G, 'Pré-visualização — a atividade do boletim NÃO é adivinhada: o botão nasce inativo dizendo o que falta, lista nativa para escolher',
      P.operacao === '' && P.inativo && /Escolha a atividade/.test(P.falta) && P.selects >= 1 && P.nativos === 0, `"${P.falta}" · ${P.selects} lista(s) · ${P.nativos} nativo(s)`);
    add(G, 'Pré-visualização — talhão é multi-seleção em chips (v100, c12): chip do de-para aceso, "1 talhão selecionado" com × ≥ 44 px, fileira que não rola de lado',
      P.chipsTal >= 1 && P.acesos === 1 && P.contador === '1 talhão selecionado' && P.alvoX >= TOQUE_MIN && !P.rola, `${P.chipsTal} chip(s) · ${P.acesos} aceso(s) · "${P.contador}" · × ${P.alvoX} px`);
    add(G, 'Pré-visualização — sem termo de cobrança e sem prescrição', !/não fez|não realizou|faltou|esqueceu|pendente|aplicar\b/i.test(P.texto), '');
    add(G, 'Boletim do gerente — a aplicação relatada é PERGUNTA no topo ("foi assim?"), com duas respostas e nenhum campo de digitação',
      B.existe && (B.botoes || []).length === 2 && /foi assim\?/.test(B.texto || '') && B.campos === 0, (B.botoes || []).join(' · ') + ` · ${B.campos} campo(s)`);
    add(G, 'Boletim do gerente — alvo de toque ≥ 44 px e cartão de menos de meia tela', B.alvo >= TOQUE_MIN && B.altura <= VP.height / 2, `alvo ${B.alvo} px · ${B.altura} px de altura`);
    add(G, 'Boletim do gerente — UM toque cria a atividade com os detalhes da mensagem, no lugar, sem modal e sem nativo',
      B.criou === 1 && B.mesmaTela && !B.modal && B.nativos === 0 && /Pulverização mecanizada · t055 · 2lts Quatermon · 5 · 400/.test(B.atividade || ''), B.atividade);
    add(G, 'Boletim do gerente — respondida, a pergunta some e a atividade fica editável no cartão de sempre (nada é gravado sem o toque)',
      B.sumiu === true && B.editavel === true, (B.sumiu ? 'sumiu' : 'continuou') + ' · ' + (B.editavel ? 'editável' : 'sem "trocar"'));
    add(G, 'Boletim do gerente — o cartão não cobra quem usa', !/não fez|pendente|atrasad|faltou|esqueceu/i.test(B.texto || ''), (B.texto || '').slice(0, 90));
    const L = R.aplicLiga || {};
    add(G, 'Mensagem depois do boletim — o app acha o lançamento de ontem e LIGA o detalhe a ele: sem pergunta, sem lista, botão "Ligar ao lançamento" ativo',
      L.vinculo === true && L.rotulo === 'Ligar ao lançamento' && !L.inativo && L.selects === 0 && L.nativos === 0 && /Confere com o boletim de/.test(L.texto || ''),
      `${L.rotulo} · ${L.selects} lista(s) · ${L.nativos} nativo(s)`);
    add(G, 'Ligar ao lançamento — nada é criado e o boletim do gerente não é reescrito (nunca duas vezes)', L.criou === 0 && L.ligados === 1, `${L.criou} criado(s) · ${L.ligados} ligado(s)`);
  }

  /* 19. Baixa do Agro1 (v96): o app casa sozinho, completa e abre aviso de conferência */
  if (R.erpPrev) {
    const G = '19. Baixa do Agro1: o app casa sozinho, completa e abre a conferência';
    const P = R.erpPrev, D = P.depois || {}, C = R.erpConf || {};
    add(G, 'Porta única — "📎 Anexar relatório do Agro1 (PDF)" ao lado do campo de colar; a tela continua com UM campo e o botão tem ≥ 44 px',
      P.botao === '📎 Anexar relatório do Agro1 (PDF)' && P.campos === 1 && P.alvo >= TOQUE_MIN, `"${P.botao}" · ${P.campos} campo(s) · ${P.alvo} px`);
    add(G, 'PDF anexado — leitura por posição (24 linhas), classificação certa e a pré-visualização abre na hora, sem outro toque e sem nativo',
      P.ok && P.n === 24 && P.tipo === 'erp' && P.tela === 'colar' && P.nativos === 0, `${P.n} linhas · tipo ${P.tipo}`);
    add(G, 'Pré-visualização — gleba do Agro1 → talhão NÃO é adivinhada: 8 seletores e o botão nasce inativo dizendo o que falta',
      P.selects === 8 && P.inativo && /Ligue cada gleba/.test(P.falta), `${P.selects} seletor(es) · "${P.falta}"`);
    add(G, 'Relatório da conferência — grupos na ordem ⚠️ → 🔸 → ➕ → ✅, com ⚠️ e 🔸 abertos e ➕ e ✅ recolhidos (P5); resumo em UMA linha no topo',
      (D.grupos || []).join(',') === 'conf:aberto,app:aberto,erp:fechado,ok:fechado' && /24 linhas do Agro1 · ✅ \d+ batem · ➕ \d+ completadas pelo Agro1 · ⚠️ \d+ para conferir · 🔸 \d+ só no boletim/.test(D.texto || ''), (D.grupos || []).join(' · '));
    add(G, 'Relatório da conferência — UM botão "Importar e abrir conferência", ativo depois de ligar as glebas', D.rotulo === 'Importar e abrir conferência' && !D.inativo, D.rotulo);
    add(G, 'Relatório da conferência — hora do Agro1 é de LANÇAMENTO; sem custo, sem prescrição e sem termo de cobrança ao campo',
      /LANÇAMENTO, não de aplicação/.test(D.texto || '') && !/aplicad[oa]s? às|R\$|custo|não fez|não lançou|erro do gerente|pendente|atrasad|dose alta|tóxic/i.test(D.texto || ''), '');
    add(G, 'Importar — grava as 24 linhas, NÃO reescreve boletim nenhum e abre a tela "🔎 Conferência Agro1 × Boletim" (até 3 níveis no módulo)',
      C.gravadas === 24 && C.boletinsIguais && C.tela === 'colar' && C.nav === 'erpconf' && C.nivel >= 2 && C.nivel <= 3 && /Conferência Agro1 × Boletim/.test(C.h1 || ''), `${C.gravadas} gravadas · ${C.nav} · nível ${C.nivel}`);
    add(G, 'Conferência — ⚠️ e 🔸 abertos, ➕ e ✅ recolhidos; cada item é UMA linha tocável ≥ 44 px; zero campo de digitação; chips só depois do toque',
      (C.grupos || []).join(',') === 'conf:aberto,app:aberto,erp:fechado,ok:fechado' && C.itens >= 4 && C.alvo >= TOQUE_MIN && C.campos === 0 && C.chipsAntes === 0, `${C.itens} itens · alvo ${Math.round(C.alvo || 0)} px · ${C.campos} campo(s) · ${C.chipsAntes} chip(s) antes do toque`);
    add(G, 'Conferência — o toque abre NO LUGAR a linha do Agro1 lado a lado com o lançamento do app, com os quatro chips de resolução (≥ 44 px), sem modal',
      C.aberto && C.aberto.ladoALado && C.aberto.chips.join(' · ') === 'é o mesmo lançamento · são aplicações diferentes · pedir conferência ao gerente · Agro1 precisa de correção' && C.aberto.alvo >= TOQUE_MIN && C.aberto.mesmaTela && !C.aberto.modal,
      C.aberto ? C.aberto.chips.join(' · ') + ` · alvo ${Math.round(C.aberto.alvo)} px` : '');
    add(G, 'Conferência — um toque resolve, grava na hora, no lugar, com "desfazer" (nunca diálogo, nunca nativo); "desfazer" devolve o item à contagem',
      C.resolvido && C.resolvido.desfazer && C.resolvido.mesmaTela && C.resolvido.nativos === 0 && C.desfeito && C.desfeito.abertos === C.resolvido.abertos + 1,
      C.resolvido ? `${C.resolvido.abertos} → ${C.desfeito.abertos} em aberto · ${C.resolvido.nativos} nativo(s)` : '');
    add(G, 'Aviso para conferência — pastilha "🔎 N lançamentos do Agro1 para conferir" na porta de entrada (só com item em aberto; sem push)',
      /^🔎 \d+ lançamentos? do Agro1 para conferir$/.test(C.pastilha || ''), C.pastilha || 'sem pastilha');
    add(G, 'Conferência — relata REGISTRO ("sem registro no boletim", "sem baixa no Agro1", "para conferir"); nunca "não fez", "não lançou", "pendente", "erro do gerente"; nenhum custo',
      /sem registro no boletim/.test(C.texto || '') && /sem baixa no Agro1/.test(C.texto || '') && !/não fez|não lançou|erro do gerente|pendente|atrasad|R\$|custo/i.test(C.texto || ''), '');
  }

  /* 16. Cartão do painel em duas etapas (v88): unidades primeiro, descrição só na tela da unidade */
  if (R.painelCartoes) {
    const G = '16. Painel: cartão fecha, lista unidades, descrição na tela da unidade';
    const P = R.painelCartoes;
    add(G, 'Painel da Diretoria — nenhum dos cinco cartões em duas etapas nasce aberto (P5)',
      PAINEL_CARTOES_CHK.every(([k]) => P.cartoes[k] && P.cartoes[k].fechado),
      PAINEL_CARTOES_CHK.filter(([k]) => !(P.cartoes[k] || {}).fechado).map(([, t]) => t).join(' · ') || 'todos recolhidos');
    add(G, `Painel da Diretoria — a altura ao abrir cabe em ${ALVO_PAINEL} telas`,
      P.altura / VP.height <= ALVO_PAINEL, `${(P.altura / VP.height).toFixed(2)} telas`);
    PAINEL_CARTOES_CHK.forEach(([chave, titulo]) => {
      const c = P.cartoes[chave];
      add(G, `"${titulo}" — o cartão aparece no painel, fechado, com o resumo na própria linha`,
        !!c && c.fechado && !!c.resumo, c ? (c.fechado ? 'fechado' : 'NASCEU ABERTO') + ` · resumo "${c.resumo}"` : 'cartão não encontrado');
      add(G, `"${titulo}" — ao abrir mostra SÓ a lista de unidades (nenhum campo, nenhuma descrição solta)`,
        !!c && c.unidades.length > 0 && c.campos === 0 && c.cartoes === 0 && c.extras.length === 0,
        c ? `${c.unidades.length} unidade(s): ${c.unidades.slice(0, 3).join(', ')}${c.unidades.length > 3 ? '…' : ''}; ${c.campos} campo(s); extras: ${c.extras.join(', ') || 'nenhum'}` : '');
      add(G, `"${titulo}" — cada unidade é um alvo de toque ≥ ${TOQUE_MIN} px, com o estado na própria linha (P7)`,
        !!c && c.alvo >= TOQUE_MIN, c ? `menor linha ${Math.round(c.alvo)} px` : '');
      add(G, `"${titulo}" — o toque abre a TELA da unidade, com cabeçalho contextual e a descrição`,
        !!c && !!c.un && c.un.tela === 'painelun' && /›/.test(c.un.ctx) && c.un.cartoes > 0 && c.un.nativos === 0,
        c && c.un ? `tela ${c.un.tela} · cabeçalho "${c.un.ctx}" · ${c.un.cartoes} cartão(ões) · ${c.un.nativos} nativo(s)` : '');
      add(G, `"${titulo}" — a tela da unidade tem "‹ Voltar ao painel" e devolve ao painel`,
        !!c && !!c.un && c.un.voltar.some(v => /Voltar ao painel/.test(v)) && c.devolveu === 'painel',
        c && c.un ? `${c.un.voltar.join(' | ')} → ${c.devolveu}` : '');
      /* "atrasada" é o rótulo de PRAZO do módulo de planejamento (c15) — nunca julgamento de pessoa */
      const proib = chave === 'planejamento' ? /n[ãa]o fez|n[ãa]o realizou|faltou(?! gente| insumo)|esqueceu/i : PLANO_PROIBIDO;
      add(G, `"${titulo}" — relata registro e prazo, nunca "não fez" nem cobrança ao campo`,
        !!c && !proib.test(c.texto) && !!c.un && !proib.test(c.un.texto),
        c ? 'só unidade e registro' : '');
    });
    add(G, 'Nenhum erro de JavaScript no painel em duas etapas', !P.erros.length, P.erros[0] || 'sem erro');
  }

  /* 20. Relatórios em três níveis (v99): menu › abas por atividade com uma linha por unidade › folha da unidade */
  if (R.relatorios) {
    const G = '20. Relatórios em três níveis: menu, abas por atividade, uma linha por unidade, folha';
    const V = R.relatorios, M = V.menu, T = V.tx, C = V.cafe, L = C.lista, N = V.num;
    add(G, 'Nível 1 — a tela Relatórios cabe em 1 tela de iPhone com 24 textos + 1 de grupo baixados (25 desde a v102; era 8,05 telas na v98)', V.menuTelas <= 1, `${V.menuTelas} telas`);
    add(G, 'Nível 1 — só duas linhas de menu (Textos para revisar · Números): nenhuma prévia, nenhum cartão, nenhum parágrafo',
      M.linhas.length === 2 && M.previas === 0 && M.cartoes === 0 && M.paragrafos === 0 && /Textos para revisar/.test(M.linhas[0].titulo) && /Números/.test(M.linhas[1].titulo),
      `${M.linhas.length} linhas; ${M.previas} prévia(s); ${M.cartoes} cartão(ões); ${M.paragrafos} parágrafo(s)`);
    add(G, 'Nível 1 — estado na própria linha (P7): "Devolutiva semanal · dd a dd/mm · N textos" e "último: … · N para conferir" (âmbar só no número)',
      /^\d+ relatórios · 2[56] textos$|^Devolutiva semanal · \d\d a \d\d\/\d\d · \d+ textos$/.test(M.linhas[0].estado) && /^último: .+ · 1 para conferir$/.test(M.linhas[1].estado) && M.ambar,
      `"${M.linhas[0].estado}" · "${M.linhas[1].estado}"`);
    add(G, `Nível 1 — as duas linhas são botões com seta "›", alvo ≥ ${TOQUE_MIN} px, mesma classe das linhas de unidade da v88`,
      M.linhas.every(l => l.botao && l.seta && !l.off && l.alt >= TOQUE_MIN), M.linhas.map(l => Math.round(l.alt) + ' px').join(' · '));
    add(G, 'Textos para revisar — abas na ordem fixa 🏢 Grupo · ☕ Café · 🌾 Grãos · 🐂 Pecuária · 🐃 Confinamento, com contadores 1 · 10 · 5 · 9 · 1 (v102: a unidade de confinamento entrou no cadastro)',
      !!T && T.rotulos.join(' | ') === '🏢 Grupo (1) | ☕ Café (10) | 🌾 Grãos (5) | 🐂 Pecuária (9) | 🐃 Confinamento (1)', T ? T.rotulos.join(' | ') : 'sem abas');
    add(G, `Textos para revisar — a fileira de abas quebra em linhas, nunca passa de ${VP.width} px nem rola de lado; chips ≥ ${TOQUE_MIN} px, sem pílula`,
      !!T && T.wrap === 'wrap' && T.largura <= T.cliente + 1 && T.scrollW <= VP.width && T.minH >= TOQUE_MIN && T.raio === 0,
      T ? `${T.largura} px em ${T.cliente} px; página ${T.scrollW} px; chip ${T.minH} px; raio ${T.raio}` : '');
    add(G, 'Textos para revisar — sublinha com o relatório e o período, e "ver com os números ›" uma vez por relatório (2 relatórios no período)',
      !!T && T.sub.length === 2 && T.verNumeros === 2 && /Devolutiva semanal ao gerente · \d\d\/\d\d a \d\d\/\d\d\/\d{4}/.test(T.sub[0]), T ? T.sub.join(' | ') : '');
    add(G, `Aba ☕ Café — cabe em ${ALVO_TELAS} telas com 10 unidades (P3)`, C.telas <= ALVO_TELAS && L.linhas.length === 10, `${C.telas} telas · ${L.linhas.length} linhas`);
    add(G, 'Aba ☕ Café — uma linha por unidade, na ordem da tela inicial, nome + estado ("robô-redator · dd/mm hh:mm"), sem prévia, sem cartão, sem campo',
      L.linhas.map(x => x.nome).join('|') === L.ordem.join('|') && L.linhas.every(x => /^robô-redator · \d\d\/\d\d \d\d:\d\d$/.test(x.estado) && x.botao && x.seta) && L.previas === 0 && L.cartoes === 0 && L.campos === 0,
      `${L.linhas.slice(0, 3).map(x => x.nome).join(', ')}…; estado "${(L.linhas[0] || {}).estado}"; ${L.previas} prévia(s)`);
    add(G, `Aba ☕ Café — cada linha é um alvo de toque ≥ ${TOQUE_MIN} px`, L.linhas.every(x => x.alt >= TOQUE_MIN), `menor ${Math.round(Math.min(...L.linhas.map(x => x.alt)))} px`);
    add(G, 'Isolamento por atividade — cada aba lista só unidades da própria atividade, decididas pelo catálogo por id (nunca por trecho do nome)',
      L.linhas.every(x => x.atv === 'CAFE') && V.abas.PECUARIA.atvs.join() === 'PECUARIA' && V.abas.PECUARIA.n === 9 && V.abas.GRAOS.atvs.join() === 'GRAOS' && V.abas.GRAOS.n === 5 && V.abas.GRUPO.atvs.join() === 'GRUPO' && V.abas.GRUPO.n === 1,
      `café ${[...new Set(L.linhas.map(x => x.atv))].join('/')} ×${L.linhas.length} · pecuária ${V.abas.PECUARIA.atvs.join('/')} ×${V.abas.PECUARIA.n} · grãos ${V.abas.GRAOS.atvs.join('/')} ×${V.abas.GRAOS.n} · grupo ×${V.abas.GRUPO.n}`);
    add(G, `Todas as abas — ≤ ${ALVO_TELAS} telas e ≤ ${VP.width} px de largura`, Object.values(V.abas).every(a => a.telas <= ALVO_TELAS && a.scrollW <= VP.width) && C.telas <= ALVO_TELAS,
      Object.entries(V.abas).map(([k, a]) => `${k} ${a.telas}`).join(' · '));
    add(G, 'Toque na linha abre a folha de leitura da v68 com o texto integral DAQUELA unidade (e de nenhuma outra)',
      !!C.alvo && !!C.folha && C.folha.bodyTravado && C.folha.texto === C.alvo.texto && C.folha.texto.length > 200,
      C.alvo ? `${C.alvo.nome}: ${C.folha ? C.folha.texto.length : 0} caracteres ${C.folha && C.folha.texto === C.alvo.texto ? 'iguais ao relCache' : 'DIFERENTES do relCache'}` : 'sem linha');
    add(G, 'Fechar a folha volta à mesma aba (☕ Café) e à mesma posição de rolagem (P8)',
      !!C.depois && !C.depois.folha && !C.depois.travado && C.depois.aba === 'CAFE' && C.depois.on.join() === 'CAFE' && C.depois.y === C.antesY && C.depois.tela === 'reltextos',
      C.depois ? `aba ${C.depois.aba}; antes ${C.antesY} px, depois ${C.depois.y} px` : '');
    add(G, 'Unidade do escopo sem texto no período aparece com "sem texto neste período", em cinza, sem ação — nunca "não gerou"',
      !!V.semTexto && V.semTexto.existe && !V.semTexto.botao && V.semTexto.estado === 'sem texto neste período' && !V.semTexto.seta && V.semTexto.linhas === 10 && /\(9\)/.test(V.semTexto.contador),
      V.semTexto ? `${V.semTexto.nome}: "${V.semTexto.estado}"; ${V.semTexto.linhas} linhas; aba "${V.semTexto.contador}"` : '');
    add(G, '"‹ Voltar" de Textos para revisar devolve ao menu de Relatórios', V.voltouTextos === 'relatorios', V.voltouTextos);
    add(G, `Números — o conteúdo de antes em tela própria: filtro Todos/Dia/Semana/Mês, lista com "para conferir", ≤ ${ALVO_TELAS} telas`,
      N.numeros.tela === 'relnumeros' && N.numeros.filtros.join() === 'Todos,Dia,Semana,Mês' && N.numeros.itens >= 1 && N.numeros.conferir && N.telas <= ALVO_TELAS,
      `${N.numeros.filtros.join('/')} · ${N.numeros.itens} relatório(s) · ${N.telas} telas`);
    add(G, 'Números — o toque abre o relatório com anterior/próximo, Compartilhar e PDF; "‹" devolve a Números, e depois ao menu',
      N.relat.tela === 'relat' && N.relat.nav === 2 && N.relat.zap && N.relat.pdf && N.voltou === 'relnumeros' && N.voltou2 === 'relatorios',
      `${N.relat.tela} (${N.relat.nav} setas${N.relat.zap ? ', compartilhar' : ''}${N.relat.pdf ? ', PDF' : ''}) → ${N.voltou} → ${N.voltou2}`);
    add(G, 'Vocabulário — nenhum "não gerou", "não fez", "pendente", "atrasado", "faltou", "erro" nas três telas; nenhum diálogo nativo',
      [M.texto, L.texto, N.numeros.texto].every(t => !RELATORIOS_PROIBIDO.test(SEM_A_REGRA(t))) && V.nativos === 0,
      [M.texto, L.texto, N.numeros.texto].map(t => (RELATORIOS_PROIBIDO.exec(SEM_A_REGRA(t)) || [])[0]).filter(Boolean).join(', ') || `sem termo proibido; ${V.nativos} nativo(s)`);
    add(G, 'Nenhum erro de JavaScript nas três telas', !V.erros.length, V.erros[0] || 'sem erro');
  }

  /* 17. Voltar (v89): o "‹ Voltar" do primeiro nível devolve para a tela de onde o módulo foi aberto */
  if (R.voltar) {
    const G = '17. Voltar devolve para a tela de onde se veio';
    const V = R.voltar;
    add(G, 'Painel → Planejamento → "‹ Voltar" devolve ao PAINEL (não à tela inicial do app)',
      V.dePlanejamentoPainel.abriu === 'planejamento' && V.dePlanejamentoPainel.voltou === 'painel',
      `${V.painel} → ${V.dePlanejamentoPainel.abriu} → ${V.dePlanejamentoPainel.voltou}`);
    add(G, 'Tela inicial → Planejamento → "‹ Voltar" devolve à TELA INICIAL',
      V.dePlanejamentoEntrada.abriu === 'planejamento' && V.dePlanejamentoEntrada.voltou === 'entrada',
      `entrada → ${V.dePlanejamentoEntrada.abriu} → ${V.dePlanejamentoEntrada.voltou}`);
    add(G, 'Painel → Cadastros → "‹ Voltar" devolve ao painel',
      V.deCadastros.abriu === 'cadastros' && V.deCadastros.voltou === 'painel',
      `painel → ${V.deCadastros.abriu} → ${V.deCadastros.voltou}`);
    add(G, 'Planejamento → Colar do WhatsApp → "‹ Voltar" devolve ao Planejamento',
      V.deColar.abriu === 'colar' && V.deColar.voltou === 'planejamento',
      `planejamento → ${V.deColar.abriu} → ${V.deColar.voltou}`);
    add(G, 'Tela inicial → Relatórios → "‹ Voltar" devolve à tela inicial',
      V.deRelatorios.abriu === 'relatorios' && V.deRelatorios.voltou === 'entrada',
      `entrada → ${V.deRelatorios.abriu} → ${V.deRelatorios.voltou}`);
    add(G, 'Dentro do módulo o "‹ Voltar" sobe UM degrau, sem sair dele',
      V.dentroDoModulo.abriu === 'semana' && V.dentroDoModulo.voltou.tela === 'planejamento' && V.dentroDoModulo.voltou.v === 'menu',
      `${V.dentroDoModulo.abriu} → ${V.dentroDoModulo.voltou.tela}/${V.dentroDoModulo.voltou.v}`);
    add(G, 'Nenhum erro de JavaScript na navegação de volta', !V.erros.length, V.erros[0] || 'sem erro');
  }

  /* 21. Confinamento (v102) */
  if (R.conf) {
    const g = '21. Confinamento: perfil próprio, entrada de lote em 3 passos, diário de 2 minutos', C = R.conf, d = C.decisao || {};
    add(g, 'Casa sem lote — "Preencher diário" inativo diz a próxima ação ("Registre a entrada do primeiro lote"), sem termo de cobrança', C.semLote.inativo && /Registre a entrada do primeiro lote/.test(C.semLote.falta) && !PLANO_PROIBIDO.test(C.semLote.texto), `"${C.semLote.falta}"`);
    add(g, 'Entrada de lote ao abrir — só os chips de curral (ONDE): zero campo, zero seletor, nada do passo 2', C.passo1.inputs === 0 && C.passo1.chips > 0 && C.passo1.gen === 0, `${C.passo1.chips} chips · ${C.passo1.inputs} campos`);
    add(g, 'Escolhido o curral — só o grupo genético (O QUÊ), ainda sem campo', C.passo2.inputs === 0 && C.passo2.gen === 2, `${C.passo2.gen} chips · ${C.passo2.inputs} campos`);
    add(g, 'Escolhido o grupo — detalhes com "Criar lote" inativo dizendo o que falta; data em chips, nunca input type=date', C.passo3.inputs > 0 && C.passo3.inativo && /Informe/.test(C.passo3.falta) && C.passo3.dataDate === 0, `"${C.passo3.falta}"`);
    add(g, 'Tela do lote — números calculados (dias de cocho, cabeças vivas) e "sem pesagem desde a entrada"; sem projeção, nenhum farol vermelho', C.lote.tela === 'cflote' && /dias de cocho/.test(C.lote.texto) && /sem pesagem desde a entrada/.test(C.lote.texto) && C.lote.vermelho === 0 && !PLANO_PROIBIDO.test(C.lote.texto), '');
    add(g, 'Diário — "Enviar diário" nasce inativo com o visual do botão de perfil e o toque nomeia o curral e o campo que faltam (v103: o cocho é do curral)', d.existe && d.inativo && d.estilo === 'dashed' && !d.vermelho && d.mostrou && /Marque a sobra de cocho do Curral/.test(d.nota) && !d.proibido && d.mesmaTela && d.nativos === 0, `"${d.nota || ''}"`);
    add(g, 'Diário — sobra, condição (e, desde a v103, bebedouro) do curral marcados, o botão ativa no lugar (mesmo elemento) e fica no rodapé, visível sem rolar', !!d.depois && d.depois.ativo && d.depois.noLugar && d.rodape, d.depois ? `${d.depois.ativo ? 'ativo' : 'inativo'}${d.depois.noLugar ? ', mesmo elemento' : ', redesenhado'}` : '');
    const v = C.v103 || {};
    add(g, 'v103 — o cocho é do curral: dois lotes no mesmo curral viram UM cartão, com UMA sobra de cocho e uma sublinha por lote', v.cartoes === 1 && v.sobras === 1 && v.sublinhas === 2, `${v.cartoes} cartão · ${v.sobras} sobra · ${v.sublinhas} sublinhas`);
    add(g, 'v103 — "Algo fora do normal?" é chip (zero texto livre por lote) e a multi-seleção mostra os chips removíveis do componente único (c12)', v.textoLivre === 0 && v.removiveis === 2 && /2 situações marcadas/.test(v.selecao || ''), `"${v.selecao || ''}" · ${v.textoLivre} campo de texto`);
    add(g, 'v103 — tela do lote: sem dado, nenhum farol vermelho/amarelo; com tudo aceso (dois faróis, 8 números, queda de consumo) cabe em até 2 telas, sem termo proibido', !!v.semDado && v.semDado.vermelho === 0 && v.cheio && v.cheio.farois === 2 && v.cheio.telas <= 2 && /↓ consumo/.test(v.cheio.txt) && !PLANO_PROIBIDO.test(v.cheio.txt), v.cheio ? `${v.cheio.telas} telas · ${v.cheio.farois} faróis` : '');
    add(g, 'Nenhum confirm()/alert() nativo e nenhum erro de página no cenário', C.nativos === 0 && !C.erros.length, C.erros[0] || '');
  }


  /* 22. Ordem de serviço de máquina (v104) */
  if (R.os) {
    const g = '22. Ordem de serviço de máquina: porta, pedido de seis coisas, número do banco, envio só em PDF', O = R.os, f = O.form, d = O.dialogo;
    add(g, 'Tela de atividades (Administrador) — o cartão "Ordem de serviço" é o primeiro, acima do Café, com alvo ≥ 44 px', O.entrada.os === 0 && O.entrada.cafe === 1 && O.entrada.alvo >= TOQUE_MIN, `OS na posição ${O.entrada.os + 1}, Café na ${O.entrada.cafe + 1}`);
    add(g, 'Casa do gerente (código de uma unidade) — UMA porta para a OS, alvo ≥ 44 px', O.porta.n === 1 && O.porta.alvo >= TOQUE_MIN, `"${O.porta.texto}" · ${Math.round(O.porta.alvo)} px`);
    add(g, 'Lista vazia pela função única, nomeando a fazenda, sem termo de cobrança', /Sem ordem de serviço registrada em Vereda Romaria\./.test(O.vazio) && !PLANO_PROIBIDO.test(O.vazio), '');
    add(g, 'Pedido — só quatro campos (número da máquina, o que quebrou, para onde vai, nome), nenhum input type=date', f.campos.join(',') === 'os-maq,os-defeito,os-destino,os-nome' && f.datas === 0, f.campos.join(' · '));
    add(g, 'Pedido — "Enviar OS" nasce inativo com o visual do botão de perfil; o toque diz a próxima ação e não abre diálogo', f.inativo && f.estilo === 'dashed' && /número pintado na máquina/.test(f.falta) && !f.dialogo && !/obrigat|esqueceu|erro de valida/i.test(f.falta), `"${f.falta}"`);
    add(g, 'Pedido — com os seis dados o botão ativa no lugar (mesmo elemento)', O.ativo.ativo && O.ativo.noLugar, '');
    add(g, 'Conferência pelo diálogo único — pergunta com "?", dois botões neutros, verbo no afirmativo, nenhum campo', !!d && /\?$/.test(d.pergunta) && !/tem certeza|!/i.test(d.pergunta) && d.botoes.length === 2 && d.botoes[1].t === 'Enviar OS' && d.botoes[0].t === 'Revisar' && d.botoes.every(b => b.sec) && d.campos === 0, d ? `"${d.pergunta}" · ${d.botoes.map(b => b.t).join(' / ')}` : 'diálogo não abriu');
    add(g, 'OS sem número (offline) — fica na fila, a tela diz que está guardada e o botão do WhatsApp nasce inativo com o motivo', O.ver.fila === 1 && O.ver.inativo && /número da OS sai/.test(O.ver.falta) && /guardado neste aparelho/i.test(O.ver.texto) && !PLANO_PROIBIDO.test(O.ver.texto), `"${O.ver.falta}"`);
    add(g, '"‹ Voltar" sobe um degrau por vez e sai para a casa de onde a pessoa veio (c20)', O.voltou === 'casa', O.voltou);
    add(g, 'Nenhum confirm()/alert() nativo e nenhum erro de página no cenário', O.nativos === 0 && !O.erros.length, O.erros[0] || '');
  }

  return itens.map((i, n) => Object.assign(i, { n })).sort((a, b) => a.grupo.localeCompare(b.grupo, 'pt-BR') || a.n - b.n);
}

function relatorio(itens, R) {
  const versao = (/APP_VERSAO="(v\d+)"/.exec(fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8')) || [])[1] || '?';
  const ok = itens.filter(i => i.ok).length, nok = itens.length - ok;
  const linhas = [`# Checagem de poluição — Boletim NCNaves ${versao} — ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
    `Largura ${VP.width} px · altura de referência ${VP.height} px · alvo ${ALVO_TELAS} telas · toque ≥ ${TOQUE_MIN} px · sem rede`, ''];
  let grupo = '';
  itens.forEach(i => {
    if (i.grupo !== grupo) { grupo = i.grupo; linhas.push(`## ${grupo}`); }
    linhas.push(`- ${i.ok ? '✅' : '❌'} ${i.nome}${i.detalhe ? ' — ' + i.detalhe : ''}`);
  });
  linhas.push('', `## Resultado: ${ok} ✅ · ${nok} ❌${nok ? ' — corrigir antes do PR (ou constar como ❌ herdado no ESTADO.md)' : ''}`);
  return linhas.join('\n');
}

(async () => {
  const termos = lerTermos();
  const { srv, base } = await servir(RAIZ);
  const browser = await pw.chromium.launch();
  const R = { telas: [], planos: [] };
  try {
    await cenarioBoletim(browser, base, R, 'Café (f23 Vereda Romaria)', 'f23', 'CAFE', termos);
    await cenarioBoletim(browser, base, R, 'Grãos (f33 Floramill)', 'f33', 'GRAOS', termos);
    await cenarioBoletim(browser, base, R, 'Pecuária (f26 Água Santa)', 'f26', 'PECUARIA', termos);
    await cenarioPos(browser, base, R, termos);
    await cenarioConf(browser, base, R, termos);   /* v102 */
    await cenarioOS(browser, base, R);             /* v104 */
    await cenarioDiretoria(browser, base, R);
    await cenarioCadastros(browser, base, R);
    /* v75: plano do dia nas três atividades + a variante do dia impedido pelo clima (café) */
    await medirPlano(browser, base, R, 'Café (f23 Vereda Romaria)', 'f23', 'CAFE', false, termos);
    await medirPlano(browser, base, R, 'Grãos (f33 Floramill)', 'f33', 'GRAOS', false, termos);
    await medirPlano(browser, base, R, 'Pecuária (f26 Água Santa)', 'f26', 'PECUARIA', false, termos);
    await medirPlano(browser, base, R, 'Café (f23 Vereda Romaria)', 'f23', 'CAFE', true, termos);
    await cenarioPlanoPainel(browser, base, R);
    await cenarioPainelCartoes(browser, base, R);
    await cenarioRelatorios(browser, base, R);   /* v99 */
    await cenarioVoltar(browser, base, R);
    await cenarioPlanejamento(browser, base, R);
    await cenarioInsumos(browser, base, R);
  } finally { await browser.close(); srv.close(); }
  const itens = avaliar(R);
  const md = relatorio(itens, R);
  if (saida) {
    fs.mkdirSync(saida, { recursive: true });
    R.telas.forEach(t => { delete t.texto; });
    fs.writeFileSync(path.join(saida, 'checagem.json'), JSON.stringify({ itens, telas: R.telas }, null, 1));
    fs.writeFileSync(path.join(saida, 'checagem.md'), md);
  }
  console.log(soResumo ? md.split('\n').slice(-1)[0] : md);
  process.exit(itens.some(i => !i.ok) ? 1 : 0);
})().catch(e => { console.error('FALHOU: ' + e.stack); process.exit(2); });
