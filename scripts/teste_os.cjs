#!/usr/bin/env node
/*
 teste_os.cjs — prova da ORDEM DE SERVIÇO DE MÁQUINA (v104) do Boletim NCNaves.

 Roda SEM REDE, como um celular offline, a 390 px de largura. O banco é SIMULADO dentro da página
 (window.fetch trocado): NENHUMA chamada real à função os_maquina_abrir — cada chamada de verdade,
 com id novo, consumiria um número real de OS. Serve de trava: sai com código 1 quando qualquer
 prova falha.

 O que prova (decisões do Nilo em 30/12/2026 — sql/061-os-maquina.sql):
   a. Na tela "Qual é a sua atividade?" (Administrador) o cartão "Ordem de serviço" é o PRIMEIRO,
      acima do Café; com o código DIRETORIA (só leitura) ele não existe e a tela "os" não abre.
   b. Código de UMA unidade: a casa do gerente, do pós-colheita e do confinamento têm a MESMA porta
      (um toque) e o "‹ Voltar" devolve para a casa (c20).
   c. O pedido tem cinco coisas: "Enviar OS" nasce inativo e diz a próxima ação; o número da
      máquina que bate com o cadastro mostra o nome como conferência; número fora do cadastro é
      aceito sem aviso; o botão ativa NO LUGAR com os cinco dados; nenhum outro campo na tela.
   d. Conferência pelo diálogo único (dois botões, sem destaque, verbo no afirmativo).
   e. Sem número (offline) a tela diz que a OS está guardada e o botão do WhatsApp fica inativo;
      o toque nele não compartilha nada.
   f. A resposta simulada da função dá o número: "OS nº 0012", o botão ativa NO LUGAR (mesmo nó);
      a chamada vai para /rpc/os_maquina_abrir com p_id e p_payload, sem "Prefer".
   g. Repetição da fila (resposta perdida) não duplica: mesmo id, mesmo número, uma OS só.
   h. O envio só usa ARQUIVO PDF: navigator.share({files:[…]}) sem text e sem title, nome
      OS-0012-maquina-5.pdf; sem canShare, baixa o PDF e explica; nenhum wa.me em nenhum caso.
   i. O PDF abre no vendor/pdfjs com 1 página A5 e o texto traz o número, a máquina e
      "mangueira do pistão hidráulico" com acento e cedilha; um texto bem longo continua inteiro e
      dentro da folha.
   j. Administrador: "Qual fazenda?" lista as fazendas-mãe sem repetição (Vereda uma vez).
   k. Lista: linha com número, máquina e dia, prévia de uma linha e "Enviar PDF"; vazio pela função
      única; busca quando passa de 12; leitura do banco (simulada) traz a OS de outro aparelho.
   l. Zero diálogo nativo, zero erro de página, nenhuma fileira além de 390 px, nenhum termo de
      cobrança.

 Uso (na raiz do repositório):
   node scripts/teste_os.cjs
   node scripts/teste_os.cjs --json

 Precisa do pacote playwright (global) e do Chromium dele — mesma exigência de
 scripts/checar-poluicao.cjs. Não é parte do app.
*/
const fs = require('fs');
const path = require('path');
const http = require('http');
let pw;
try { pw = require('playwright'); } catch (e) { pw = require('/opt/node22/lib/node_modules/playwright'); }

const RAIZ = path.resolve(__dirname, '..');
const VP = { width: 390, height: 844 };
const CODIGOS = { f23: 'VR-7061', f22f: 'VF-6318', ADMIN: 'ADMIN-9561', DIRETORIA: 'DIRETORIA-8034', 'ATV:PECUARIA': 'PECU-5926' };
const provas = [];
const ok = (nome, passou, detalhe) => provas.push({ nome, ok: !!passou, detalhe: detalhe == null ? '' : String(detalhe) });
const PROIBIDO = /n[ãa]o fez|n[ãa]o realizou|pendente|atrasad|faltou|esqueceu|obrigat|erro de valida|sem permiss|acesso negado/i;
const DEFEITO = 'mangueira do pistão hidráulico';

function servir(dir) {
  return new Promise(res => {
    const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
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
/* Antes de o app carregar: nativos contados, fetch SIMULADO (o "banco" mora em window.__banco),
   navigator.share/canShare espionados e todo clique em <a> registrado (download ou wa.me). */
function preparar() {
  window.__nativos = 0; ['alert', 'confirm', 'prompt'].forEach(k => { window[k] = () => { window.__nativos++; return k === 'confirm' ? true : null; }; });
  window.__banco = { modo: 'offline', ultimo: 11, os: {}, chamadas: [], leitura: [] };
  const real = window.fetch.bind(window);
  window.fetch = async (url, op) => {
    const u = String(url);
    if (u.startsWith(location.origin)) return real(url, op);
    const B = window.__banco;
    if (u.includes('/rest/v1/rpc/os_maquina_abrir')) {
      const corpo = JSON.parse((op && op.body) || '{}');
      B.chamadas.push({ url: u, metodo: op && op.method, cab: Object.assign({}, op && op.headers), corpo });
      if (B.modo === 'offline') throw new TypeError('sem rede');
      if (B.modo === 'recusa') return new Response('{"message":"recusado"}', { status: 401 });
      if (!B.os[corpo.p_id]) B.os[corpo.p_id] = { numero: ++B.ultimo, payload: Object.assign({}, corpo.p_payload) };   /* mesma regra do banco: id repetido devolve o MESMO número */
      if (B.modo === 'perde') throw new TypeError('resposta perdida no caminho');
      return new Response(JSON.stringify(B.os[corpo.p_id].numero), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    if (u.includes('/rest/v1/os_maquina?') && B.modo !== 'offline') {
      B.chamadas.push({ url: u, leitura: true });
      return new Response(JSON.stringify(B.leitura), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    throw new TypeError('sem rede');
  };
  window.__share = { chamadas: [], pode: true };
  Object.defineProperty(navigator, 'canShare', { configurable: true, get: () => window.__share.pode ? (d => !!(d && d.files && d.files.length)) : undefined });
  Object.defineProperty(navigator, 'share', { configurable: true, value: d => { window.__share.chamadas.push({ chaves: Object.keys(d || {}), arquivos: ((d && d.files) || []).map(f => ({ nome: f.name, tipo: f.type, tam: f.size })), _files: (d && d.files) || [] }); return Promise.resolve(); } });
  window.__links = [];
  const clique = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { window.__links.push({ href: this.href, download: this.getAttribute('download') }); if (!this.getAttribute('download')) return clique.call(this); };
}
async function novaPagina(browser, base, acesso, sessao) {
  const ctx = await browser.newContext({ viewport: VP, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });
  await ctx.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', e => erros.push(String(e).split('\n')[0]));
  await ctx.addInitScript(preparar);
  await page.goto(base + '/index.html');
  await page.evaluate(([a, s]) => { localStorage.clear(); localStorage.setItem('bdf:acesso', JSON.stringify(a)); if (s) localStorage.setItem('bdf:sessao', JSON.stringify(s)); }, [acesso, sessao]);
  await page.reload(); await page.waitForTimeout(1100);
  await page.evaluate(() => { ritualPuladoSessao = true; });
  return { page, ctx, erros };
}
const texto = p => p.evaluate(() => document.querySelector('#app').innerText.replace(/\s+/g, ' '));
const botao = (p, sel) => p.evaluate(s => { const b = document.querySelector(s); if (!b) return null;
  return { inativo: b.classList.contains('acao-off') && b.getAttribute('aria-disabled') === 'true', falta: b.getAttribute('data-falta') || '', texto: b.textContent.trim() }; }, sel);
const toca = async (p, sel) => { await p.evaluate(s => document.querySelector(s).click(), sel); await p.waitForTimeout(80); };   /* toque em botão inativo (aria-disabled) */
const digita = async (p, sel, v) => { await p.fill(sel, v); await p.waitForTimeout(60); };
const larguraOk = p => p.evaluate(() => document.documentElement.scrollWidth <= 390 && [...document.querySelectorAll('#app *')].every(el => { const r = el.getBoundingClientRect(); return !r.width || r.right <= 390.5; }));
const sincronizar = async p => { await p.evaluate(async () => { for (let i = 0; i < 40 && syncOcupado; i++) await new Promise(r => setTimeout(r, 50)); await syncTudo(); }); await p.waitForTimeout(150); };
/* lê um PDF (bytes) com o pdf.js do repositório, dentro da página */
const lerPdf = (p, expr) => p.evaluate(async e => {
  const bytes = (0, eval)(e);
  const lib = await import(new URL('vendor/pdfjs/pdf.min.mjs', location.href).href);
  lib.GlobalWorkerOptions.workerSrc = new URL('vendor/pdfjs/pdf.worker.min.mjs', location.href).href;
  const doc = await lib.getDocument({ data: bytes.slice() }).promise;
  const pg = await doc.getPage(1), vp = pg.getViewport({ scale: 1 }), tc = await pg.getTextContent();
  const itens = tc.items.filter(i => i.str && i.str.trim());
  return { paginas: doc.numPages, w: vp.width, h: vp.height, cabecalho: String.fromCharCode(...bytes.slice(0, 8)),
    texto: itens.map(i => i.str).join(' ').replace(/\s+/g, ' '),
    fora: itens.filter(i => i.transform[4] < 19 || i.transform[4] + i.width > vp.width - 19 || i.transform[5] < 8 || i.transform[5] > vp.height - 20).map(i => i.str).slice(0, 5),
    menorCorpo: Math.min(...itens.map(i => Math.abs(i.transform[0]))) };
}, expr);

(async () => {
  const { srv, base } = await servir(RAIZ);
  const browser = await pw.chromium.launch();
  const todosErros = [], nativos = [];
  try {
    /* ---------- a. porta na tela de atividades (ADMIN) e ausência na DIRETORIA ---------- */
    const adm = await novaPagina(browser, base, { codigo: CODIGOS.ADMIN, chave: 'ADMIN' }, null);
    await adm.page.evaluate(() => entrarPeloAcesso()); await adm.page.waitForTimeout(200);
    const ent = await adm.page.evaluate(() => { const bs = [...document.querySelectorAll('#app .perfil-btn')];
      return { tela: telaAtual, primeiro: bs[0] ? bs[0].innerText.replace(/\s+/g, ' ') : '', iOS: bs.findIndex(b => b.dataset.osAbrir !== undefined), iCafe: bs.findIndex(b => b.dataset.atividade === 'CAFE') }; });
    ok('a. Administrador: o cartão "Ordem de serviço" é o primeiro da tela de atividades, acima do Café', ent.tela === 'entrada' && ent.iOS === 0 && ent.iCafe === 1 && /Ordem de serviço/.test(ent.primeiro) && /OS de máquina para oficina, torneadora ou loja/.test(ent.primeiro), `${ent.primeiro} · OS=${ent.iOS} Café=${ent.iCafe}`);

    const dir = await novaPagina(browser, base, { codigo: CODIGOS.DIRETORIA, chave: 'DIRETORIA' }, null);
    await dir.page.evaluate(() => entrarPeloAcesso()); await dir.page.waitForTimeout(200);
    const d1 = await dir.page.evaluate(() => { const painel = telaAtual; ir('entrada'); const n = document.querySelectorAll('#app [data-os-abrir]').length; ir('os'); return { painel, n, depois: telaAtual, estado: estadoAcao('os_maquina') }; });
    ok('a. Diretoria (só leitura): sem cartão de OS, ação "oculto" e a tela "os" não abre', d1.n === 0 && d1.estado === 'oculto' && d1.depois !== 'os', `cartões=${d1.n} · ${d1.estado} · ir("os") → ${d1.depois}`);
    todosErros.push(...dir.erros); nativos.push(await dir.page.evaluate(() => window.__nativos)); await dir.ctx.close();

    /* ---------- b. código de UMA unidade: mesma porta nas três casas ---------- */
    const ger = await novaPagina(browser, base, { codigo: CODIGOS.f23, chave: 'f23' }, null);
    const { page } = ger;
    await page.evaluate(() => entrarPeloAcesso()); await page.waitForTimeout(250);
    const casa = await page.evaluate(() => ({ tela: telaAtual, papel: sessao && sessao.papel, portas: [...document.querySelectorAll('#app [data-os-abrir]')].map(b => b.outerHTML) }));
    const outras = await page.evaluate(() => { const fz = sessao.fazendaId, s0 = sessao; const r = {};
      sessao = { ...s0, papel: 'pos' }; r.pos = (vCasaPos().match(/<button[^>]*data-os-abrir[^>]*>[^<]*<\/button>/) || [''])[0];
      sessao = { userId: 'u5', papel: 'conf', atividade: 'CONFINAMENTO', fazendaId: 'f22f', nome: 'x' }; r.conf = (vCasaConf().match(/<button[^>]*data-os-abrir[^>]*>[^<]*<\/button>/) || [''])[0];
      sessao = s0; return r; });
    ok('b. Código da unidade (VR-7061) cai direto na casa e ela tem UMA porta para a OS', casa.tela === 'casa' && casa.papel === 'gerente' && casa.portas.length === 1, `${casa.tela} · ${casa.papel} · portas=${casa.portas.length}`);
    ok('b. A porta é o MESMO componente nas três casas (gerente, pós-colheita, confinamento)', !!casa.portas[0] && casa.portas[0] === outras.pos && casa.portas[0] === outras.conf, casa.portas[0] || 'sem porta');
    await page.click('#app [data-os-abrir]'); await page.waitForTimeout(150);
    const t1 = await texto(page);
    ok('b. Um toque abre a tela da OS: botão "Abrir OS" e lista vazia pela função única, nomeando a fazenda', (await page.evaluate(() => telaAtual)) === 'os' && /Abrir OS/.test(t1) && /Sem ordem de serviço registrada em Vereda Romaria\./.test(t1), t1.slice(0, 200));
    await page.click('#app .topo [data-voltar]'); await page.waitForTimeout(120);
    ok('b. "‹ Voltar" devolve para a casa de onde a pessoa veio (c20)', (await page.evaluate(() => telaAtual)) === 'casa');

    /* ---------- c. o pedido: cinco coisas ---------- */
    await page.click('#app [data-os-abrir]'); await page.waitForTimeout(100);
    await page.click('#bt-os-nova'); await page.waitForTimeout(120);
    const f0 = await page.evaluate(() => ({ campos: [...document.querySelectorAll('#app input, #app textarea, #app select')].map(e => e.id), chips: [...document.querySelectorAll('#app .chip')].map(c => c.textContent.trim()),
      modo: document.querySelector('#os-maq').getAttribute('inputmode'), dica: document.querySelector('#os-defeito').getAttribute('placeholder'), txt: document.querySelector('#app').innerText }));
    ok('c. O pedido tem só os campos da OS em papel: número da máquina, o que quebrou e nome (dia automático, parada em chips, sem campo de fazenda)',
      f0.campos.join(',') === 'os-maq,os-defeito,os-destino,os-nome' && f0.chips.join(',') === 'SIM,NÃO' && f0.modo === 'numeric' && /Dia: \d\d\/\d\d\/\d{4}/.test(f0.txt) && /Vereda Romaria/.test(f0.txt), `${f0.campos.join(',')} · chips ${f0.chips.join('/')} · ${f0.modo}`);
    ok('c. Dica do campo: "Do seu jeito. Exemplo: pino do engate"', f0.dica === 'Do seu jeito. Exemplo: pino do engate', f0.dica);
    await page.evaluate(() => { document.querySelector('#bt-os-enviar').__mesmo = true; });
    const b0 = await botao(page, '#bt-os-enviar');
    ok('c. "Enviar OS" nasce inativo e diz a próxima ação', b0 && b0.inativo && b0.texto === 'Enviar OS' && /número pintado na máquina/.test(b0.falta), b0 && b0.falta);
    await toca(page, '#bt-os-enviar');
    ok('c. O toque no botão inativo não envia nada e não abre diálogo', await page.evaluate(() => !document.querySelector('#dialogo') && (D.osMaquina || []).length === 0));
    await digita(page, '#os-maq', '9999');
    const semCad = await page.evaluate(() => ({ nome: document.querySelector('#os-maq-nome').textContent, avisos: document.querySelectorAll('#app [data-aviso-inline]').length }));
    ok('c. Número fora do cadastro é aceito sem aviso', semCad.nome === '' && semCad.avisos === 0 && /parada/.test((await botao(page, '#bt-os-enviar')).falta));
    await digita(page, '#os-maq', '05');
    const comCad = await page.evaluate(() => document.querySelector('#os-maq-nome').textContent);
    ok('c. Número que bate com o cadastro mostra o nome da máquina como conferência', /COD 5\)/.test(comCad), comCad);
    await page.click('#app [data-os-parada="SIM"]'); await page.waitForTimeout(60);
    const b1 = await botao(page, '#bt-os-enviar');
    await digita(page, '#os-defeito', DEFEITO);
    const b2d = await botao(page, '#bt-os-enviar');
    await digita(page, '#os-destino', 'Torneadora São José');
    const b2 = await botao(page, '#bt-os-enviar');
    await digita(page, '#os-nome', 'José Antônio');
    const b3 = await page.evaluate(() => { const b = document.querySelector('#bt-os-enviar'); return { ativo: !b.classList.contains('acao-off') && !b.hasAttribute('aria-disabled'), mesmo: b.__mesmo === true, sim: document.querySelector('[data-os-parada="SIM"]').classList.contains('on') }; });
    ok('c. A cada dado o botão pede o seguinte ("o que quebrou" → "para onde vai a OS" → "seu nome") e, com todos, ativa NO LUGAR (mesmo nó)', /o que quebrou/i.test(b1.falta) && /para onde vai a OS/i.test(b2d.falta) && /seu nome/i.test(b2.falta) && b3.ativo && b3.mesmo && b3.sim, `${b1.falta} → ${b2.falta} → ativo=${b3.ativo} mesmo nó=${b3.mesmo}`);
    ok('c. Formulário sem fileira além de 390 px', await larguraOk(page));

    /* ---------- d. conferência ---------- */
    await page.click('#bt-os-enviar'); await page.waitForTimeout(120);
    const dlg = await page.evaluate(() => { const d = document.querySelector('#dialogo'); if (!d) return null;
      return { pergunta: d.querySelector('.pergunta').textContent, botoes: [...d.querySelectorAll('button')].map(b => ({ t: b.textContent.trim(), sec: b.classList.contains('sec') })), campos: d.querySelectorAll('input,textarea,select').length, txt: d.innerText }; });
    ok('d. Conferência pelo diálogo único: pergunta com "?", dois botões neutros ("Revisar" · "Enviar OS"), nenhum campo, o pedido nos detalhes',
      !!dlg && /\?$/.test(dlg.pergunta) && dlg.botoes.length === 2 && dlg.botoes[0].t === 'Revisar' && dlg.botoes[1].t === 'Enviar OS' && dlg.botoes.every(b => b.sec) && dlg.campos === 0 && dlg.txt.includes(DEFEITO) && /Máquina 5/.test(dlg.txt), dlg && dlg.pergunta);
    await page.click('#bt-dialogo-nao'); await page.waitForTimeout(80);
    ok('d. "Revisar" fecha o diálogo e nada é gravado', await page.evaluate(() => !document.querySelector('#dialogo') && (D.osMaquina || []).length === 0 && document.querySelector('#os-defeito').value.length > 0));

    /* ---------- e. sem número (offline) ---------- */
    await page.click('#bt-os-enviar'); await page.waitForTimeout(100);
    await page.click('#bt-dialogo-sim'); await page.waitForTimeout(500);
    const e1 = await page.evaluate(() => { const o = (D.osMaquina || [])[0] || {}; document.querySelector('#bt-os-zap').__mesmo = true; document.querySelector('#os-numero').__mesmo = true;
      return { n: (D.osMaquina || []).length, o, fila: syncFila.filter(x => x.t === 'os').map(x => x.id), txt: document.querySelector('#app').innerText.replace(/\s+/g, ' '), rasc: localStorage.getItem('bdf:rascos'), nome: localStorage.getItem('bdf:osNome') }; });
    ok('e. "Enviar OS" grava a OS no aparelho (unidadeId = fazenda-mãe, máquina sem zero à esquerda, cadastro casado) e põe na fila offline',
      e1.n === 1 && e1.fila.length === 1 && e1.fila[0] === e1.o.id && e1.o.unidadeId === 'f23' && e1.o.fazendaNome === 'Vereda Romaria' && e1.o.maquinaNumero === '5' && e1.o.maquinaId === 'm005' && e1.o.parada === 'SIM' && e1.o.defeito === DEFEITO && e1.o.solicitante === 'José Antônio' && /^\d{4}-\d\d-\d\d$/.test(e1.o.data) && !e1.o.numero,
      JSON.stringify({ un: e1.o.unidadeId, maq: e1.o.maquinaNumero, id: e1.o.maquinaId, fila: e1.fila.length }));
    ok('e. O nome fica lembrado no aparelho e o pedido começado some', e1.nome === 'José Antônio' && !e1.rasc);
    const zap0 = await botao(page, '#bt-os-zap');
    ok('e. Sem número, a tela diz que a OS está guardada no aparelho e que o número sai com sinal — sem culpar ninguém',
      /OS aguardando número/.test(e1.txt) && /guardado neste aparelho/i.test(e1.txt) && /O número da OS sai quando o celular pegar sinal/.test(e1.txt) && /Tentar enviar agora/.test(e1.txt) && !/enviad[ao]/i.test(e1.txt.replace(/Depois de enviada/g, '')) && !PROIBIDO.test(e1.txt), e1.txt.slice(0, 260));
    ok('e. OS sem número NÃO libera o WhatsApp: botão inativo, com o motivo', zap0 && zap0.inativo && /Enviar no WhatsApp/.test(zap0.texto) && /número da OS sai/.test(zap0.falta), zap0 && zap0.falta);
    await toca(page, '#bt-os-zap');
    ok('e. O toque no botão inativo não compartilha nem baixa nada', await page.evaluate(() => window.__share.chamadas.length === 0 && window.__links.length === 0));

    /* ---------- g (1ª parte). resposta perdida: o banco numerou, o aparelho não soube ---------- */
    await page.evaluate(() => { window.__banco.modo = 'perde'; });
    await sincronizar(page);
    const g1 = await page.evaluate(() => ({ num: D.osMaquina[0].numero, fila: syncFila.filter(x => x.t === 'os').length, banco: Object.keys(window.__banco.os).length }));
    ok('g. Resposta perdida no caminho: a OS continua na fila, sem número no aparelho', !g1.num && g1.fila === 1 && g1.banco === 1, JSON.stringify(g1));

    /* ---------- f. a função responde: número e botão no lugar ---------- */
    await page.evaluate(() => { window.__banco.modo = 'ok'; });
    await page.click('#bt-enviar-agora'); await page.waitForTimeout(900);
    const f1 = await page.evaluate(() => { const b = document.querySelector('#bt-os-zap'), n = document.querySelector('#os-numero'), o = D.osMaquina[0];
      return { num: o.numero, sinc: !!o.sincEm, txtNum: n.textContent, ativo: !b.classList.contains('acao-off') && !b.hasAttribute('aria-disabled'), mesmoBt: b.__mesmo === true, mesmoNum: n.__mesmo === true,
        fila: syncFila.filter(x => x.t === 'os').length, faixa: document.querySelector('#os-faixa').innerText.replace(/\s+/g, ' '), n: D.osMaquina.length, banco: Object.keys(window.__banco.os).length,
        ch: window.__banco.chamadas.filter(c => !c.leitura) }; });
    ok('f. A resposta da função dá o número: "OS nº 0012" em destaque e recibo gravado', f1.num === 12 && f1.sinc && f1.txtNum === 'OS nº 0012' && f1.fila === 0 && /OS enviada/.test(f1.faixa), `${f1.txtNum} · ${f1.faixa}`);
    ok('f. O botão do WhatsApp ativa NO LUGAR (mesmo nó do botão e do número, sem redesenhar a tela)', f1.ativo && f1.mesmoBt && f1.mesmoNum);
    const c0 = f1.ch[0] || {}, cab = Object.keys(c0.cab || {}).map(k => k.toLowerCase());
    ok('f. Chamada: POST /rest/v1/rpc/os_maquina_abrir com p_id e p_payload (nomes exatos), apikey + Authorization + Content-Type e SEM "Prefer"',
      /\/rest\/v1\/rpc\/os_maquina_abrir$/.test(c0.url || '') && c0.metodo === 'POST' && Object.keys(c0.corpo || {}).join(',') === 'p_id,p_payload' && cab.includes('apikey') && cab.includes('authorization') && cab.includes('content-type') && !cab.includes('prefer')
      && ['unidadeId', 'maquinaNumero', 'maquinaId', 'maquinaNome', 'data', 'parada', 'defeito', 'solicitante'].every(k => k in c0.corpo.p_payload) && c0.corpo.p_payload.parada === 'SIM',
      `${c0.metodo} ${c0.url} · ${cab.join(',')}`);
    ok('g. Repetição da fila não duplica: 3 tentativas, sempre o MESMO id, uma OS no aparelho, uma no banco, o mesmo número', f1.ch.length === 3 && new Set(f1.ch.map(c => c.corpo.p_id)).size === 1 && f1.n === 1 && f1.banco === 1 && f1.num === 12, `tentativas=${f1.ch.length} · aparelho=${f1.n} · banco=${f1.banco}`);
    await page.evaluate(() => { syncFila.push({ t: 'os', id: D.osMaquina[0].id }); });
    await sincronizar(page);
    const g2 = await page.evaluate(() => ({ num: D.osMaquina[0].numero, n: D.osMaquina.length, banco: Object.keys(window.__banco.os).length, fila: syncFila.filter(x => x.t === 'os').length, ultimo: window.__banco.ultimo }));
    ok('g. Item repetido na fila depois do número: sai da fila sem gastar número novo', g2.num === 12 && g2.n === 1 && g2.banco === 1 && g2.fila === 0 && g2.ultimo === 12, JSON.stringify(g2));

    /* ---------- h. envio: só arquivo PDF ---------- */
    await page.click('#bt-os-zap'); await page.waitForTimeout(150);
    const h1 = await page.evaluate(() => ({ sh: window.__share.chamadas.map(c => ({ chaves: c.chaves, arquivos: c.arquivos })), links: window.__links.slice() }));
    const s0 = h1.sh[0] || { chaves: [], arquivos: [] };
    ok('h. "Enviar no WhatsApp" chama navigator.share SÓ com o arquivo: {files:[OS-0012-maquina-5.pdf]}, application/pdf, sem text e sem title',
      h1.sh.length === 1 && s0.chaves.join(',') === 'files' && s0.arquivos.length === 1 && s0.arquivos[0].nome === 'OS-0012-maquina-5.pdf' && s0.arquivos[0].tipo === 'application/pdf' && s0.arquivos[0].tam > 1500 && h1.links.length === 0, JSON.stringify(s0));
    await page.evaluate(() => { window.__share.pode = false; window.__shareReal = navigator.share; Object.defineProperty(navigator, 'share', { configurable: true, value: undefined }); });
    await page.click('#bt-os-zap'); await page.waitForTimeout(200);
    await page.evaluate(() => { Object.defineProperty(navigator, 'share', { configurable: true, value: window.__shareReal }); });
    const h2 = await page.evaluate(() => { const z = document.querySelector('#os-abrir-zap'); return { sh: window.__share.chamadas.length, links: window.__links.slice(), aviso: (document.querySelector('#os-zap-apos .aviso') || {}).textContent || '', zap: z ? { href: z.getAttribute('href'), alt: z.getBoundingClientRect().height, txt: z.textContent } : null }; });
    ok('h. Aparelho que não compartilha arquivo: baixa o PDF (link com download), explica como anexar e oferece "Abrir o WhatsApp" (link sem texto nenhum, ≥ 44 px)',
      h2.sh === 1 && h2.links.length === 1 && h2.links[0].download === 'OS-0012-maquina-5.pdf' && /^blob:/.test(h2.links[0].href) && /OS-0012-maquina-5\.pdf foi salvo/.test(h2.aviso) && /anexe/.test(h2.aviso) && h2.zap && h2.zap.href === 'https://wa.me/' && h2.zap.alt >= 44 && h2.zap.txt === 'Abrir o WhatsApp', h2.aviso + ' · ' + JSON.stringify(h2.zap));
    /* v105: aparelho com share mas SEM canShare (iPhone antigo) e share que recusa o arquivo */
    await page.evaluate(() => { window.__share.pode = true; window.__share.chamadas = []; window.__links = []; Object.defineProperty(navigator, 'canShare', { configurable: true, get: () => undefined }); });
    await page.click('#bt-os-zap'); await page.waitForTimeout(150);
    const h3 = await page.evaluate(() => ({ sh: window.__share.chamadas.map(c => c.chaves.join(',')), links: window.__links.length, apos: document.querySelector('#os-zap-apos').innerHTML }));
    ok('h. Aparelho com share e sem canShare: tenta o share do arquivo do mesmo jeito (só files) e limpa o aviso anterior', h3.sh.length === 1 && h3.sh[0] === 'files' && h3.links === 0 && h3.apos === '', JSON.stringify(h3.sh));
    await page.evaluate(() => { Object.defineProperty(navigator, 'share', { configurable: true, value: () => Promise.reject(Object.assign(new Error('x'), { name: 'NotAllowedError' })) }); });
    await page.click('#bt-os-zap'); await page.waitForTimeout(200);
    const h4 = await page.evaluate(() => ({ links: window.__links.slice(), zap: !!document.querySelector('#os-abrir-zap') }));
    ok('h. Share recusado pelo aparelho: o PDF é salvo e a tela oferece "Abrir o WhatsApp" — o toque nunca fica sem resposta', h4.links.length === 1 && h4.links[0].download === 'OS-0012-maquina-5.pdf' && h4.zap, JSON.stringify(h4));
    await page.evaluate(() => { Object.defineProperty(navigator, 'share', { configurable: true, value: window.__shareReal }); Object.defineProperty(navigator, 'canShare', { configurable: true, get: () => window.__share.pode ? (d => !!(d && d.files && d.files.length)) : undefined }); window.__share.chamadas = []; window.__links = []; });
    const fonte = await page.evaluate(() => [osMandarPdf, osClique, osEnviar, vOSVer, vOSCasa, osPdf, osRepintar].map(f => f.toString()).join('\n'));
    ok('h. O código da OS não tem caminho de texto: nenhum "wa.me" com text, nenhum share com text/title, nenhum resumoWhats', !/wa\.me\/[^"]/.test(fonte) && !/[?&]text=/.test(fonte) && !/share\(\{[^}]*(text|title)/.test(fonte) && !/resumoWhats|abrirWhats/.test(fonte) && /share\(\{files:\[arq\]\}\)/.test(fonte));
    await page.evaluate(() => { window.__share.pode = true; });

    /* ---------- i. o PDF ---------- */
    const p1 = await lerPdf(page, 'osPdf(D.osMaquina[0])');
    ok('i. O PDF abre no vendor/pdfjs: PDF 1.4, 1 página A5 em pé (148 × 210 mm)', p1.paginas === 1 && /^%PDF-1\.4/.test(p1.cabecalho) && Math.abs(p1.w - 419.53) < 0.6 && Math.abs(p1.h - 595.28) < 0.6, `${p1.cabecalho.trim()} · ${p1.paginas} pág · ${p1.w.toFixed(1)} × ${p1.h.toFixed(1)} pt`);
    ok('i. Texto extraído traz o número (0012), a máquina (5 + nome) e "mangueira do pistão hidráulico" com acento e cedilha',
      p1.texto.includes('0012') && /NÚMERO DA MÁQUINA/.test(p1.texto) && /\b5\b/.test(p1.texto) && /Trator MF 265 \(COD 5\)/.test(p1.texto) && p1.texto.includes(DEFEITO) && p1.texto.includes('José Antônio') && p1.texto.includes('Vereda Romaria'), p1.texto.slice(0, 330));
    const pd = await lerPdf(page, 'osPdf(Object.assign({}, D.osMaquina[0], { destino: "" }))');
    ok('i. v105 — o PDF traz para onde a OS vai ("VAI PARA … Torneadora São José"); OS antiga, sem destino, sai sem a casa e continua em 1 página',
      /VAI PARA/.test(p1.texto) && p1.texto.includes('Torneadora São José') && pd.paginas === 1 && !/VAI PARA/.test(pd.texto) && pd.texto.includes('José Antônio'), '');
    const jd = await page.evaluate(() => { osRasc = osNovoRasc(); const h = vOSForm(); osRasc = null; osSalvarRasc(); return { usados: osDestinosUsados(), chip: /data-os-destino="Torneadora São José"/.test(h) }; });
    ok('v105 — destino já usado neste aparelho vira chip no pedido seguinte (um toque preenche)', jd.usados.includes('Torneadora São José') && jd.usados.length <= 6 && jd.chip, jd.usados.join(' · '));
    ok('i. v106 — a OS é nossa: faixas 1 (pedido), 2 (autorização), 3 (recebimento) e 4 (fechamento), aviso ao prestador, e NENHUM espaço para a oficina preencher',
      ['ORDEM DE SERVIÇO', 'Grupo LGS · sem o número, a oficina não recebe', 'Nº DA OS', '1 · Pedido feito no aplicativo', 'DIA', 'A MÁQUINA ESTÁ PARADA?', 'SIM', 'NÃO', 'FAZENDA', 'O QUE QUEBROU', 'QUEM PEDIU',
        '2 · Autorização — só a nossa empresa preenche', 'QUEM AUTORIZOU', 'VALOR ORÇADO R$', '3 · Recebimento — quem recebe o serviço de volta', 'NOME', 'Peça velha voltou', 'Ficou bom', 'Não ficou',
        '4 · Fechamento — escritório', 'Nº DA NOTA', 'VALOR FINAL R$', 'PRESTADOR DE SERVIÇO: não escreva nesta OS.', 'A nota deve trazer o número desta OS.',
        'OS aberta pelo aplicativo Boletim em '].every(s => p1.texto.includes(s)) && /em \d\d\/\d\d\/\d{4} \d\d:\d\d/.test(p1.texto) && p1.fora.length === 0
        && !/A oficina preenche|O que foi feito|Extra 1|pode fazer/.test(p1.texto),
      ['2 · Autorização — só a nossa empresa preenche', '4 · Fechamento — escritório', 'PRESTADOR DE SERVIÇO: não escreva nesta OS.'].filter(s => !p1.texto.includes(s)).join(' | ') || 'todos os rótulos presentes; nada fora da folha');
    const palavras = Array.from({ length: 150 }, (_, i) => 'peça' + (i + 1));
    const longo = 'Vazamento de óleo na ' + DEFEITO + ' — ' + palavras.join(' ') + ' Fim-do-relato.';
    await page.evaluate(t => { window.__osLonga = { ...D.osMaquina[0], defeito: t, numero: 12345, maquinaNumero: '1234', maquinaNome: 'Colhedora de café automotriz com nome bem comprido para testar a quebra (COD 1234)' }; }, longo);
    const p2 = await lerPdf(page, 'osPdf(window.__osLonga)');
    const faltam = palavras.filter(w => !new RegExp('\\b' + w + '\\b').test(p2.texto));
    ok(`i. Texto bem longo (${longo.length} caracteres) continua INTEIRO, numa página só e dentro da folha`, p2.paginas === 1 && faltam.length === 0 && p2.texto.includes('Fim-do-relato.') && p2.texto.includes(DEFEITO) && p2.fora.length === 0 && p2.texto.includes('VALOR FINAL R$') && p2.texto.includes('PRESTADOR DE SERVIÇO') && p2.texto.includes('Não ficou'),
      `faltam ${faltam.length} palavras · fora da folha: ${p2.fora.length} · menor corpo ${p2.menorCorpo.toFixed(1)} pt`);
    const palavrao = 'x'.repeat(400);
    await page.evaluate(t => { window.__osLonga2 = { ...D.osMaquina[0], defeito: t }; }, palavrao);
    const p3 = await lerPdf(page, 'osPdf(window.__osLonga2)');
    ok('i. Palavra sem espaço maior que a linha é quebrada, não vaza da moldura e não some', p3.fora.length === 0 && (p3.texto.match(/x/g) || []).length >= 400, `${(p3.texto.match(/x/g) || []).length} letras · fora: ${p3.fora.length}`);
    const nomes = await page.evaluate(() => ({ a: osNum(12), b: osNum(12345), c: osNomeArquivo(window.__osLonga), d: osNum(0) }));
    ok('i. Número com 4 dígitos e zeros à esquerda; passa de 9999 sem quebrar', nomes.a === '0012' && nomes.b === '12345' && nomes.c === 'OS-12345-maquina-1234.pdf' && p2.texto.includes('12345'), JSON.stringify(nomes));

    /* ---------- k. lista ---------- */
    await page.click('#app .topo [data-voltar]'); await page.waitForTimeout(150);
    const k1 = await page.evaluate(() => { const li = document.querySelector('#os-lista li[data-os-linha]'); if (!li) return null; const pv = li.querySelector('.os-previa'), bt = li.querySelector('[data-os-zap]');
      return { txt: li.innerText.replace(/\s+/g, ' '), umaLinha: pv.getBoundingClientRect().height < 26, btAtivo: !bt.classList.contains('acao-off'), btTxt: bt.textContent.trim(), alvo: Math.min(bt.getBoundingClientRect().height, li.querySelector('[data-os-ver]').getBoundingClientRect().height), busca: !!document.querySelector('#os-busca') }; });
    ok('k. Lista compacta: "OS nº 0012 · máquina 5 · dia", prévia de uma linha do defeito e "Enviar PDF" (alvos ≥ 44 px)', !!k1 && /OS nº 0012/.test(k1.txt) && /máquina 5/.test(k1.txt) && /\d\d\/\d\d\/\d{4}/.test(k1.txt) && k1.txt.includes(DEFEITO) && k1.umaLinha && k1.btAtivo && k1.btTxt === 'Enviar PDF' && k1.alvo >= 44 && !k1.busca, k1 && k1.txt);
    await page.click('#os-lista [data-os-zap]'); await page.waitForTimeout(120);
    ok('k. "Enviar PDF" da lista manda o mesmo arquivo de novo', await page.evaluate(() => { const c = window.__share.chamadas; const u = c[c.length - 1]; return c.length === 1 && u.chaves.join(',') === 'files' && u.arquivos[0].nome === 'OS-0012-maquina-5.pdf'; }));
    /* leitura do banco (simulada): OS de outro aparelho da mesma fazenda entra; de outra fazenda, o filtro é do banco */
    await page.evaluate(() => { window.__banco.leitura = [{ numero: 13, criado_em: '2026-12-30T15:00:00Z', payload: { id: 'osoutro1', unidadeId: 'f23', fazendaNome: 'Vereda Romaria', maquinaNumero: '45', data: '2026-12-30', parada: 'NAO', defeito: 'pino do engate', solicitante: 'Maria', numero: 13 } }]; });
    await sincronizar(page);
    const k2 = await page.evaluate(() => ({ linhas: [...document.querySelectorAll('#os-lista li[data-os-linha]')].map(li => li.innerText.replace(/\s+/g, ' ').slice(0, 40)), url: (window.__banco.chamadas.filter(c => c.leitura).pop() || {}).url || '' }));
    ok('k. Leitura do banco: a OS de outro aparelho da fazenda aparece (mais nova primeiro); pedido filtrado pela fazenda-mãe, 200 mais recentes',
      k2.linhas.length === 2 && /0013/.test(k2.linhas[0]) && /0012/.test(k2.linhas[1]) && /unidade_id=in\.\(f23\)/.test(k2.url) && /limit=200/.test(k2.url) && /order=numero\.desc/.test(k2.url), k2.linhas.join(' | '));
    await page.evaluate(() => { for (let i = 0; i < 24; i++) D.osMaquina.push({ id: 'osx' + i, numero: 100 + i, unidadeId: 'f23', fazendaNome: 'Vereda Romaria', maquinaNumero: String(20 + i), data: '2026-12-01', parada: 'NAO', defeito: i === 7 ? 'correia da colhedora' : 'defeito ' + i, solicitante: 'x' }); ir('os'); });
    await page.waitForTimeout(100);
    await digita(page, '#os-busca', 'correia');
    const k3 = await page.evaluate(() => ({ vis: [...document.querySelectorAll('#os-lista li[data-os-linha]')].filter(li => li.getClientRects().length).length, total: document.querySelectorAll('#os-lista li[data-os-linha]').length, mais: (document.querySelector('#bt-os-todas') || {}).textContent || '' }));
    ok('k. Lista com mais de 12 OS ganha busca (por número, máquina ou defeito) e mostra as 20 mais novas + "＋N mais antigas"', k3.total === 26 && k3.vis === 1 && /＋6 mais antigas/.test(k3.mais), JSON.stringify(k3));
    await digita(page, '#os-busca', '');
    ok('k. Lista sem fileira além de 390 px', await larguraOk(page), await page.evaluate(() => [...document.querySelectorAll('#app *')].filter(el => el.getBoundingClientRect().width && el.getBoundingClientRect().right > 390.5).slice(0, 3).map(el => el.tagName + '#' + el.id + '.' + el.className + ' ' + Math.round(el.getBoundingClientRect().right)).join(' | ') + ' sw=' + document.documentElement.scrollWidth));
    ok('l. Telas da OS sem termo de cobrança', !PROIBIDO.test(await texto(page)));
    todosErros.push(...ger.erros); nativos.push(await page.evaluate(() => window.__nativos)); await ger.ctx.close();

    /* ---------- recusa do banco (401): fica na fila, com o código, e não libera o WhatsApp ---------- */
    const rec = await novaPagina(browser, base, { codigo: CODIGOS.f22f, chave: 'f22f' }, null);
    await rec.page.evaluate(() => entrarPeloAcesso()); await rec.page.waitForTimeout(250);
    const rc0 = await rec.page.evaluate(() => ({ papel: sessao && sessao.papel, porta: document.querySelectorAll('#app [data-os-abrir]').length }));
    await rec.page.click('#app [data-os-abrir]'); await rec.page.click('#bt-os-nova'); await rec.page.waitForTimeout(100);
    await digita(rec.page, '#os-maq', '9998'); await rec.page.click('#app [data-os-parada="NAO"]'); await digita(rec.page, '#os-defeito', 'pneu furado'); await digita(rec.page, '#os-destino', 'Borracharia Central'); await digita(rec.page, '#os-nome', 'Ana');
    await rec.page.evaluate(() => { window.__banco.modo = 'recusa'; });
    await rec.page.click('#bt-os-enviar'); await rec.page.waitForTimeout(80); await rec.page.click('#bt-dialogo-sim'); await rec.page.waitForTimeout(700);
    await sincronizar(rec.page);
    const rc = await rec.page.evaluate(() => ({ o: D.osMaquina[0], fila: syncFila.filter(x => x.t === 'os')[0] || {}, txt: document.querySelector('#app').innerText.replace(/\s+/g, ' '), zap: document.querySelector('#bt-os-zap').classList.contains('acao-off') }));
    ok('Confinamento (VF-6318): a casa tem a porta e a OS sai pela fazenda-mãe (Vereda), não pela unidade', rc0.papel === 'conf' && rc0.porta === 1 && rc.o.unidadeId === 'f22' && rc.o.fazendaNome === 'Vereda' && rc.o.parada === 'NAO' && rc.o.maquinaId === '', `${rc.o.unidadeId} · ${rc.o.fazendaNome}`);
    ok('Recusa do banco (401): a OS fica na fila com o código da recusa, a tela diz que nada se perdeu e o WhatsApp continua inativo', !rc.o.numero && rc.fila.http === 401 && rc.fila.tent >= 1 && /Aguardando envio/.test(rc.txt) && /respondeu 401/.test(rc.txt) && /Nada se perdeu/.test(rc.txt) && rc.zap && !PROIBIDO.test(rc.txt), rc.txt.slice(0, 200));
    /* ---------- rede de segurança: OS local sem número e FORA da fila (aparelho fechou entre gravar e enfileirar) ---------- */
    await rec.page.evaluate(() => { syncFila = syncFila.filter(x => x.t !== 'os'); syncSalvarFila(); window.__banco.modo = 'ok'; window.__banco.chamadas = []; });
    const orf0 = await rec.page.evaluate(() => ({ num: D.osMaquina[0].numero, fila: syncFila.filter(x => x.t === 'os').length }));
    await sincronizar(rec.page); await sincronizar(rec.page);
    const orf = await rec.page.evaluate(() => ({ n: D.osMaquina.length, num: D.osMaquina[0].numero, id: D.osMaquina[0].id, fila: syncFila.filter(x => x.t === 'os').length, banco: Object.keys(window.__banco.os).length, noBanco: !!window.__banco.os[D.osMaquina[0].id], ch: window.__banco.chamadas.filter(c => !c.leitura).length, zap: document.querySelector('#bt-os-zap') ? document.querySelector('#bt-os-zap').classList.contains('acao-off') : null }));
    ok('OS órfã (sem número e fora da fila) volta para a fila sozinha: recebe o número na sincronização seguinte, uma chamada só, sem duplicar', !orf0.num && orf0.fila === 0 && orf.num === 12 && orf.n === 1 && orf.fila === 0 && orf.banco === 1 && orf.noBanco && orf.ch === 1 && orf.zap === false, `antes: fila=${orf0.fila} · depois: nº=${orf.num} · chamadas=${orf.ch} · banco=${orf.banco}`);
    todosErros.push(...rec.erros); nativos.push(await rec.page.evaluate(() => window.__nativos)); await rec.ctx.close();

    /* ---------- j. Administrador: qual fazenda? ---------- */
    const pa = adm.page;
    await pa.click('#app [data-os-abrir]'); await pa.waitForTimeout(120);
    await pa.click('#bt-os-nova'); await pa.waitForTimeout(120);
    const j1 = await pa.evaluate(() => { const s = document.querySelector('#os-fz'); if (!s) return null; const ops = [...s.options].slice(1).map(o => o.textContent);
      return { rot: (document.querySelector('label[for="os-fz"]') || {}).textContent, ops, unicos: new Set(ops).size, maes: new Set(D.fazendas.map(f => maeDe(f).id)).size, vereda: ops.filter(n => n === 'Vereda').length, primeira: s.options[0].textContent, valor: s.value }; });
    ok('j. Administrador: "Qual fazenda?" com as fazendas-mãe sem repetição (Vereda uma vez, não três), nada escolhido de antemão', !!j1 && /Qual fazenda\?/i.test(j1.rot) && j1.ops.length === j1.unicos && j1.ops.length === j1.maes && j1.vereda === 1 && /toque para escolher/.test(j1.primeira) && j1.valor === '', j1 && `${j1.ops.length} fazendas · Vereda ×${j1.vereda}`);
    const j2 = await botao(pa, '#bt-os-enviar');
    ok('j. Sem fazenda, "Enviar OS" pede a fazenda primeiro', j2 && j2.inativo && /de qual fazenda/i.test(j2.falta), j2 && j2.falta);
    await pa.selectOption('#os-fz', { label: 'Vereda' }); await digita(pa, '#os-maq', '45'); await pa.click('#app [data-os-parada="SIM"]'); await digita(pa, '#os-defeito', 'pino do engate'); await digita(pa, '#os-destino', 'Loja de peças'); await digita(pa, '#os-nome', 'Escritório');
    await pa.click('#bt-os-enviar'); await pa.waitForTimeout(80); await pa.click('#bt-dialogo-sim'); await pa.waitForTimeout(500);
    const j3 = await pa.evaluate(() => ({ o: D.osMaquina[0], fz: localStorage.getItem('bdf:osFz') }));
    ok('j. A OS do Administrador guarda a fazenda-mãe escolhida (unidadeId f22, "Vereda")', j3.o && j3.o.unidadeId === 'f22' && j3.o.fazendaNome === 'Vereda' && j3.fz === 'f22', j3.o && `${j3.o.unidadeId} · ${j3.o.fazendaNome}`);
    await pa.click('#app .topo [data-voltar]'); await pa.waitForTimeout(100);
    await pa.click('#app .topo [data-voltar]'); await pa.waitForTimeout(100);
    ok('j. "‹ Voltar": OS aberta → lista → tela de atividades, de onde o Administrador veio (c20)', (await pa.evaluate(() => telaAtual)) === 'entrada');
    todosErros.push(...adm.erros); nativos.push(await pa.evaluate(() => window.__nativos)); await adm.ctx.close();

    /* ---------- código de atividade (ATV:PECUARIA): passa pela lista de unidades; a porta está na casa ---------- */
    const atv = await novaPagina(browser, base, { codigo: CODIGOS['ATV:PECUARIA'], chave: 'ATV:PECUARIA' }, null);
    await atv.page.evaluate(() => entrarPeloAcesso()); await atv.page.waitForTimeout(200);
    const a1 = await atv.page.evaluate(() => { const t0 = telaAtual; const b = document.querySelector('#app [data-fazenda]'); b.click(); return { t0, t1: telaAtual, porta: document.querySelectorAll('#app [data-os-abrir]').length }; });
    await atv.page.click('#app [data-os-abrir]'); await atv.page.click('#bt-os-nova'); await atv.page.waitForTimeout(120);
    const a2 = await atv.page.evaluate(() => { const s = document.querySelector('#os-fz'); return { tem: !!s, valor: s ? s.value : '', mae: maeIdDe(sessao.fazendaId), n: s ? s.options.length - 1 : 0 }; });
    ok('Código de atividade (PECU-5926): lista de unidades → casa com a porta; como enxerga várias fazendas, o pedido pergunta a fazenda já com a da casa escolhida', a1.t0 === 'fazendas' && a1.t1 === 'casa' && a1.porta === 1 && a2.tem && a2.valor === a2.mae && a2.n > 1, JSON.stringify({ ...a1, ...a2 }));
    todosErros.push(...atv.erros); nativos.push(await atv.page.evaluate(() => window.__nativos)); await atv.ctx.close();

    ok('l. Zero diálogo nativo (alert/confirm/prompt) em todos os cenários', nativos.every(n => n === 0), nativos.join(','));
    ok('l. Zero erro de página em todos os cenários', todosErros.length === 0, todosErros.join(' | '));
  } catch (e) {
    ok('O teste rodou até o fim', false, String(e && e.stack || e).split('\n').slice(0, 4).join(' ⏎ '));
  } finally {
    await browser.close(); srv.close();
  }
  const falhas = provas.filter(p => !p.ok);
  if (process.argv.includes('--json')) console.log(JSON.stringify({ total: provas.length, falhas: falhas.length, provas }, null, 1));
  else {
    console.log('\nOrdem de serviço de máquina (v104 a v106) — ' + provas.length + ' provas, sem rede, 390 px, banco simulado\n');
    provas.forEach(p => console.log((p.ok ? '✅ ' : '❌ ') + p.nome + (p.detalhe && !p.ok ? '\n     → ' + p.detalhe : '')));
    console.log('\n' + (falhas.length ? '❌ ' + falhas.length + ' prova(s) falharam' : '✅ todas as ' + provas.length + ' provas passaram'));
  }
  process.exit(falhas.length ? 1 : 0);
})();
