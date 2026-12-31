# Catálogos por atividade — fonte oficial do vocabulário

> **Termos acrescentados pelo escritório (v56).** Em Cadastros › Catálogos
> o ADMIN pode acrescentar termos em funções (mão de obra), operações
> (café: LISTA_ATIV; grãos: fase "Outras (cadastro do escritório)") e
> pragas/doenças/daninhas de café e grãos. Eles ficam em
> `D.catalogoExtra` no aparelho (sincronizam junto com os dados) e
> entram no fim das listas do gerente daquela atividade. Este arquivo
> descreve só o vocabulário padrão do código; termos extras são locais
> e não constam aqui.


> **Espelho no Supabase (v59).** As operações deste catálogo também
> vivem na tabela `operacao_catalogo` (id imutável + apelidos em
> `operacao_alias`), usada pela visão `vw_dias_sem_registro`
> (`sql/040-dias-sem-registro.sql`). O seed é gerado por
> `scripts/gerar_catalogo_operacoes.cjs` a partir das constantes do
> `index.html` — mudou operação aqui e no código? Rode o script e recole
> o trecho marcado do `sql/040`. Detalhes em `docs/relatorios.md`.

Este arquivo é a especificação oficial das operações e dos campos do
boletim, por atividade. O código (index.html) implementa EXATAMENTE
o que está aqui — nem mais, nem menos. Mudou aqui? Muda no código no
mesmo pull request (e vice-versa).

---

## GRÃOS (soja, milho comercial, feijão)

### Princípios de tela
- Seções nascem FECHADAS.
- Em "Operações do dia", o funcionário toca "＋ operação" e escolhe na
  LISTA NATIVA do celular AGRUPADA POR FASE (Pré-plantio / Plantio /
  Condução / Colheita / Pós-colheita — v87; até a v86 eram fases
  recolhidas com chips). A fase de agora vem primeiro, marcada
  "· fase de agora" no título do grupo.
- Escolhida a operação, aparecem SOMENTE os campos daquela operação.
- O seletor é filtrado pela cultura do ciclo ativo do talhão:
  operação de soja não aparece em milho e vice-versa (marcações
  [soja], [feijão], [milho] abaixo).
- Cabeçalho do registro: "Talhão · Cultura · X dias após plantio".
- Botão "repetir última operação deste talhão".
- Irrigação NÃO é operação: vive na seção 💧 Irrigação.

### Bloco-padrão APLICAÇÃO
Usado por toda operação de pulverização:
- Alvo (lista de pragas/doenças/daninhas da cultura)
- Receita: 1..n produtos (nome, dose/ha, unidade L / kg / mL / g)
- Calda (L/ha)
- Área (ha) — pré-preenchida com a área do talhão, editável
- Equipamento: autopropelido / barra / avião / quimigação via pivô /
  costal
- Condição: vento (ok / forte) e período (manhã / tarde / noite)

### PRÉ-PLANTIO
| Operação | Campos |
|---|---|
| Dessecação de pré-plantio | bloco APLICAÇÃO |
| Calagem | produto (calcário calcítico / dolomítico), dose (t/ha), área, incorporado (sim/não) |
| Gessagem | dose (t/ha), área |
| Gradagem / preparo de solo | implemento (grade / subsolador / niveladora), área, observação |
| Manejo da palhada | método (rolo-faca / triturador / roçadora), área, observação |
| Amostragem de solo | profundidade (0-20 / 20-40 / ambas), nº de amostras, destino/laboratório |

### PLANTIO
| Operação | Campos |
|---|---|
| Tratamento de sementes | produto(s) + dose por 100 kg de sementes, cultivar tratada, quantidade (kg ou sacas) |
| Inoculação [soja][feijão] | produto, dose, quantidade de sementes |
| Plantio / semeadura | cultivar/híbrido, população (sementes/m OU mil plantas/ha), espaçamento (cm), área plantada (ha); ao concluir, o app oferece "abrir/atualizar ciclo" com a data |
| Adubação de plantio (sulco) | formulação (texto, ex.: 08-28-16), dose (kg/ha), área |
| Replantio | área, motivo (falha de estande / chuva / praga), cultivar |
| Avaliação de estande | plantas/m encontradas, pontos avaliados, decisão (ok / replantar) |

### CONDUÇÃO
| Operação | Campos |
|---|---|
| Adubação de cobertura | produto (ureia / KCl / outro), dose (kg/ha), área, forma (lanço / via pivô) |
| Herbicida pós-emergente | bloco APLICAÇÃO |
| Fungicida | bloco APLICAÇÃO |
| Inseticida | bloco APLICAÇÃO |
| Aplicação foliar / micronutrientes | bloco APLICAÇÃO |
| Monitoramento de pragas e doenças | alvo, nível (baixo/médio/alto) ou contagem por ponto, decisão (aplicar / aguardar / reavaliar em X dias) |
| Controle de daninhas manual (escape) | alvo, área, nº de pessoas |

Irrigação NÃO aparece aqui — é seção própria (💧 Irrigação).

### COLHEITA
| Operação | Campos |
|---|---|
| Dessecação de pré-colheita [feijão][soja] | bloco APLICAÇÃO |
| Colheita mecanizada | área colhida (ha); produção (sacas 60 kg OU kg); umidade (%); impureza (%); máquina: própria (nome/número) OU de terceiro (nome do prestador); destino: Armazém próprio da fazenda / Armazém Geral NC Naves / Armazém de terceiro / Entrega direta (comprador); nº de cargas. Ao atingir a área total do talhão, o app oferece "encerrar ciclo" |
| Transporte ao armazém | nº de cargas, destino (mesmas opções), placa/motorista (opcional) |
| Pesagem | nº do ticket, peso líquido (kg), local |
| Amostragem de umidade / impureza | umidade (%), impureza (%), local |
| Secagem / pré-limpeza | local, umidade de entrada (%), umidade de saída (%), quebra (%) |

### PÓS-COLHEITA
| Operação | Campos |
|---|---|
| Destruição de restos culturais | método (roçada / gradagem / herbicida), área; se herbicida, bloco APLICAÇÃO |
| Semeadura de cobertura | espécie (braquiária / milheto / outra), dose (kg/ha), área |
| Vazio sanitário [soja] | registro simples: talhão, data de início, observação |

### 💧 IRRIGAÇÃO (seção obrigatória em toda unidade de grãos)
Aparece em TODAS as unidades de grãos — Floramill, Capoeira Grande,
Porto Buriti, Vereda — Grãos e Rio Preto-Lagamar — Grãos —
independentemente de haver dados da iCrop.

Lista de pivôs da unidade:
1. Equipamentos que a iCrop entrega para a fazenda (excluindo os com
   "café" no nome, que pertencem à unidade Café);
2. MAIS cadastro local: botão "＋ pivô/equipamento" (nome livre,
   ex.: "Pivô 01"), guardado por unidade — para fazendas sem iCrop
   (ex.: Porto Buriti) ou com pivô fora dela.

Por pivô, no dia:
- Status: rodou / não rodou / parcial / manutenção
- Lâmina (mm) OU percentímetro (%)
- Quimigação/fertirrigação via pivô (produto + dose, só se acionado)
- Problemas: energia / bomba / torre / vazamento

Abaixo da lista, o cartão "💧 iCrop — medição automática do dia"
quando houver dados; o cinto de segurança do envio compara
informado × medido por pivô.

### MILHO SEMENTE = ÁREA ARRENDADA
As áreas de milho semente são arrendadas a sementeiras (ex.:
Pioneer). Talhões tipo ARRENDADO aparecem na lista com a etiqueta
"Arrendado — sementeira", SEM operações, SEM irrigação, SEM colheita;
apenas observação livre opcional. Ciclos não se aplicam a eles.
Não existem operações de campo de semente (despendoamento, roguing,
isolamento, vistorias) em nenhum catálogo.

### Ocorrências — REMOVIDAS na v101
Por decisão do Nilo (20/09/2026), o boletim não oferece mais o registro
de "Ocorrências" em nenhuma atividade (a lista geral — acidente de
trabalho, quebra de equipamento, dano climático, visita técnica,
recebimento de insumos, outra — e as listas próprias de grãos e de
pecuária). Nenhuma constante `LISTA_OCORR*` existe mais no index.html.
Boletins já gravados com `payload.ocorrencias` continuam legíveis
(boletim enviado, WhatsApp, CSV, alertas graves); só não se cria
registro novo. Quebra de máquina, falta de insumo e chuva entram em
"Observações e pendências" (texto livre). Espelho no banco: sql/058.

### Sugestões fitossanitárias (grãos)
- Pragas: percevejo-marrom (soja), lagarta Spodoptera/Helicoverpa,
  mosca-branca, cigarrinha-do-milho (enfezamento), lagarta-do-cartucho
  (milho), percevejo-barriga-verde (milho), vaquinha (feijão),
  nematoides, formiga, ataque de pássaros/javali.
- Doenças: ferrugem-asiática (soja), mofo-branco, oídio, antracnose,
  mancha-branca (milho), helmintosporiose (milho), ferrugem-polissora
  (milho), grãos ardidos (milho), mancha-angular (feijão),
  crestamento bacteriano (feijão), mosaico-dourado (feijão).
- Daninhas: buva (resistente), capim-amargoso (resistente), caruru,
  trapoeraba, picão-preto.
As listas são filtradas pela cultura do ciclo do talhão.

---

## CAFÉ
Fonte: `OPS_CAFE_GRUPOS`, `LISTA_FUNCOES`, `DEPARA_NOMES`,
`TERMOS_LEGADO` e `SUGESTAO_FITO` do index.html. Revisto na v76 com o
Nilo: o termo é o que o funcionário fala, e diz COMO o serviço foi feito
(manual × mecanizado × químico), porque é isso que muda o custo e o
planejamento. Nada do que já foi lançado é reescrito — quem traduz nome
antigo para nome de hoje é a leitura (item 17 da definição de pronto).

### Princípios de tela (café)
- Atividade por talhão em 3 passos: ONDE (talhão) → O QUÊ (LISTA NATIVA
  do celular, agrupada por natureza — v87, a mesma forma da "Função /
  serviço" da mão de obra, a pedido dos gerentes) → DETALHES (pessoas,
  como terminou o dia, calda, máquinas). Nada do passo seguinte aparece
  antes do toque no anterior; a lista abre com "— toque para escolher —"
  e nada vem escolhido de antemão. O seletor é o componente ÚNICO
  `seletorOperacao`, o mesmo dos grãos — lá o grupo é a FASE do ciclo,
  aqui é a NATUREZA do serviço (CLAUDE.md, c4). Até a v86 eram grupos
  recolhidos com chips dentro; a turma reclamou da rolagem. Desde a v95
  (pedido do Nilo, 15/09/2026) as operações saem em ORDEM ALFABÉTICA
  dentro de cada grupo, no próprio componente — vale para o café e para
  a "Operação" dos grãos; a ordem dos grupos não muda e "Outra" fica por
  último. As listas abaixo seguem na ordem do catálogo, que é a fonte;
  a tela ordena ao desenhar.
- Calda da atividade (v94, pedido dos gerentes): "Tanques gastos
  (batidas)" + "Vazão (L/ha)". Até a v93 o segundo campo era "Litros por
  tanque" (`ltanque`); o boletim antigo continua mostrando o que gravou
  ("9 tanques × 2.000 L = 18.000 L de calda") pela função única
  `caldaTexto` — nada é reescrito.
- Colheita (v94, pedido dos gerentes): medidas padronizadas. 1 carreta =
  4.500 L de café da roça = 10 sacas beneficiadas (`CARRETA_LITROS`,
  `CARRETA_SACAS`); "Total em bags" + "Valor da medida (L por bag)" no
  lugar do campo "Sacas (se pesou / souber)" — o bag não tem tamanho
  fixo, o gerente diz quanto vale e o app lembra o último da unidade
  (`D.medidaBag`). Sacas beneficiadas passam a ser CALCULADAS
  (`sacasColheita`, com "≈"); sacas digitadas em boletim antigo valem o
  que foi digitado; lata não entra na conta (sem equivalência declarada).
- Irrigação de café é seção própria (💧 gotejo). As operações
  "Irrigação manual", "Irrigação automática" e "Adubação via
  fertirrigação" existem na lista por talhão porque são serviço de gente
  no talhão, com custo e apontamento — não substituem a seção.

### Operações por talhão — 4 grupos, 27 termos (`OPS_CAFE_GRUPOS`)
**Tratos culturais (badge T) — 18**
Pulverização manual · Pulverização mecanizada · Adubação manual ·
Adubação via lanço · Adubação orgânica · Aplicação via drench / via solo
· Calagem / gessagem · Capina manual · Capina mecânica com trincha ·
Capina mecânica com roçadeira · Capina química manual · Capina química
mecanizada · Desbrota manual · Poda mecanizada esqueletamento ·
Levantar café · Arruação / esparramação de cisco · Monitoramento de
pragas (MIP) · Plantio / renovação

**Irrigação e fertirrigação (badge I) — 4**
Irrigação manual · Irrigação automática · Adubação via fertirrigação ·
Limpeza do sistema de irrigação

**Colheita e pós-colheita (badge C) — 3**
Colheita · Catação · Repasse

**Estrutura e apoio (badge E) — 2**
Manutenção de estradas e aceiros · Outra

"Outra" não é operação identificável: não entra no espelho do Supabase
nem recebe badge. Termos que o escritório acrescentar em Cadastros ›
Catálogos entram num 5º grupo, "Outras (cadastro do escritório)", que só
aparece quando existe pelo menos um.

### Funções de mão de obra — 49, em ordem alfabética (`LISTA_FUNCOES`, v94/v95)
Revista em 15/09/2026 com a lista que o Nilo trouxe da turma do café.
A lista aparece em ORDEM ALFABÉTICA (pt-BR) na "Função / serviço" da mão
de obra: `funcoesDa` ordena ao montar, então termo acrescentado em
Cadastros › Catálogos entra no lugar certo, nas três atividades.

Abanação · Adubação manual · Adubação mecanizada via lanço · Adubação via
fertirrigação · Apoio a máquinas (abastecimento) · Arranquio de
corda-de-viola · Arruação · Atualização das áreas e tamanhos dos talhões
· Beneficiamento de café · Capina manual · Capina mecânica com roçadeira
· Capina mecânica com trincha · Capina química manual · Capina química
mecanizada · Capinar viveiro · Carregamento de café · Colheita manual
(pano) · Colheita mecanizada (colhedora) · Desbrota manual ·
Esparramação de cisco · Gerente de campo · Irrigação
(manutenção/filtros) · Irrigação automática · Irrigação manual ·
Levantar café · Limpeza com moto-serra · Limpeza de carreadores ·
Manutenção de cercas/benfeitorias · Plantio / replantio de mudas · Poda
manual · Poda mecanizada decote · Poda mecanizada esqueletamento · Poda
mecanizada recepa · Pré limpeza café de varrição · Pulverização manual ·
Pulverização mecanizada · Rastelação após poda · Rastelação manual ·
Rastelação mecanizada / varrição · Recolher café varrição manual ·
Recolher café varrição mecanizado (Miac) · Retirar lenha de café pós
poda · Secagem de café no secador · Secagem de café no terreiro ·
Serviços gerais · Transporte de café da roça para terreiro · Transporte
de café do terreiro para secador · Trincha após poda · Varrição /
rapagem

Na v95 entraram mais seis, pedidos pelo Nilo em 15/09/2026 (nenhum
existia): Capinar viveiro · Gerente de campo · Limpeza com moto-serra ·
Rastelação após poda · Retirar lenha de café pós poda · Trincha após
poda.

Da v76 à v93 os termos mecanizados ficavam fora desta lista (só como
operação de máquina). Na v94 o Nilo pediu que entrassem também como
função — quem opera a máquina é mão de obra que se aponta por serviço
(Pulverização mecanizada, Capina mecânica com trincha, Capina química
mecanizada, Irrigação automática, Adubação via fertirrigação, Adubação
mecanizada via lanço, Colheita mecanizada (colhedora), Recolher café
varrição mecanizado (Miac), as podas mecanizadas). "Apoio a máquinas
(abastecimento)" continua para quem só abastece. "Irrigação
(manutenção/filtros)" continua separada de "Irrigação manual": uma é
conserto, a outra é molhar a lavoura.

Quatro termos só trocaram de palavra (1 para 1) e foram para o de-para:
Colheita manual (derriça) → Colheita manual (pano) · Terreiro
(mexer/rodar café) → Secagem de café no terreiro · Secador / tulha
(apoio) → Secagem de café no secador · Benefício (apoio) →
Beneficiamento de café. Ficaram na lista, à espera da palavra do Nilo,
os pares que o app não sabe se são a mesma coisa: "Carregamento de
café" × os dois "Transporte de café…"; "Varrição / rapagem" × as duas
"Rastelação…". "Irrigação de manual" (com o "de") foi lida como
"Irrigação manual", que já existia.

### De-para de nomenclatura (v76) — `DEPARA_NOMES`
Termo antigo → termo de hoje. Vale na LEITURA (exibição, soma, plano,
filtro, badge); o registro no banco nunca muda.

| termo antigo | termo de hoje | onde |
| --- | --- | --- |
| Desbrota | Desbrota manual | atividade e função |
| Poda / esqueletamento | Poda mecanizada esqueletamento | atividade |
| Poda (decote/esqueletamento) | Poda mecanizada esqueletamento | função |
| Roçada costal | Capina mecânica com roçadeira | função |
| Aplicação de herbicida (costal) | Capina química manual | função |
| Aplicação de defensivo (costal) | Pulverização manual | função |
| Colheita manual (derriça) | Colheita manual (pano) | função (v94) |
| Terreiro (mexer/rodar café) | Secagem de café no terreiro | função (v94) |
| Secador / tulha (apoio) | Secagem de café no secador | função (v94) |
| Benefício (apoio) | Beneficiamento de café | função (v94) |

### Termos legados — `TERMOS_LEGADO.CAFE` (aguardam decisão do Nilo)
Um antigo que se abriu em DOIS novos: o app não adivinha. Some da
escolha de lançamento novo, continua legível e continua somando com o
nome gravado. O valor guardado é a NATUREZA, igual nos dois candidatos,
para o badge e as somas por natureza não se perderem.

| termo antigo | natureza | pergunta em aberto |
| --- | --- | --- |
| Pulverização | Tratos culturais | manual ou mecanizada? |
| Aplicação de herbicida | Tratos culturais | capina química manual ou mecanizada? |
| Capina roçadeira / trincha | Tratos culturais | com trincha ou com roçadeira? |
| Irrigação | Irrigação e fertirrigação | manual ou automática? |

### Espelho no Supabase
`operacao_catalogo` (o grupo vai na coluna `fase`) e `operacao_alias` (o
nome antigo é apelido da operação de hoje), gerados por
`node scripts/gerar_catalogo_operacoes.cjs`. O bloco pronto para rodar
está em `sql/049-nomenclatura-cafe.sql`; o mesmo seed está recolado
entre os marcadores do `sql/040`. As duas operações renomeadas 1 para 1
saem de cena com `ativo = false` — nunca com `delete`.

## PECUÁRIA (módulo de campo — v50)

### Princípios de tela
- Uma seção 🐂 Pecuária no boletim, com SUB-ACORDEÕES fechados por
  padrão: o capataz abre só o que teve movimento. Dia parado = tudo
  fechado, nada no resumo. Meta: preencher em até 3 minutos.
- Chips grandes, teclado numérico, mínimo de digitação. Linguagem do
  campo: cabeça, cocho, sal, berro, bicheira.
- Retiros/pastos (v51): os selects "Pasto / retiro" listam o cadastro
  PASTOS_POR_FAZENDA do index.html — nomes reais de pasto por fazenda
  (já cadastradas: Mata Preta, Água Santa e Cracrá). Fazenda ainda sem
  lista mostra só "Selecione…" e "Outro…"; "Outro…" abre campo de
  texto livre e o texto digitado é o valor salvo. Para incluir uma
  fazenda, basta acrescentar a chave dela na constante. Boletins
  antigos gravados com id de talhão continuam abrindo normalmente.
- Categorias animais padronizadas em TODO o módulo
  (CATEGORIAS_ANIMAIS): bezerro(a) mamando, desmamado(a), garrote,
  novilha, boi magro, boi gordo, vaca, vaca descarte, touro.
- Confinamento: fora do módulo por decisão de escopo (as fazendas do
  grupo engordam a pasto). Se um dia entrar, vira sub-acordeão novo.

### 📋 Movimentação do rebanho
Cada movimento = um lançamento (tipo + categoria + qtd +
origem/destino + observação). Tipos (PEC_MOV_TIPOS) e campos:
| Tipo | Campos |
|---|---|
| Nascimento | qtd, parto (normal/assistido), sexo da cria (macho/fêmea), pasto — tudo opcional além da qtd |
| Morte | categoria, qtd, causa (doença, acidente, cobra, raio, atolamento, desconhecida, outra), brinco, pasto |
| Desmama | qtd, pasto de origem → pasto de destino |
| Mudança de pasto | categoria, qtd, origem → destino |
| Entrada | como entrou (compra / transferência do grupo), categoria, qtd, de onde veio, pasto de destino |
| Saída | como saiu (venda / abate / transferência do grupo), categoria, qtd, para onde foi, pasto de origem |

Contador do dia por tipo no cabeçalho do sub-acordeão
("2 nascimentos · 1 morte") para conferência antes de enviar.

### 💉 Sanidade
- Animal/lote tratado: categoria · qtd OU brinco · problema
  (PEC_PROBLEMAS_SAN: bicheira, pneumonia, diarreia, casco, olho,
  carrapato/mosca em excesso, outro + campo livre) · o que fez
  (PEC_ACOES_SAN: medicou, vacinou, everminou, curou, apartou p/
  enfermaria) · produto (texto curto, com sugestões do datalist)
  · observação.
- Vacinação/vermifugação em massa (PEC_MASSA_TIPOS): tipo, categoria,
  qtd, produto.

### 🐄 Reprodução (cria)
Touros no pasto? (sim/não + em quais retiros) · coberturas vistas
(berro, qtd) · etapa de IATF do dia (PEC_IATF_ETAPAS: implante D0,
retirada, inseminação, ressincronização, outra) + vacas no dia ·
diagnóstico de gestação (prenhes / vazias) · ocorrência com touro
(PEC_OCOR_TOURO: OK, brigou, machucou, manqueira + campo livre).

### 🧂 Cocho e nutrição
- Por pasto/lote: repôs no cocho (PEC_COCHO_INSUMOS: sal mineral,
  sal proteinado, ração, silagem/volumoso) + qual produto + quanto
  (sacos ou kg) · situação do cocho (PEC_LEITURA_COCHO: vazio,
  lambido, com sobra) · água/aguadas (PEC_AGUA_SIT: OK, baixa,
  problema bomba/bebedouro).
- Resumo rápido da fazenda inteira (um toque, herdado da v41):
  cocho / sal / água = OK ou Problema + observação.

### 🐮 Contagem por lote/pasto (herdada da v41)
Pasto + lote/categoria + cabeças contadas; total no cabeçalho.

### 🌱 Pasto e estrutura
Condição do pasto (PEC_CONDICAO_PASTO: sobrando, no ponto,
apertando, crítico) · cerca/porteira com problema (texto: qual
pasto) · visita na fazenda (PEC_VISITAS: veterinário, comprador,
fiscal, outra + quem/o quê). Chuva fica na seção Clima e equipe na
Mão de obra — sem duplicação.

### 🔧 Outros manejos (catálogo herdado — OPS_PECUARIA_FASES)
Pesagem, marcação/brincagem, castração, apartação, embarque/venda,
roçada, adubação de pastagem etc., com campos em cascata (sanitário:
produto + dose/cabeça; pesagem: peso médio; venda/compra: valor e
contraparte). Botão "usar o último lançamento".

### 📝 Observações de pecuária
Campo livre; sempre entra no resumo quando preenchido.

### Resumo WhatsApp — bloco 🐂 PECUÁRIA
Só aparece se algo foi preenchido; toda linha preenchida entra:
cabeçalho com o contador do dia; 📋 um movimento por linha;
💉 sanidade e manejos em massa; 🐄 reprodução; 🧂 cocho por pasto e
resumo rápido; 🐮 contagem; 🌱 pasto/cerca/visitas; 🔧 outros
manejos; 📝 observações.

### Sincronização
A pecuária vai dentro do payload do boletim (tabela boletins, como
sempre) E espelhada na tabela boletim_pecuaria
(sql/004-boletim-pecuaria.sql), item t:"pec" da mesma fila offline.
A visão pecuaria_movimentos abre um movimento por linha para o ERP
AgroGestão.

---

## CONFINAMENTO (perfil próprio — v102)

Unidade de negócio própria (ao lado de grãos, café e pecuária de pasto),
com perfil "Gerente de Confinamento" (`papel:"conf"`, molde do
pós-colheita) e atividade `CONFINAMENTO` no catálogo `ATIVIDADES`
(🐃, escolhido pelo Nilo). Unidade inicial: Vereda — Confinamento (f22f,
fazenda-mãe Vereda, f22). Código de acesso VF-NNNN (unidade) e CONF-NNNN
(atividade). Plano completo e decisões: docs/CONFINAMENTO.md.

### Princípios de tela
- A unidade mínima de custo é o LOTE (`CF-<sigla>-<ano>-<nº>`), nunca o
  curral; lote misto de Nelore e cruzado Angus vira dois lotes.
- O FarmTell Beef cuida do trato; o app registra o que ele não captura.
  O CMS médio do dia é a única ponte: um número por lote, opcional.
- Diário em 2 minutos: formulário (como o Clima). Desde a v103, **um cartão
  por curral ocupado** (o cocho é do curral: CMS, sobra, condição, bebedouro
  e ofegação uma vez) com **uma sublinha por lote** (enfermaria, "Algo fora do
  normal?", mortes); "Enviar diário" fixo no rodapé e inativo enquanto faltar
  sobra, condição ou bebedouro de algum curral, ou houver valor fora da faixa
  (c10). Mortes nunca são digitadas soltas: "＋ morte" abre o evento e o
  número vem dele.
- Entrada de lote em 3 passos: curral (chips) → grupo genético (chips) →
  detalhes (data em chips dos últimos 7 dias, cabeças, peso de balança,
  origem, fornecedor/fazenda de origem, preço de referência, GTA).
- A tela do lote mostra só números CALCULADOS (dias de cocho, cabeças
  vivas, mortes e mortalidade, GMD) e, com projeção, o farol contra ela.
  Sem pesagem lê "sem pesagem desde a entrada", em cinza.

### Catálogos (`CF_*` do index.html)
| Catálogo | Valores |
|---|---|
| Grupo genético (`CF_GENETICA`) | Nelore · Cruzado Angus |
| Origem (`CF_ORIGEM`) | Recria do grupo · Compra |
| Unidade do preço (`CF_PRECO_UN`) | R$/@ · R$/kg |
| Sobra de cocho (`CF_SOBRA`) | 0 cocho limpo · 1 restos espalhados · 2 camada fina · 3 sobra de 25 a 50 % · 4 sobra acima de 50 % |
| Condição do curral (`CF_CURRAL_COND`) | Seco · Poeira · Úmido · Lama (Poeira desde a v103) |
| Bebedouro do curral (`CF_BEBEDOURO`, v103) | ok · sujo · falha |
| Escore de ofegação do curral (`CF_OFEGACAO`, v103) | 0 normal · 1 respiração rápida · 2 ofegante, boca fechada · 3 boca aberta · 4 boca aberta, língua de fora |
| Algo fora do normal? — lote (`CF_FORA_NORMAL`, v103) | monta · briga · animal mancando · animal caído · cocho com problema · outro |
| Motivo de quem entrou na enfermaria (`CF_MOTIVO_ENFERMARIA`, v103) | respiratório · digestivo · casco / locomoção · trauma · outro |
| Necropsia — morte (`CF_NECROPSIA`, v103) | feita · não feita |
| Condição da pesagem (`CF_JEJUM`, v103) | com jejum · sem jejum (desconto `CF_DESCONTO_JEJUM` = 4 %, provisório — a confirmar com a AXYS) |
| Travas de faixa (`CF_FAIXAS`, v103) | CMS 4–16 kg MS · peso de entrada 150–650 kg · peso estimado da morte 100–800 kg · chuva 0–200 mm |
| Indicadores (v103) | `CF_QUEDA_CMS` 10 % · `CF_JANELA_CMS` 3 diários · `CF_DIAS_ADAPTACAO` 21 dias · `CF_CA_MIN_COBERTURA` 70 % |
| Causas de morte (`CF_CAUSAS_MORTE`) | Timpanismo · Acidose · Pneumonia · Trauma / acidente · Clostridiose · Desconhecida · Outra |
| Farol contra a projeção (`CF_FAROL`) | verde ≥ 95 % do GMD-alvo · amarelo 85–95 % · vermelho < 85 % · cinza sem pesagem |
| Status do lote (`CF_STATUS`) | ativo · em saída · aguardando romaneio · fechado · cancelado |
| Sigla do código (`CF_SIGLA_FAZENDA`) | f22 → VER (por id da fazenda-mãe, nunca por pedaço de nome) |

### Diário (`cf_diario`; desde a v103 `payload.currais[]` + `payload.lotes[]`)
Dia: chuva (mm). **Por curral** (`currais[]`): CMS (kg MS/cab, opcional —
"sem CMS" quando o FarmTell atrasou; faixa 4–16), sobra de cocho (0–4,
leitura da manhã, obrigatório), condição do curral (obrigatório), bebedouro
(obrigatório), escore de ofegação (opcional). **Por lote** (`lotes[]`, com o
`curralId` do dia): entraram hoje na enfermaria (nº, vazio = 0; com > 0, o
motivo em chips), estão na enfermaria (nº, vazio = 0), "Algo fora do
normal?" (chips, seleção múltipla). Mortes do dia: eventos MORTE (causa em
chips, cabeças, peso estimado opcional — o único peso estimado do app —,
necropsia opcional), com "desfazer" no lugar (o evento fica cancelado, nunca
apagado). Diário da v102 (tudo por lote: CMS, sobra, enfermaria, condição,
observação; estresse térmico Sim/Não no dia) continua legível pela leitura
única `cfDiarioNorm`; "entraram hoje" lê "não informado".

### Resumo WhatsApp — bloco 🐃 CONFINAMENTO <FAZENDA>
Cabeçalho com a fazenda-mãe e a data; "Por:"; clima; desde a v103 uma linha
🏠 por curral (CMS ou "sem CMS" · sobra · condição · bebedouro · ofegação) e,
abaixo, uma 🐂 por lote (cabeças vivas · dia de cocho · casos novos e motivo ·
na enfermaria · fora do normal); "⚠️ Morte <lote>: n (causa) · necropsia
feita"; "🔎 Fora do esperado:" com sobra 0 em 2+ diários seguidos ou 3–4,
poeira/lama, bebedouro sujo/falha, ofegação ≥ 3, queda de consumo ("lote
consumo −14 %"), CMS × previsto e GMD abaixo do alvo; observação. Diário da
v102 sai no formato de antes (uma linha 🐂 por lote com tudo).

### CSV do lote
Colunas da v102 primeiro (`lote; unidade; tipo; data; cabecas; peso_kg;
cms_kg_ms; sobra_escore; enfermaria; curral; causa; responsavel; obs`) e,
desde a v103, as novas NO FIM: `fora_normal; pesagem_jejum; curral_do_dia;
enf_entraram; enf_motivos; bebedouro; ofegacao; necropsia`.

### Sincronização
`cf_lotes` (t:"cfl"), `cf_diario` (t:"cfd", id = unidade_data) e
`cf_eventos` (t:"cfe") na mesma fila offline; leitura por
`baixarConfinamento` só para quem tem unidade de confinamento no escopo
ou painel (sql/059). Desde a v103 a visão `vw_cf_diario_lote` lê os dois
formatos do diário (sql/060). Próximas versões: v104 pesagens, sanidade com
carência (trava a saída), transferência e saída; v105 romaneio, projeção
versionada, leitura semanal e cartão da Diretoria; importação do CSV do
FarmTell assim que houver o export de exemplo.

---

## Cabeçalho contextual — unidade operacional e ciclo por atividade (v66)

Vocabulário que o componente único `cabecalhoContexto` do index.html
usa, por chave de atividade (constante `CTX_ATIVIDADE`; nunca
condicional por atividade na tela). A unidade operacional das telas
de leitura é a mesma nas três atividades — fazenda física + atividade
(`fazendaMae` + `perfil`), identificada pelo id da fazenda — e a
subdivisão de campo (o ONDE do apontamento) NÃO entra no cabeçalho,
porque nenhuma tela de leitura é por subdivisão.

| Atividade | Linha 1 (sempre) | Subdivisão de campo (só no apontamento) | Linha 2: ciclo / safra |
|---|---|---|---|
| ☕ Café | Fazenda › Café (área ha) | talhão / setor | **nenhum** — café perene; o app não modela safra de café (o plano do agrônomo tem "safra 2026/27", mas é referência, não safra operacional: não vira rótulo) |
| 🌾 Grãos | Fazenda › Grãos (área ha) | talhão / pivô | "ciclo: Feijão, Soja" — culturas dos ciclos ativos dos talhões (`D.ciclos` por `talhaoId`, rótulo por `rotuloCultura`); sem ciclo ativo, nada. Não existe safra nem época (verão/safrinha/inverno) modelada — não inventar |
| 🐂 Pecuária | Fazenda › Pecuária (área ha) | pasto / retiro | **nenhum** — pecuária a pasto não tem safra |

Área = soma dos talhões cadastrados na unidade (sem ESTRUTURA e sem
ARRENDADO), `1.234,56 ha`; sem área o parêntese some. Depois da linha
2 do catálogo vem o texto próprio da tela (papel, data, período).

## Régua de 7 dias — vocabulário por tela (v73)

O componente único `reguaDias` (CLAUDE.md, item c11) é o mesmo nas
três atividades e no pós-colheita: dias da semana pelo catálogo
`DIAS_SEMANA` (dom, seg, ter, qua, qui, sex, sáb — português, nunca
Mon/Sun) e "hoje" pela data civil em Brasília. O que muda por tela é
só o nome do registro e o `que` do vazio — passados por quem chama,
por perfil de tela, nunca por condicional de atividade:

| Tela | Rótulo do registro do dia | `que` do vazio | Frase do vazio (exemplo) |
|---|---|---|---|
| Casa do gerente — ☕ café, 🌾 grãos, 🐂 pecuária | "Boletim de dd/mm enviado" | boletim registrado | "Sem boletim registrado em Floramill em 05/09/2026." |
| Casa do pós-colheita (café) | "Registro de dd/mm enviado" | registro de pós-colheita | "Sem registro de pós-colheita em Vereda Romaria em 05/09/2026." |

Não existe termo de dia próprio de uma atividade (piquete, retiro,
talhão, pivô não entram na régua: a tela de leitura é por unidade, não
por subdivisão — mesma decisão do cabeçalho contextual acima).

## Chips removíveis — vocabulário do contador por tela (v74)

Componente único `chipsSelecao(attr, {um, varios})` (CLAUDE.md, item
c12). O substantivo do contador é dado por quem chama, por tela — nunca
por `if(atividade==="…")`. "selecionado(s)/selecionada(s)" acompanha o
gênero do substantivo. Tabela vigente:

| Tela / bloco | `attr` (data-* do chip de opção) | 1 item | N itens |
|---|---|---|---|
| ☕ Café › Irrigação › "Qual foi o problema?" | `irrpb` | 1 problema selecionado | N problemas selecionados |
| ☕ Café › Irrigação › Fertirrigação › "Em quais setores?" | `irrfsec` | 1 setor selecionado | N setores selecionados |
| Cadastros › Códigos › novo combinado › Atividades inteiras | `combo-atv` | 1 atividade selecionada | N atividades selecionadas |
| Cadastros › Códigos › novo combinado › Unidades avulsas | `combo-uni` | 1 unidade selecionada | N unidades selecionadas |
| Cadastros › Catálogos › Máquinas › vínculo com fazendas | `vinc-faz` | 1 fazenda selecionada | N fazendas selecionadas |
| Cadastros › Fazendas › detalhe › Estrutura de pós-colheita | `estr` | 1 item selecionado | N itens selecionados |
| Colar do WhatsApp › Conferir a aplicação › "Em quais talhões?" (v100; café e grãos, tela do escritório) | `ins-tal` | 1 talhão selecionado | N talhões selecionados |

🌾 Grãos: a única multi-seleção ("Qual foi o problema?" no cartão do
pivô, `igpb`) mora DENTRO da tela de apontamento em 3 passos e por isso
NÃO recebe o componente (CLAUDE.md, item c12; regra 7). Se um dia os
grãos ganharem multi-seleção fora do apontamento, ela entra nesta tabela
com o mesmo componente. 🐂 Pecuária: nenhuma multi-seleção hoje (cada
campo escolhe um valor); mesma regra. Rótulos dos chips: os do chip de
opção (nome do talhão/unidade/fazenda pelo cadastro por id; opções fixas
pelo catálogo). Limite visível: 6 + "+K".

## Plano do dia seguinte — vocabulário por atividade (v75)

Componente único `abrirFolhaPlano` / `faixaPlanoHoje` / `avaliarPlano`
(CLAUDE.md, item c13). O que muda por atividade vem do catálogo
`PLANO_ATIVIDADE` do index.html, por chave — nunca de `if(atividade===…)`
nas telas. Tabela vigente:

| Atividade | Rótulo do ONDE (1º passo) | Opção "área toda" | Catálogo do O QUÊ (2º passo) | Onde o app procura o registro do dia |
|---|---|---|---|---|
| ☕ Café | Talhão | Área geral | `LISTA_ATIV` (sem "Outra") | `atividades[].tipo` + `talhaoId`; "continua amanhã" → ◐ parcial |
| 🌾 Grãos | Talhão / pivô | Área geral / sede | `OPS_GRAOS_FASES` (todas as fases) | `atividades[].tipo` + `talhaoId`; "continua amanhã" → ◐ parcial |
| 🐂 Pecuária | Pasto / retiro | Toda a fazenda | `LISTA_PECUARIA` (`OPS_PECUARIA_FASES`) | `pecuaria.eventos[].tipo` + o de-para `PLANO_PEC_DEPARA` (abaixo) |

O 3º passo (DETALHES) é igual nas três: "Quantas pessoas você prevê" —
um campo, sem obrigatoriedade. Nenhum termo exclusivo de uma atividade
aparece na tela de outra: "pivô" só nos grãos, "pasto/retiro" só na
pecuária, "talhão" (que não é exclusivo) no café e nos grãos.

**De-para da pecuária (`PLANO_PEC_DEPARA`).** Espelho exato de
`operacao_alias` (sql/040-dias-sem-registro.sql): o plano conta como
feito o que o gerente registrou na seção própria, não só em "Outros
manejos".

| Bloco do payload | Valor registrado | Operação do catálogo |
|---|---|---|
| `pecuaria.mov[].tipo` | Nascimento | Parto / nascimento |
| `pecuaria.mov[].tipo` | Morte | Mortalidade (com causa) |
| `pecuaria.mov[].tipo` | Desmama | Desmama |
| `pecuaria.mov[].tipo` | Mudança de pasto | Rotação de pasto — entrada de lote |
| `pecuaria.mov[].tipo` | Entrada | Compra / entrada de animais |
| `pecuaria.mov[].tipo` | Saída | Embarque / venda |
| `pecuaria.massa[].tipo` | Vacinação | Vacinação (especificar) |
| `pecuaria.massa[].tipo` | Vermifugação | Vermifugação |
| `pecuaria.san[].problema` | Bicheira | Cura de bicheira |
| `pecuaria.san[].problema` | Carrapato / mosca em excesso | Controle de carrapato / mosca-do-chifre |
| `pecuaria.lotes[]` (cabeças > 0) | — | Contagem |
| `pecuaria.nut[]` (repôs no cocho) | — | Suplementação (sal mineral / proteinado / ração) |
| `pecuaria.rep.iatfEtapa` | — | IATF |
| `pecuaria.rep.dgPrenhes/dgVazias` | — | Diagnóstico de gestação |

**Motivos do desvio (`PLANO_MOTIVOS`).** Iguais nas três atividades — o
motivo é de gestão, não de agronomia. "Clima" não é chip: só o app o usa,
quando o dia foi impedido pelo clima declarado no boletim.

| id | Rótulo no chip | Conta como |
|---|---|---|
| `clima` | *(não aparece — automático)* | clima |
| `chuva` | Choveu | clima |
| `maquina` | Máquina quebrou | evitável |
| `gente` | Faltou gente | evitável |
| `insumo` | Faltou insumo | evitável |
| `prioridade` | Mudou a prioridade | evitável |
| `outro` | Outro *(revela uma linha de texto)* | evitável |
| *(sem resposta)* | — | evitável, como "não informado" |

**Clima que impede o dia (`CLIMA_IMPEDITIVO`, `PLANO_CHUVA_MM`).** Só o
clima DECLARADO pelo gerente na seção Clima — nada é inferido de estação
nem de fora do boletim: condição "Chuva forte", "Granizo" ou "Geada", ou
chuva declarada ≥ 25 mm no dia. Vale igual nas três atividades e serve às
duas contas: o desvio do dia vira "clima" e o dia sai dos trabalháveis.
A lista e o limite são parâmetros do catálogo — mudar é decisão do Nilo
com o agrônomo, na mesma tarefa que atualizar esta tabela.

**Status do item.** ✅ feito · ◐ parcial · ⚪ não feito, sempre no
sentido de REGISTRO. O rótulo visível é a palavra ao lado do ícone
("feito", "parcial", "não feito"); a cor não é usada como sinal (canal
reservado ao farol, regra 4 do plano de safra).

## Categorias de operação — badge de uma letra (v67)

Fonte oficial das categorias (natureza da operação) e das letras que o
componente único `badgeCategoria(atividade, {id | nome})` do index.html
mostra nas listas de leitura (constante `OP_CATEGORIAS`; espelho
opcional no Supabase em `sql/046-operacao-categoria.sql`, gerado por
`scripts/gerar_categorias_operacoes.cjs`). A decisão mora aqui: mudou a
tabela? Muda a constante no mesmo pull request (o script confere).

Regras (CLAUDE.md, item c6): no máximo 5 categorias por atividade;
letra única dentro da atividade, sempre presente no nome; a letra é
ATRIBUTO da categoria, nunca derivada do nome; a operação liga-se à
categoria pelo id do catálogo (`operacao_catalogo.id`, o mesmo do
sql/040) — em grãos e pecuária pela FASE do catálogo, que já é a
natureza da operação; nenhuma categoria é classe de agroquímico
(herbicida, inseticida, fungicida, adubo — vocabulário do Sigma que
NÃO foi copiado); fundo neutro único, sem cor por categoria (a cor é
canal do farol). Operação sem categoria ("Outra", termo acrescentado
pelo escritório) não tem badge.

### ☕ Café — categoria = grupo do catálogo (OPS_CAFE_GRUPOS), desde a v76
Até a v75 as categorias do café eram uma proposta à parte, pendente de
aprovação. Na v76 a proposta caiu: a categoria do café É o grupo por
natureza que o gerente vê no seletor do boletim, ligado por `fase`
exatamente como em grãos e pecuária. Uma fonte só, um agrupamento só.

| Letra | Categoria (grupo) | Operações |
|---|---|---|
| **T** | Tratos culturais | Pulverização manual · Pulverização mecanizada · Adubação manual · Adubação via lanço · Adubação orgânica · Aplicação via drench / via solo · Calagem / gessagem · Capina manual · Capina mecânica com trincha · Capina mecânica com roçadeira · Capina química manual · Capina química mecanizada · Desbrota manual · Poda mecanizada esqueletamento · Levantar café · Arruação / esparramação de cisco · Monitoramento de pragas (MIP) · Plantio / renovação |
| **I** | Irrigação e fertirrigação | Irrigação manual · Irrigação automática · Adubação via fertirrigação · Limpeza do sistema de irrigação |
| **C** | Colheita e pós-colheita | Colheita · Catação · Repasse |
| **E** | Estrutura e apoio | Manutenção de estradas e aceiros |

"Outra": sem categoria, sem badge. Termo ANTIGO gravado num boletim de
antes da v76 continua com badge: o de-para (`DEPARA_NOMES`) leva ao
termo de hoje e, quando o antigo é ambíguo, `TERMOS_LEGADO` guarda a
natureza dele — que é a mesma nos dois candidatos.

### 🌾 Grãos — categoria = fase do catálogo (OPS_GRAOS_FASES)
| Letra | Categoria (fase) | Operações |
|---|---|---|
| **R** | Pré-plantio (p**R**é) | Dessecação de pré-plantio · Calagem · Gessagem · Gradagem / preparo de solo · Manejo da palhada · Amostragem de solo |
| **P** | Plantio | Plantio / semeadura · Tratamento de sementes · Inoculação · Adubação de plantio (sulco) · Replantio · Avaliação de estande |
| **D** | Condução (con**D**ução) | Adubação de cobertura · Herbicida pós-emergente · Fungicida · Inseticida · Aplicação foliar / micronutrientes · Monitoramento de pragas e doenças · Controle de daninhas manual (escape) |
| **C** | Colheita | Dessecação de pré-colheita · Colheita mecanizada · Transporte ao armazém · Pesagem · Amostragem de umidade / impureza · Secagem / pré-limpeza |
| **S** | Pós-colheita (pó**S**) | Destruição de restos culturais · Semeadura de cobertura · Vazio sanitário |

Pré-plantio, Condução e Pós-colheita não podem usar a inicial (P e C
já são de Plantio e Colheita): a letra escolhida é a segunda/terceira
do nome, como manda a regra "letra que apareça no nome". "Outras
(cadastro do escritório)": sem categoria, sem badge.

### 🐂 Pecuária — categoria = grupo do catálogo (OPS_PECUARIA_FASES)
| Letra | Categoria (grupo) | Operações |
|---|---|---|
| **D** | Manejo diário | Contagem · Suplementação · Conferência de água / aguadas · Rotação de pasto (entrada e saída de lote) |
| **S** | Sanitário | Vacinação · Vermifugação · Controle de carrapato / mosca-do-chifre · Cura de bicheira · Cura de umbigo · Tratamento individual · Mortalidade |
| **R** | Reprodutivo | Estação de monta · IATF · Diagnóstico de gestação · Parto / nascimento · Desmama |
| **L** | Manejo de lote | Marcação / brincagem · Castração · Apartação · Pesagem · Embarque / venda · Compra / entrada de animais |
| **P** | Pastagem e estrutura | Roçada · Adubação de pastagem · Reforma de pasto · Manutenção de cerca / cocho / bebedouro · Controle de formiga |

Onde o badge aparece (v67): Diretoria › Faróis › unidade (todas as
operações da unidade, pelo id da visão) e boletim enviado (cartão
"Atividades" / "Operações do dia" do café e grãos; "Outros manejos" da
pecuária), pelo nome exato gravado no boletim. Onde NÃO aparece, por
desenho: apontamento em 3 passos; resumo de uma linha do boletim
(casa do gerente e painel — é resumo, não lista de operações);
movimentação, sanidade e manejo em massa da pecuária (blocos próprios,
cada um de uma natureza só); Cadastros › Catálogos (grãos e pecuária já
listam por fase — uma categoria por bloco; café mantido igual).

## Seções do boletim: eventual × esperada (v69)

Fonte oficial da classificação das seções do boletim diário, por
atividade, que alimenta o catálogo `SECOES_BOLETIM` do index.html e a
tabela `boletim_secao` do Supabase (`sql/047-secao-resposta.sql`). Os
três nunca divergem: mudou aqui, muda nos dois no mesmo pull request.
Classificação confirmada pelo Nilo em 08/09/2026 (decisão de negócio,
não técnica).

- **Eventual** — a seção registra eventos que legitimamente podem não
  acontecer num dia. Sem registro, o cartão oferece os dois chips
  **"Nada a registrar hoje" · "Registrar…"**: um toque grava a resposta
  explícita de ausência (`rascunho.secoes[id]`, com autor e hora) e
  recolhe o cartão; o 2º toque desfaz. A resposta declara que não há o
  que registrar — nunca que "está tudo bem" (regra 5 dos faróis).
- **Esperada** — execução esperada no dia (clima, equipe, operações,
  irrigação, cocho…). Não recebe os chips: a ausência ali é assunto do
  farol de leitura (dias sem registro, janela), nunca da tela de
  entrada. Aplicar nos dois lugares confundiria os conceitos.

A identidade é o `id` (chave substituta imutável, mesmo padrão de
`operacao_catalogo`); o nome é só rótulo. `campos` = listas do payload
cujo tamanho conta como registro (o mesmo cálculo no app,
`secaoRegistros`, e no banco, `boletim_secao_registros`). O rótulo do
2º chip (`acao`) é vocabulário por chave — nunca condicional por
atividade na tela.

| id | Atividade | Seção (cartão do boletim) | Tipo | campos (registro) | 2º chip |
|---|---|---|---|---|---|
| CAFE-CLIMA | ☕ Café | Clima do dia | esperada | — | — |
| CAFE-MO | ☕ Café | Mão de obra | esperada | — | — |
| CAFE-IRR | ☕ Café | Irrigação (gotejo) | esperada (já tem "Dia sem irrigação") | — | — |
| CAFE-ATIV | ☕ Café | Atividades por talhão | esperada | — | — |
| CAFE-COLHEITA | ☕ Café | Colheita | esperada (sazonal: fora da safra não há o que responder) | — | — |
| **CAFE-FITO** | ☕ Café | Pragas, doenças e daninhas | **eventual** | fito | Registrar ocorrência |
| CAFE-OBS | ☕ Café | Observações e pendências | esperada (texto livre) | — | — |
| GRAOS-CLIMA | 🌾 Grãos | Clima do dia | esperada | — | — |
| GRAOS-MO | 🌾 Grãos | Mão de obra | esperada | — | — |
| GRAOS-OPER | 🌾 Grãos | Operações do dia | esperada | — | — |
| GRAOS-IRG | 🌾 Grãos | Irrigação (pivôs) | esperada (já tem "Não rodou" por pivô) | — | — |
| **GRAOS-FITO_OCOR** | 🌾 Grãos | Pragas, doenças e daninhas (id mantido — chave substituta; até a v100 o cartão também tinha as ocorrências) | **eventual** | fito | Registrar ocorrência (aciona "＋ praga / doença / daninha") |
| GRAOS-OBS | 🌾 Grãos | Observações e pendências | esperada | — | — |
| PEC-CLIMA | 🐂 Pecuária | Clima do dia | esperada | — | — |
| PEC-MO | 🐂 Pecuária | Mão de obra | esperada | — | — |
| **PEC-MOV** | 🐂 Pecuária | Pecuária › Movimentação do rebanho | **eventual** | pecuaria.mov | Registrar movimento |
| **PEC-SAN** | 🐂 Pecuária | Pecuária › Sanidade | **eventual** | pecuaria.san + pecuaria.massa | Registrar tratamento |
| PEC-REP | 🐂 Pecuária | Pecuária › Reprodução | esperada (formulário de estado) | — | — |
| PEC-NUT | 🐂 Pecuária | Pecuária › Cocho e nutrição | esperada (trato diário) | — | — |
| PEC-CONT | 🐂 Pecuária | Pecuária › Contagem por lote / pasto | esperada | — | — |
| PEC-PASTO | 🐂 Pecuária | Pecuária › Pasto e estrutura | esperada (formulário de estado) | — | — |
| PEC-MANEJO | 🐂 Pecuária | Pecuária › Outros manejos | esperada (pelo farol de leitura; opção "Outros manejos eventual" não escolhida) | — | — |
| PEC-OBSPEC | 🐂 Pecuária | Pecuária › Observações de pecuária | esperada (texto livre) | — | — |
| PEC-OBS | 🐂 Pecuária | Observações e pendências | esperada | — | — |

Estados do cabeçalho do cartão eventual (componente único
`resumoSecaoHtml` / `chipsRespostaSecao` / `pintarSecoesResposta`):
"sem resposta" (não respondido — texto neutro desde a v70, cinza
`--tinta-2`, sem cobrança),
"sem ocorrência" (respondido — cinza) e "N registros" (verde, como
sempre; Movimentação mantém o contador próprio "2 nascimentos · 1
morte"). Registro e "sem ocorrência" nunca coexistem: adicionar um
registro apaga a resposta (`limparRespostasSecao`), no app e no banco.
Sem ação em massa, sem modal, sem campo novo de digitação. Desde a v70
(decisão do Nilo) o envio exige resposta em toda seção eventual:
registro ou "Nada a registrar hoje"; seção esperada fica fora.

## Planejamento — reunião mensal e semana (v77)

Fonte oficial do vocabulário do módulo de planejamento. Componentes
ÚNICOS nas três atividades: o que muda por atividade é o de-para de
descrição → operação do boletim (sinônimos abaixo), nunca a tela.

### Status da tarefa (`PLAN_STATUS`)

| id | rótulo | farol |
|---|---|---|
| `a_iniciar` | A iniciar | por prazo (🟢 🟡 🔴) |
| `em_execucao` | Em execução | por prazo (🟢 🟡 🔴) |
| `finalizado` | Finalizado | ✅ |
| `aguardando_terceiro` | Aguardando terceiro | ⏸️ cinza — **nunca vermelho** |
| `aguardando_clima` | Aguardando clima | ⏸️ cinza — **nunca vermelho** |
| `cancelado` | Cancelado (com motivo) | — |

Tarefa **sem prazo** também é ⏸️ cinza. Vermelho é só 2 dias, hoje ou
vencido (rótulo ATRASADO, que descreve o PRAZO, nunca a pessoa);
amarelo é de 3 a 7 dias; verde é mais de 7 dias.

### Motivos de trava (`PLAN_MOTIVOS_TRAVA`) — chips de um toque

| id | chip | vira o status |
|---|---|---|
| `insumo` | falta insumo | aguardando terceiro ("aguardando insumo") |
| `peca` | falta peça | aguardando terceiro ("aguardando peça") |
| `gente` | falta gente | aguardando terceiro ("aguardando gente") |
| `maquina` | falta máquina | aguardando terceiro ("aguardando máquina") |
| `chuva` | chuva | aguardando clima ("aguardando o tempo firmar") |
| `outro` | outro | aguardando terceiro ("aguardando") |

### Novo prazo em um toque (`PLAN_NOVOS_PRAZOS`)
`+7 dias` · `+15 dias` · `fim do mês` · `próxima reunião` (dia 10).
Nunca calendário nem teclado: quem está no campo não digita.

### Ações da tarefa no lugar (v91) — rótulos do componente único
Fileira (`planAcoesTarefa`, listas e folha do gerente, três atividades):
- grupo SITUAÇÃO (excludente): `Comecei` · `Concluí` · `Travado` — o chip-pai
  mostra o motivo escolhido: "Travado · falta peça";
- grupo ATRIBUTOS (independentes; só escritório/Diretoria, por
  `ACOES_PERFIL.tarefa_prazo` / `tarefa_meta`): `Novo prazo` ("Novo prazo ·
  30/09" quando repactuado) · `Definir meta` / `Meta · 96 ha`.
Rótulos do 2º nível: `Por quê?` · `Novo prazo` · `Meta em ha`. Botão de
avanço `Gravar meta`; o que falta: "Informe a área planejada em ha".
Retorno no lugar: `✔ Salvo · em execução` · `finalizada` · `travada: <motivo>`
· `prazo DD/MM` · `meta N ha` · `meta retirada` — sempre seguido de
`desfazer`. Linha de estado do cartão (`planEstadoTexto`): `em execução` ·
`finalizado hoje` · `finalizado em DD/MM` · `cancelado`; tarefa finalizada lê
`prazo DD/MM` no lugar de `vence DD/MM`. Histórico: a reversão grava o motivo
`desfeito` ("status: finalizado → em execução (desfeito)") e o campo `meta`
lê "meta: sem meta → 96 ha".

### Origem da tarefa (`PLAN_ORIGENS`)
`mensal` = rodada da reunião · `semana` = tarefa nova da semana ·
`avulsa` = criada no escritório fora dos dois ritos.

### Tipo do item (`PLAN_TIPOS_ITEM`)
`tarefa` (tem unidade e prazo) · `assunto` (assuntos gerais da ata) ·
`investimento` (necessidades de investimento). Assunto e investimento
não têm fazenda nem prazo, por desenho.

### De-para da ata (`DEPARA_ATA_PADRAO`, editável em Cadastros)

| nome na ata | unidade do app | observação |
|---|---|---|
| FMC Igrejinha | f14c Monte Carmelo — Café | área "Igrejinha" |
| FMC Lazaro | f14c Monte Carmelo — Café | área "Lazaro" |
| FMC Caxico | f14c Monte Carmelo — Café | área "Caxico" |
| FMC Ernane | f14c Monte Carmelo — Café | área "Ernane" |
| FMC Arrendo | f14c Monte Carmelo — Café | área "José Eustáquio" |
| Lagamar (Rodrigo) | f20 Lagamar Café (Rodrigo) | |
| Lagamar (Grupo) | f03c Rio Preto-Lagamar — Café | |
| Café 5º · Café 6º | f24 Vereda Café 5º e 6º | |
| Café 5º e 6º | f24 Vereda Café 5º e 6º | v90: nome do quadro do escritório; "Café 5º" e "Café 6º" são áreas dela |
| Rio Preto Café Rodrigo | f20 Lagamar Café (Rodrigo) | v90 |
| Rio Preto Café Grupo | f03c Rio Preto-Lagamar — Café | v90 |
| Vereda 365 | f22c Vereda — Café | v90: 365 é a rodovia — distingue da Vereda Romaria |
| Monte Carmelo - Ernane | f14c Monte Carmelo — Café | v90: área "Ernane" |
| Caxico | f14c Monte Carmelo — Café | v90: área "Caxico" |
| Romaria | f23 Vereda Romaria | |
| Vereda | f22c Vereda — Café | |
| Mata Preta | f13c Mata Preta — Café | |
| Água Limpa | f01 Água Limpa | |
| São Félix | f21 São Félix — Arrendamento | |
| Marimbondo · Cristo Redentor · Córrego Grande (Dr. Adilson) | — | **fora do escopo**: ignoradas sempre, sem perguntar |

Identidade pelo **id** da unidade, nunca por pedaço de nome. Nome que
não está aqui NÃO é adivinhado: entra na pré-visualização como
"unidade não reconhecida" e a pessoa escolhe (regra 3 do plano de
safra). Igrejinha e Lazaro entraram como áreas de Monte Carmelo — Café
(talhões `t057` e `t058`, área a confirmar em Cadastros), no mesmo
padrão de Caxico, Ernane e José Eustáquio.

### Leitura da ata pela linguagem

| o que aparece na linha | vira |
|---|---|
| `PRAZO: DD/MM/AA` | prazo (sem isso, tarefa sem prazo → farol cinza) |
| `96 há`, `22 ha`, `40 hectares` | área em ha |
| "Ok", "Finalizado", "Concluído", "Pronto", "Feito" | FINALIZADO |
| "em andamento", "iniciou", "iniciado", "finalizando", "começou" | EM EXECUÇÃO |
| "falta", "fazer", "aplicar", "programar", "iniciar" | A INICIAR (é também o padrão) |
| "aguardando…", "falta chegar", "falta entregar", "falta peças", "cobrar <fornecedor>", "aguardando repasse", "aguardando aprovar" | AGUARDANDO TERCEIRO (captura o terceiro: Cooxupé, Diferpan, Cemig…) |
| "aguardando sol", "quando parar as chuvas", "N dias de sol", "parar de chover" | AGUARDANDO CLIMA |
| `(Renatinho/ Renato)`, "Definido com Cristian" | responsável |
| "Assuntos gerais", "Necessidades de investimento" | lista separada, sem fazenda e sem prazo |

Ordem de decisão: FINALIZADO vence tudo; depois clima; depois terceiro;
depois a linguagem de execução. Reimportar a mesma ata não duplica
(chave: rodada + unidade + descrição normalizada).

### Quadro do escritório — matriz fazenda × insumo (v90, `QUADRO_COLUNAS`)

Segundo formato da MESMA colagem (Planejamento › Importar ata e porta
única "Colar do WhatsApp", onde é classificado como ata: "parece o quadro
de planejamento do escritório"). Detecção (`quadroDetectar`): cabeçalho
com 3+ rótulos de coluna conhecidos + linha com 2+ células de status;
células por tabulação (planilha; vazia = vazia), por "|" ou por espaço
(vazia = "—"). Data do quadro: dd/mm/aa(aa) nas 3 primeiras linhas; sem
data, o dia da colagem. Entra na rodada do MÊS da data do quadro.

| coluna (rótulo do escritório = descrição da tarefa) | natureza | produto | vínculo com o boletim |
|---|---|---|---|
| Uréia | nutrição | de-para → Ureia | `PLAN_SINONIMOS` por palavra |
| Nitrato | nutrição | de-para → Nitrato de amônio | idem |
| KCl | nutrição | de-para → KCl | kcl → Adubação via lanço |
| Phusion | nutrição | de-para → Phusion | idem |
| Sulf. Manganês | nutrição | de-para → Sulf. Manganês | idem |
| Ácido Bórico | nutrição | de-para → Ácido Bórico | idem |
| Sulf. Zinco | nutrição | de-para → Sulf. Zinco | idem |
| Pulverização | fitossanitária | **nenhum** (não passa pelo de-para) | pulverização → Pulverização manual |

Nutrição: o produto passa a existir em `D.insumos` na gravação
(`insGarantirProduto`) e a tarefa leva `produto`. Coluna fora do catálogo
para na pré-visualização ("Produto não reconhecido": ligar a um produto do
cadastro, usar sem produto ou deixar de fora) — nunca adivinhada.

| célula | status da tarefa |
|---|---|
| OK | finalizado |
| REALIZANDO | em execução |
| REALIZAR | a iniciar |
| vazia ("—", em branco) | **não cria tarefa e não altera a que existe** |
| texto não reconhecido | vale como vazia, com aviso na pré-visualização |

Tarefa criada pelo quadro nasce **sem prazo** (⏸️ cinza — nunca vermelho),
com origem "quadro do escritório de DD/MM" e a descrição = rótulo da
coluna, com a área da unidade no início quando a linha é uma área
("Ernane — Uréia" ≠ "Caxico — Uréia" ≠ "Uréia").

**Conciliação antes de gravar** (`quadroConciliar`, por unidade, contra as
tarefas da rodada do mês): **Atualiza** (existe, status diferente — o
status do quadro vence, inclusive voltando; prazo, área, responsável e
bloqueio ficam; histórico "de → para (quadro do escritório de DD/MM)") ·
**Sem mudança** (existe, status bate — nada grava) · **Criar** · **Só na
ata** (o quadro não fala dela — nada muda). Exceção declarada na tela:
REALIZAR sobre AGUARDANDO TERCEIRO / CLIMA fica em "Sem mudança" com a nota
"aguardando terceiro mantido — o quadro não diz que a espera acabou".

**Semelhança forte** (`quadroParecida`): uma palavra inteira da descrição da
ata é o termo do insumo, ou começa por ele (termo com 4+ letras) — "Fazer
KCL e ferti", "Kcl em andamento", "Kcl falta chegar" × coluna KCl. Linha COM
área só casa com tarefa daquela área; linha SEM área só com tarefa sem
prefixo de área. Vai para "❓ Confirmar se é a mesma tarefa": É a mesma
(grava `t.quadroRotulo` = rótulo da coluna) · São diferentes (grava
`t.quadroNao` += rótulo normalizado) · Decidir depois (a célula fica fora
desta gravação). Nada é gravado antes da resposta; a escolha vale para as
próximas importações. Fora do escopo (`fora:true`) descarta com aviso;
nome desconhecido para na pré-visualização ("Unidade não reconhecida").
Reimportar o mesmo quadro não cria nem altera nada.

### Vínculo com o boletim (`PLAN_SINONIMOS`) — o app SUGERE, nunca conclui

Descrição da tarefa → operação do catálogo da atividade da unidade. Só
para SUGERIR a conclusão quando o registro correspondente entra no
boletim do dia; a conclusão continua sendo um toque da pessoa.

- **Café:** kcl → Adubação via lanço · ferti/fertirrigação → Adubação
  via fertirrigação · esqueletar/esqueletamento → Poda mecanizada
  esqueletamento · varrição → Colheita · levantar → Levantar café ·
  calcário/gesso → Calagem / gessagem · herbicida → Capina química
  manual · roçada → Capina mecânica com roçadeira · adubação → Adubação
  manual · desbrota → Desbrota manual · pulverização → Pulverização
  manual · irrigação → Irrigação automática.
- **Grãos:** kcl/cobertura → Adubação de cobertura · calcário → Calagem ·
  gesso → Gessagem · dessecação → Dessecação de pré-plantio · plantio →
  Plantio / semeadura · colheita → Colheita mecanizada · herbicida →
  Herbicida pós-emergente · fungicida → Fungicida · inseticida →
  Inseticida.
- **Pecuária:** vacina/vacinação → Vacinação (especificar) ·
  vermifugação → Vermifugação · roçada → Roçada · cerca/cocho →
  Manutenção de cerca / cocho / bebedouro · pesagem → Pesagem · desmama
  → Desmama · formiga → Controle de formiga.

Além dos sinônimos, casa por palavra inteira de 5+ letras do nome da
operação. **Tarefa de estrutura** (caixa d'água, piscinão, talude,
adutora, barracão, cerca, estrada, aceiro, represa, bomba, poço, rede
elétrica, curral, laboratório, reforma, construção, montagem) NUNCA
recebe sugestão: status só manual.

### Planejado × executado (v78) — o que cada número significa

| número | de onde sai | regra |
|---|---|---|
| **planejado** | `t.meta` (informada pelo escritório) ou `t.area` (a área que a ata trouxe) | sem nenhum dos dois não há barra nem restante — o app conta os lançamentos e diz que falta a área |
| **executado** | soma da área dos talhões DISTINTOS com lançamento casado, na janela da tarefa | o mesmo talhão lançado duas vezes conta UMA vez; nunca passa da meta na barra (o excedente aparece à parte) |
| **restante** | planejado − executado | arredondado depois do executado: os três SEMPRE fecham na tela |
| **janela da tarefa** | de `inicioReal` (ou `criadoEm`) até hoje — ou até `concluidoEm` | tarefa concluída congela o número |
| **esforço** | lançamentos (talhão × operação × dia) e, quando houver, pessoas-dia | é o denominador do "% fora do plano" |

**Executado fora do plano** = lançamento do mês que não casou com nenhuma
tarefa da unidade (qualquer status, menos cancelada). Não é cobrança: é o
que apareceu no dia e não estava na ata — assunto para a próxima reunião.
**Sem lançamento** = nenhum registro do boletim casou com a tarefa; é
ausência de REGISTRO, nunca afirmação de que não foi feito.

## Insumos — produto, consumo e mensagem colada (v86)

Fonte oficial do vocabulário do módulo de insumos. O que muda por
atividade é este catálogo; a tela é a mesma nas três (CLAUDE.md, c4).

### Categorias de produto (`INS_CATEGORIAS`)

| chave | rótulo | exemplos |
| --- | --- | --- |
| `fertilizante` | Fertilizante | Nitrato de amônio, Ureia, KCl, MAP, Sulfato de amônio |
| `corretivo` | Corretivo | Calcário, Magnesita, Gesso agrícola |
| `defensivo` | Defensivo | Phusion, Omite |
| `outro` | Outro | o que não couber acima |

A categoria é atributo do cadastro do produto (Cadastros › Insumos), como
a letra do badge de operação (v67) — nunca derivada de pedaço de nome.

### De-para de produtos (`DEPARA_PRODUTOS_PADRAO` / `D.deparaProdutos`)

Apelido que o grupo usa → produto do cadastro, por igualdade EXATA da
chave normalizada. `plano` é a chave do mesmo insumo no plano do agrônomo
(`PLANO_INSUMOS`), usada só na conferência agronômica do escritório.

| termo na mensagem | produto | categoria | plano |
| --- | --- | --- | --- |
| Nitrato · Nitrato de amônio | Nitrato de amônio | fertilizante | `nitrato` |
| Ureia | Ureia | fertilizante | `ureia` |
| Sulfato de amônio | Sulfato de amônio | fertilizante | `sulfato_amonio` |
| KCl · Cloreto de potássio | KCl | fertilizante | `kcl` |
| MAP | MAP | fertilizante | — |
| Calcário | Calcário | corretivo | — |
| Magnesita | Magnesita | corretivo | — |
| Gesso · Gesso agrícola | Gesso agrícola | corretivo | — |
| Phusion | Phusion | defensivo | `phusion` |
| Omite | Omite | defensivo | — |
| Sulf. Manganês | Sulf. Manganês | fertilizante | — (v90, coluna do quadro) |
| Ácido Bórico | Ácido Bórico | fertilizante | — (v90, coluna do quadro) |
| Sulf. Zinco | Sulf. Zinco | fertilizante | — (v90, coluna do quadro) |

Apelido novo confirmado na pré-visualização entra em `D.deparaProdutos` e
a próxima colagem não pergunta (aprendizado de formato).

### De onde sai o CONSUMO, por atividade (`INS_ATIVIDADE`)

| atividade | fonte no boletim | como vira quilos |
| --- | --- | --- |
| CAFÉ | atividade por talhão, campos opcionais `insProduto` + `insDoseKgHa` + `insAreaHa` (só nas operações de `INS_OPS_CONSUMO`) | dose × área (área do talhão quando o campo fica em branco) |
| GRÃOS | adubação de cobertura, adubo de plantio, calagem, gessagem e os produtos da receita de aplicação | dose × área; t/ha × 1.000 |
| PECUÁRIA | evento com produto + dose por cabeça, e a reposição de cocho em kg | dose × cabeças; cocho em kg direto |

`INS_OPS_CONSUMO.CAFE` = Adubação manual · Adubação via lanço · Adubação
orgânica · Adubação via fertirrigação · Aplicação via drench / via solo ·
Calagem / gessagem. Fora dessas operações o café não mostra os campos.

**O que NÃO vira quilos, de propósito:** a calda do café ("receita") é
texto livre; saca e lata não têm equivalência declarada em kg; dose em
litro só conta para produto cuja base é litro. Nada é estimado.

### Seção do boletim

"📦 Insumos na fazenda" é seção de LEITURA: nasce fechada, não tem "＋" e
não recebe os chips de resposta de ausência da v69 (não há nada a
registrar ali — o que ela mostra é o resultado do que já foi lançado).

### Tipos de mensagem da porta única (`INS_TIPOS_MSG`)

| chave | rótulo | o que o app procura |
| --- | --- | --- |
| `remessa` | 📦 Remessa de insumo | 2+ linhas de "quantidade + unidade - FAZENDA" |
| `ata` | 📋 Ata de reunião | 2+ blocos "N.N – Fazenda" e 3+ linhas iniciadas por "-" |
| `chuva` | 🌧️ Relato de chuva | 2+ linhas com milímetros |
| `tarefas` | 🗒️ Tarefas avulsas | 2+ linhas soltas com pista de pendência (`INS_PISTAS_TAREFA`) |

Sem nenhum desses padrões o app NÃO escolhe: mostra os quatro chips para a
pessoa dizer o tipo, ou descartar.

## Ordem de serviço de máquina (v104) — vocabulário do pedido
Não é atividade de campo e não tem termo exclusivo: aparece igual para quem
preenche café, grãos, pecuária, confinamento ou pós-colheita (CLAUDE.md, c23).
O pedido tem seis coisas (a sexta, "Para onde vai a OS", pedida pelo Nilo na v105) — campo novo só com pedido do Nilo:

| # | Rótulo na tela | Como entra | Chave gravada (`D.osMaquina` / payload de `os_maquina`) |
|---|---|---|---|
| 1 | Número da máquina | teclado numérico; nome do cadastro como conferência | `maquinaNumero` (só dígitos, sem zero à esquerda), `maquinaId`, `maquinaNome` |
| 2 | Dia | automático (hoje em Brasília), só mostrado | `data` (AAAA-MM-DD) |
| 3 | A máquina está parada? | chips SIM · NÃO | `parada` ("SIM" / "NAO") |
| 4 | O que quebrou | texto livre, até 600 caracteres ("Do seu jeito. Exemplo: pino do engate") | `defeito` |
| 5 | Para onde vai a OS (v105) | texto, até 60 caracteres ("Nome da oficina, torneadora ou loja"); os destinos já usados no aparelho viram chips que preenchem o campo | `destino` (só no payload; OS da v104 não tem) |
| 6 | Seu nome | texto, lembrado no aparelho | `solicitante` |

Fazenda de onde a OS saiu: `unidadeId` (id da FAZENDA-MÃE) e `fazendaNome` —
sem campo quando o código enxerga uma fazenda só; "Qual fazenda?" (lista
nativa das fazendas-mãe, sem repetição) quando enxerga várias. Número da OS:
`numero`, dado pelo banco (mostrado com 4 dígitos: "OS nº 0012"). Rótulos do
PDF (a OS em papel): "ORDEM DE SERVIÇO", "Nº DA OS", "1 · Pedido feito no
aplicativo" e, desde a v106 (a OS é nossa; o prestador não escreve nela),
"2 · Autorização — só a nossa empresa preenche" (Quem autorizou · Valor orçado
R$ · Data), "3 · Recebimento — quem recebe o serviço de volta" (Nome · Peça
velha voltou · Ficou bom · Não ficou), "4 · Fechamento — escritório" (Nº da
nota · Valor final R$ · Data) e o aviso "PRESTADOR DE SERVIÇO: não escreva
nesta OS…". Até a v105 a faixa 2 era "A oficina preenche" (retirada).

## Termos exclusivos por atividade (checagem de poluição)

Lista oficial que `scripts/checar-poluicao.cjs` lê para procurar
vocabulário de uma atividade na tela de outra (regra do CLAUDE.md,
seção PADRÕES DE TELA, item c). Só entram aqui palavras que NÃO têm
uso legítimo fora da própria atividade — "sacas", "colheita",
"lâmina", "umidade", "lote", "plantio" e "roçada" ficaram de fora
porque aparecem em mais de uma. Comparação sem acento, sem
maiúscula e por palavra inteira. Termo novo em catálogo de uma
atividade? Acrescente aqui na mesma tarefa.

### Café
café, cafezal, cereja, florada, requeima, lata, latas, terreiro,
secador, tulha, gotejo, gotejadores, derriça, desbrota, arruação,
esparramação, peneira, catação, bicho-mineiro, broca-do-café,
passada, repasse, maturação, benefício, recepa, decote

> A revisão de nomenclatura da v76 não acrescentou termo exclusivo
> novo: "desbrota" já estava na lista (e "Desbrota manual" a contém),
> "Levantar café" cai em "café", e "trincha", "roçadeira",
> "pulverização", "capina", "adubação" e "fertirrigação" têm uso
> legítimo em grãos e/ou pecuária — pelo mesmo motivo que "roçada" e
> "plantio" ficaram de fora desde o começo.

### Grãos
pivô, pivôs, soja, milho, feijão, percentímetro, dessecação,
estande, cultivar, híbrido, palhada, vazio sanitário, semeadura,
inoculação, população, espaçamento, subsolador, sementeira,
arrendado, quimigação, buva, capim-amargoso, ferrugem-asiática,
percevejo, cigarrinha, lagarta, mosca-branca, silo, grãos ardidos

### Pecuária
bezerro, bezerra, garrote, novilha, touro,
touros, vaca, vacas, rebanho, pasto, pastos, retiro, retiros,
IATF, bicheira, berro, desmama, sal mineral, proteinado,
vermifugação, everminou, apartação, castração,
aguadas, porteira, capataz, prenhes, gestação, carrapato

> v102: "cabeça", "cabeças", "cocho", "boi", "gado", "brinco", "pesagem"
> e "embarque" saíram desta lista porque têm uso legítimo no
> confinamento (regra do cabeçalho: só entra palavra sem uso fora da
> própria atividade). "Curral", "enfermaria", "frigorífico" e
> "romaneio" NÃO entram na lista do confinamento pelo mesmo motivo
> (função "Auxiliar de curral" e "apartou p/ enfermaria" na pecuária;
> frigorífico e romaneio na saída de gado e nas remessas).

### Confinamento
CMS, GMD, timpanismo, acidose, clostridiose, nelore, angus, FarmTell,
sobra de cocho, dias de cocho, grupo genético, lotes no cocho,
cabeças vivas, ofegação, necropsia, poeira, morbidade

> v103: "ofegação", "necropsia", "poeira" (condição do curral) e
> "morbidade" entraram na lista. "Bebedouro" e "monta" NÃO entram, pelo
> mesmo motivo de "curral": a pecuária já usa os dois ("Manutenção de cerca
> / cocho / bebedouro", "Problema bomba / bebedouro", "Estação de monta").

## Operação do Agro1 → operações do app (v96) — `ERP_OPERACOES`
Catálogo por chave, usado SÓ para dois fins: o escopo do 🔸 "só no app"
(que lançamentos do boletim, na mesma operação e competência do relatório,
ficaram sem linha do Agro1) e a sugestão de tarefa (C8). O casamento linha a
linha NÃO usa operação — a chave é talhão + insumo + janela + quantidade.
Operação do Agro1 sem de-para: o casamento continua e o 🔸 fica vazio.

| operação no Agro1 | ☕ Café | 🌾 Grãos | 🐂 Pecuária |
| --- | --- | --- | --- |
| FERTIRRIGAÇÃO | Adubação via fertirrigação | Adubação de cobertura · Aplicação foliar / micronutrientes | — |
| ADUBAÇÃO | Adubação manual · Adubação via lanço · Adubação orgânica | Adubação de cobertura · Adubação de plantio (sulco) | — |
| CALAGEM | Calagem / gessagem | Calagem | — |
| GESSAGEM | Calagem / gessagem | Gessagem | — |
| PULVERIZAÇÃO | Pulverização manual · Pulverização mecanizada | Fungicida · Inseticida · Herbicida pós-emergente | — |

Lançamento SEM quantidade que o casamento reconhece (`ERP_ATIVIDADE`, por
chave): café = setor marcado em "Fertirrigação hoje? › Em quais setores?" e
operação de `INS_OPS_CONSUMO` sem produto/dose; grãos = operação de adubação,
calagem, gessagem ou aplicação sem produto; pecuária = evento com produto sem
quantidade. Vocabulário dos resultados (igual nas três atividades): ✅ Bate ·
✅ Lançado sem quantidade · ⚠️ Quantidade diferente · ⚠️ Talhão diferente ·
⚠️ Fora da janela · ➕ Só no Agro1 · 🔸 Só no boletim — relatam REGISTRO, nunca
trabalho.
