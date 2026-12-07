/* Textos das fases e perguntas do quiz final */
const PH=[
 {t:'Cidade poluída',bg:'cidade',y0:330,goal:8,ic:'recicla',it:['garrafa','lata','sacola','caixa','garrafa2'],
  tip:'Dica da fada: azul é papel, vermelha é plástico e amarela é metal. Leve cada lixo à lixeira certa!',
  intro:'A poluição criou um monstro! Ajude a recuperar Terra Verde. Pegue um lixo de cada vez e leve até a lixeira certa: azul é papel, vermelha é plástico e amarela é metal. Se precisar de uma dica, procure a fada na rua!',
  end:'A cidade está mais limpa! Como prêmio, você ganhou o Raio da Reciclagem ♻️. Agora vamos cuidar do rio!'},
 {t:'Rio contaminado',bg:'rio',y0:320,goal:9,ic:'recicla',
  tip:'Dica da fada: espere a mira passar sobre o lixo e aperte ESPAÇO. Não fisgue os peixes!',
  intro:'O rio está sujo e os peixes estão sofrendo! Reme com a canoa e pesque o lixo: a mira vermelha vai e volta sobre a água. Aperte ESPAÇO (ou o botão 🎣 no celular) quando ela estiver em cima do lixo! Cuidado para não fisgar os peixes e perder uma vida. A mira fica mais rápida a cada lixo pescado.',
  end:'Os peixes voltaram a nadar felizes! Água limpa é essencial para a vida. Você ganhou o Jato d’água 💧 (troque de arma com 1, 2 e 3). Agora, vamos à floresta!'},
 {t:'Floresta degradada',bg:'floresta',y0:250,goal:5,ic:'muda1',
  tip:'Dica da fada: fique sobre o canteiro até a muda crescer e atire nos sacos de lixo!',
  intro:'A floresta precisa de árvores! Fique em cima de cada canteiro até a muda crescer. Sacos de lixo vão tentar atrapalhar: atire neles com ESPAÇO (ou ◉)! Troque de arma com 1 e 2. Plante 5 árvores.',
  end:'A natureza está se recuperando! Você ganhou a Semente explosiva 🌱. Prepare-se para o desafio final!'}];
// perguntas do quiz: [pergunta, resposta certa, erradas...]; duas por fase, na ordem das fases
const FQ=[
 ['Na Cidade Poluída você separou o lixo nas lixeiras coloridas. Para que serve a coleta seletiva?','Separar o lixo por tipo para ele poder ser reciclado','Misturar tudo no mesmo saco','Deixar o lixo na rua'],
 ['Qual é a lixeira certa para a garrafa plástica que você recolheu?','A vermelha (plástico)','A azul (papel)','A amarela (metal)'],
 ['No rio, você pescou o lixo para salvar os peixes. O que o lixo causa na água?','Polui a água e prejudica os peixes e outros seres vivos','Deixa a água mais limpa','Dá mais oxigênio aos peixes'],
 ['Qual atitude ajuda a manter os rios limpos?','Jogar o lixo na lixeira e nunca nos rios','Jogar só as latas pequenas na água','Lavar o lixo dentro do rio'],
 ['Na Floresta você plantou árvores. Por que elas são importantes?','Elas limpam o ar, abrigam animais e protegem o solo','Só servem para enfeitar','Para produzir mais lixo'],
 ['Qual atitude ajuda a preservar as florestas?','Evitar o desmatamento e plantar mais árvores','Queimar o mato para limpar','Cortar árvores sem replantar']];
