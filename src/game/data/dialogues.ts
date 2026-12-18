import type { CharacterId, Expression } from './characters';

export type Speaker = CharacterId | 'narrador';

export interface DialogueLine {
  speaker: Speaker;
  text: string;
  expression?: Expression;
  /** Não adaptar ao protagonista (ex.: falas da Vivi quando ela é NPC). */
  keep?: boolean;
}

const anna = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'anna', text, expression });
const vivi = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'vivi', text, expression });
const dorval = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'dorval', text, expression });
const ana = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'ana', text, expression });
const bruna = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'bruna', text, expression });
const keila = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'keila', text, expression });
const gio = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'gio', text, expression });
const matheus = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'matheus', text, expression });
const tito = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'tito', text, expression });
const calebe = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'calebe', text, expression });
const alana = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'alana', text, expression });
const ruiva = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'ruiva', text, expression });
const babi = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'babi', text, expression });
const fulber = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'fulber', text, expression });
const lui = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'lui', text, expression });
const thiago = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'thiago', text, expression });
const alano = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'alano', text, expression });
const evelyn = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'evelyn', text, expression });
const luiz = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'luiz', text, expression });
const brayan = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'brayan', text, expression });
const fant = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'fantasias', text, expression });
const emi = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'emi', text, expression });
const narr = (text: string): DialogueLine => ({ speaker: 'narrador', text });

export const DIALOGUES = {
  annaIntro: [
    anna('Ei! Você é a novata? Vivi, né? O seu Arlindo falou que você chegava hoje.', 'surprised'),
    vivi('Sou eu! Primeiro dia. Tô tentando parecer que sei o que tô fazendo.', 'happy'),
    anna('Relaxa. Ninguém aqui sabe. A gente só finge com mais experiência.', 'happy'),
    anna('Eu sou a Anna. Tô aqui há três anos, sobrevivi a quatro Black Fridays e uma promoção de leite condensado.'),
    vivi('Uma promoção de leite condensado?', 'surprised'),
    anna('Não queira saber. Teve gente acampando no corredor 2.'),
    anna('Enfim: o gerente pediu pra abastecer umas prateleiras que ficaram vazias depois da abertura.'),
    anna('Toma, a lista. Arroz no corredor 1, feijão no 2 e óleo no 3.', 'happy'),
    narr('Vivi recebeu a Lista de produtos.'),
    anna('As caixas ficam no estoque, pela porta lá em cima, entre os corredores.'),
    anna('Lá você vai achar o Dorval. Ele cuida do estoque. Se ele estiver filosofando, só concorda.', 'happy'),
    anna('Dica de veterana: não tenta carregar tudo de uma vez. Coluna a gente só tem uma.'),
    vivi('Entendido. Estoque, caixas, prateleiras. Eu consigo.', 'happy'),
    anna('É assim que se fala. Quando terminar, volta aqui que eu te conto quem é quem nesse circo.', 'love'),
  ],

  annaHintNoBoxes: [
    anna('O estoque é pela porta grande lá em cima, entre os corredores. Tem uma placa escrito ESTOQUE.'),
    anna('As caixas de reposição ficam no meio do estoque. Procura as que têm etiqueta colorida.'),
  ],

  annaHintCarrying: [
    anna('Isso aí! Agora é só levar até as prateleiras vazias. São aquelas sem nada, com cara de abandono.', 'happy'),
  ],

  annaHintAlmost: [
    anna('Tá quase! Só falta repor o resto. Eu tô aqui cuidando da entrada... e da minha sanidade.'),
  ],

  annaComplete: [
    anna('Deixa eu ver... arroz, feijão, óleo. Tudo no lugar!', 'surprised'),
    anna('Vivi, você abasteceu as prateleiras sem derrubar nenhuma pirâmide de lata. Isso é recorde.', 'happy'),
    vivi('Sério? Era pra eu ter derrubado alguma coisa?', 'surprised'),
    anna('Tradicionalmente, sim. O último novato derrubou a pirâmide de milho. Duas vezes.'),
    anna('O seu Arlindo mandou isso aqui pra você. Não gasta tudo em café. Ou gasta, sei lá, a vida é sua.', 'happy'),
    narr('Vivi recebeu R$ 50,00.'),
    anna('Bem-vinda ao Atacadão, colega. Sobreviveu ao primeiro expediente.', 'love'),
    vivi('Primeiro de muitos. Acho.', 'happy'),
  ],

  annaIdle: [
    [anna('Sabia que o carrinho 7 tem uma roda torta desde 2019? Ninguém conserta. Virou patrimônio.')],
    [anna('Se um cliente perguntar se tem "aquele biscoito da propaganda", diz que acabou. Sempre acabou.')],
    [anna('O sistema do caixa 2 cai toda vez que alguém paga com moedas. Teoria minha: ele odeia moedas.')],
    [anna('Às vezes eu fico aqui só olhando a porta automática abrir pro nada. É terapêutico.', 'happy')],
    [anna('Já te falei da promoção de leite condensado? Não? Melhor assim.', 'love')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [anna('GNT. RESENHA QUANDO. Alguém responde o grupo, por favor.', 'surprised')],
    [anna('Eu sei dos meus princípios. E um deles é não lavar louça na copa. Aliás, nem em casa.', 'happy')],
    [anna('Esse fim de semana eu dormi 12 horas por dia. Todo dia. E ainda tô cansada. :3', 'love')],
    [anna('Parece que eu tô sempre no lugar errado. Tipo, sempre tem um corredor mais popular que o meu.')],
    // mais falas do grupo "Qual próxima resenha"
    [anna('Bruna, faça isso. Não cometa erros. É o lema da entrada.')],
    [anna('Meio-dia, 80 graus, e vocês falando das maldades do mundo. Vai repor, gente.', 'surprised')],
    [anna('Eu quero ser uma chefe bem ruim. Mas aí alguém traz café e eu amoleço.', 'happy')],
    [anna('Quem não pagar a vaquinha da resenha vai ter grupo separado só pra brigar.')],
    [anna('Quero dormir no sol. Mas com ventilador. É pedir demais?', 'love')],
    [anna('Ninguém vai jogar pôquer antes de me ajudar a fechar a entrada. Ninguém.')],
  ] as DialogueLine[][],

  dorvalIntro: [
    dorval('Opa. Você é a Vivi? A Anna falou que vinha gente nova.', 'surprised'),
    vivi('Eu mesma! Primeiro dia. Você é o Dorval?', 'happy'),
    dorval('Dorval, guardião do estoque. Conheço cada caixa daqui pelo nome.'),
    dorval('Aquela ali é a Cláudia. Tá aqui desde 2021. Ninguém sabe o que tem dentro e ninguém tem coragem de abrir.'),
    vivi('...Vou deixar a Cláudia em paz.', 'surprised'),
    dorval('Escolha sábia.', 'happy'),
  ],

  dorvalBeforeList: [
    dorval('Fala com a Anna primeiro. Oficialmente quem manda é o seu Arlindo, mas na prática é ela.'),
  ],

  dorvalHintBoxes: [
    dorval('As caixas da reposição são as de etiqueta colorida. Arroz e feijão pro lado esquerdo, óleo pro direito.'),
    dorval('E levanta com as pernas, não com as costas. Isso aqui é conselho de quem já aprendeu do jeito difícil.'),
  ],

  dorvalHandsFull: [
    dorval('Duas caixas de uma vez no primeiro dia? Respeito.', 'surprised'),
  ],

  dorvalHintAlmost: [
    dorval('Ainda tem caixa sua por aqui. Elas não vão andar sozinhas. Se andarem, me chama que é caso de estudo.'),
  ],

  dorvalIdle: [
    [dorval('O estoque é um lugar de paz. Até chegar caminhão de refrigerante às três da tarde.')],
    [dorval('Já pensou que toda caixa um dia foi uma árvore? E agora guarda papel higiênico. A vida dá voltas.')],
    [dorval('Se o seu Arlindo perguntar de mim, fala que eu tô fazendo inventário. Eu sempre tô fazendo inventário.', 'happy')],
    [dorval('A Cláudia mandou um abraço.', 'love')],
    [dorval('Você já reparou como a Bruna segura o copinho da degustação? Com uma elegância...', 'love'), dorval('...Esquece que eu falei isso.', 'surprised')],
    [
      dorval('Fui pegar café na degustação três vezes hoje. Eu nem gosto de café extraforte.'),
      dorval('A Bruna disse "de novo?". Ela lembrou de mim. Isso é um sinal, né?', 'love'),
    ],
    [
      dorval('Tô pensando em dar um nome de caixa pra Bruna. A caixa mais bonita do estoque.', 'love'),
      vivi('Dorval, isso é estranhamente romântico.', 'surprised'),
      dorval('Estoquista ama do jeito que sabe.', 'happy'),
    ],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [dorval('Cara. Olha essa pirâmide de milho. Que lindo isso, mano.', 'love')],
    [dorval('Mentira que o processador tá esse preço no encarte. Cacete. Vou levar dois.', 'surprised')],
    [dorval('Compra tudo aí e me manda teu pix. Depois eu vejo como te cobro, rsrs.', 'happy')],
    [dorval('Uma barulheira no estoque e ninguém entendendo nada. Meu ambiente natural.', 'happy')],
    // mais falas do grupo "Qual próxima resenha"
    [dorval('Desculpa, amigos, precisa fechar o carro pra resenha. Não vou gastar mil reais de gasolina sozinho.', 'surprised')],
    [dorval('Para de me ragebaitar, vou ficar triste, man.', 'surprised')],
    [dorval('Descer a escada do estoque depois de treinar perna. Ninguém merece.', 'surprised')],
    [dorval('Não devem existir segredos entre amigos. Por isso eu sei o que tem em todas as caixas.', 'happy')],
    [dorval('Vai ter resenha sim, seu Jerri. Pode avisar o grupo.', 'happy')],
    [dorval('Pensa num louco que gosta de chimarrão. Agora pensa num louco que gosta de chimarrão no estoque às sete da manhã.', 'happy')],
  ] as DialogueLine[][],

  anaIntro: [
    ana('Oi! Você é a novata? Prazer, eu sou a Ana. Do caixa 1.', 'happy'),
    vivi('Prazer! Eu sou a Vivi.', 'happy'),
    ana('Já conheceu a Anna lá da entrada? Ela é Anna com dois N. Eu sou Ana com um só.'),
    vivi('E qual é a diferença?', 'surprised'),
    ana('Um N de pura ostentação.', 'happy'),
    ana('Quando chamarem "Ana" no alto-falante, ninguém sabe se é comigo ou com ela. Então a gente finge que não ouviu.'),
    vivi('Estratégia sólida. Pode contar comigo.', 'love'),
    ana('Ah, e aquela que etiqueta tudo no corredor 3 é a Keila. Minha namorada. Se ela endireitar sua etiqueta, é carinho.', 'love'),
  ],

  anaHintWorking: [
    ana('O caixa ainda não abriu, então eu tô aqui ensaiando o "CPF na nota?". Tem que sair natural.'),
    ana('Se tá procurando as caixas de reposição, é no estoque. Pela porta lá em cima, entre os corredores.'),
  ],

  anaHintCarrying: [
    ana('Opa, reposição! Se cair, fala que foi o carrinho 7. Ele leva a culpa de tudo aqui.', 'happy'),
  ],

  anaCongrats: [
    ana('Fiquei sabendo que você abasteceu tudo! Primeiro dia e já é lenda.', 'surprised'),
    ana('Agora o Atacadão tem duas Anas e uma Vivi competentes. A gerência não vai aguentar.', 'love'),
  ],

  anaIdle: [
    [ana('Hoje um senhor tentou pagar com cupom de 2018. Eu admirei a coragem.')],
    [ana('Meu recorde é passar 47 itens em um minuto. Ninguém viu, mas aconteceu.', 'happy')],
    [ana('A Anna diz que a porta automática abre sozinha pro nada. Eu já vi. Prefiro não comentar.', 'surprised')],
    [ana('Se alguém perguntar o preço de algo sem etiqueta, a resposta oficial é "vou verificar". E a gente nunca volta.')],
    [ana('A Keila endireitou todas as etiquetas do meu caixa antes do turno. Namorar etiquetadora é isso: amor alinhado.', 'love')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [ana('Mano, eu sei ligar ventilador, persiana com temporizador e interruptor em três pontos. Mas o leitor do caixa 1 me vence.', 'surprised')],
    [ana('Abri uma enquete no grupo: quem dirige melhor. Eu já votei em mim. Duas vezes.', 'happy')],
    [ana('Eu odeio Excel com todas as minhas forças. O fechamento do caixa é em Excel. Ah não.', 'surprised')],
    [ana('Se o Inter ganhar, a Anna leva todo mundo pra comer sushi. É vdd, ela que disse.', 'happy')],
    [ana('Dois dias de folga e eu me sinto uma pessoa normal de novo. Aí eu volto pra cá.')],
    // mais falas do grupo "Qual próxima resenha"
    [ana('Eu não aguento mais os homens desse grupo. Os do estoque, principalmente.', 'surprised')],
    [ana('Meu pesadelo é usar furadeira. O segundo pesadelo é o Excel.', 'surprised')],
    [ana('Aprendi a dirigir num Voyage 90 rebaixado. Depois disso nenhuma fila de caixa me assusta.', 'happy')],
    [ana('Com o freio do carro do Dorval nada para mesmo. Nem a resenha.', 'happy')],
    [ana('Ano que vem eu quero ir num evento chique de vinícola. Duzentos conto, vinho e queijo à vontade. Quem vem?', 'love')],
    [ana('Ninguém tem espaço no carro pra levar as compras da resenha? Nem uma sacolinha?', 'surprised')],
  ] as DialogueLine[][],

  brunaIntro: [
    bruna('Bom dia. Degustação de café extraforte. Aceita?'),
    vivi('Ah, oi! Sou a Vivi, novata. Você é da promoção?', 'happy'),
    bruna('Bruna. Promotora. Eu e esta placa de OFERTA somos uma equipe.'),
    bruna('Ela não diz oferta de quê. Eu também não. É estratégia de marketing.', 'happy'),
    vivi('Funciona?', 'surprised'),
    bruna('Ninguém nunca perguntou. Então tecnicamente sim.'),
  ],

  brunaSample: [
    bruna('Toma. Copinho de degustação. Um por funcionário, as regras são claras.'),
    narr('Vivi tomou o cafezinho da degustação. +10 de energia.'),
    vivi('Isso é bom demais pra ser grátis.', 'love'),
    bruna('É grátis porque é pequeno. Tudo na vida tem um porém.'),
  ],

  brunaHint: [
    bruna('Prateleira vazia é ruim pra degustação. O cliente vem pelo café e sai sem arroz. Vai lá, novata.'),
  ],

  brunaCongrats: [
    bruna('Vi que os corredores ficaram cheios. Bom trabalho.', 'happy'),
    bruna('Vou contar pra placa. Ela vai ficar orgulhosa.', 'love'),
  ],

  brunaIdle: [
    [bruna('Hoje já ofereci café pra 14 pessoas. 3 aceitaram. 1 era o seu Arlindo, que pegou 4 copinhos.')],
    [bruna('Às vezes um cliente pergunta "é de graça mesmo?". Eu digo "por enquanto". Eles bebem mais rápido.', 'happy')],
    [bruna('Essa pirâmide de milho me observa. Eu observo de volta. É uma relação de respeito.', 'surprised')],
    [bruna('Se a Anna perguntar, eu não sei quem colocou a placa de piso molhado ali. Ninguém sabe.')],
    [bruna('O Dorval vem pegar café três vezes por dia e faz careta toda vez. Deve ser muito fã da promoção.', 'surprised')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [bruna('Sabia que eu tô fazendo um jogo desse mercado? Vai ser o melhor jogo do mundo.', 'happy')],
    [bruna('Ontem eu botei um cara fantasiado no jogo. Hoje ele apareceu aqui às cinco. Coincidência?', 'surprised')],
    [bruna('O difícil é fazer os desenhos. O povo leva até violão pra resenha, como é que eu desenho isso?')],
    [bruna('Tenho que atualizar tudo, mudou muita coisa. É O FULBER KKKKK. Desculpa, lembrei de uma coisa.', 'happy')],
    // mais falas do grupo "Qual próxima resenha"
    [bruna('O GTA 7 vai ser no Atacadão. Escreve o que eu tô dizendo.', 'happy')],
    [bruna('Vou botar todo mundo pra usar camisa do Grêmio no jogo. Menos quem pedir com jeitinho.', 'happy')],
    [bruna('Tô fazendo uma mesa de pôquer no jogo. Quem perder repõe o arroz.', 'happy')],
    [bruna('Logo vou botar pra celular, pra quem quiser jogar. Tô melhorando o mobile.')],
    [bruna('Brincar de esconde-esconde no estoque depois do expediente. Ideia minha. Aprovada por mim.', 'happy')],
  ] as DialogueLine[][],

  keilaIntro: [
    keila('Opa, opa, cuidado, essa etiqueta tá torta! ...Ah, oi! Você é a novata?', 'surprised'),
    vivi('Sou a Vivi! Primeiro dia.', 'happy'),
    keila('Keila. Etiquetadora oficial do Atacadão. Se tem um preço nesse mercado, fui eu que colei.', 'happy'),
    keila('Regra número um: etiqueta reta. Regra número dois: etiqueta reta. Regra três é surpresa, eu ainda tô decidindo.'),
    vivi('Anotado. Etiqueta reta.'),
    keila('Gostei de você. Tem cara de quem respeita uma gôndola alinhada.', 'love'),
    keila('Já conheceu a Ana do caixa 1? É minha namorada. Se ela disser que eu falo rápido, é calúnia.', 'happy'),
  ],

  keilaHintWorking: [
    keila('Arroz corredor 1, feijão corredor 2, óleo corredor 3. E eu sei o preço de todos de cabeça, caso alguém pergunte.'),
    keila('As vazias têm uma etiqueta vermelha de FALTA. Fui eu que coloquei. Com amor.', 'happy'),
  ],

  keilaHintCarrying: [
    keila('Quando abastecer, rótulo virado pra frente, tá? Se ficar de lado eu vou sentir de longe.', 'surprised'),
  ],

  keilaCongrats: [
    keila('Passei pelos corredores e... tá tudo alinhado. Rótulo pra frente. Vivi, eu tô emocionada.', 'love'),
  ],

  keilaIdle: [
    [keila('Alguém convence minha mulher que não temos 35 mil pra dar num Civic.', 'surprised')],
    [keila('Hoje eu etiquetei 312 produtos. Minha etiquetadora pediu férias.')],
    [keila('Sabe o que é pior que etiqueta torta? Duas etiquetas com preço diferente no mesmo produto. Eu tenho pesadelos.', 'surprised')],
    [keila('A Ana diz que eu falo rápido. Eu não falo rápido, o resto do mundo que escuta devagar. Mas ela é minha namorada, então eu deixo ela achar que tem razão.', 'happy')],
    [keila('Etiquetei a marmita da Ana hoje: "ALMOÇO DA ANA - VALOR: INESTIMÁVEL". Ela fingiu que ficou brava.', 'love')],
    [keila('Se o seu Arlindo mudar o preço do óleo de novo hoje, eu vou etiquetar a testa dele.')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [keila('É PRA IR NO MERCADO OU NÃO??? Ah, espera. Eu trabalho no mercado.', 'surprised')],
    [keila('Quem reclamar de etiqueta torta nunca mais vai junto na praia. Regra nova.')],
    [keila('Algm tem biquíni pra me emprestar? Pfv. Pergunta séria.', 'happy')],
    [keila('Para de querer manchar minha imagem. Minha imagem é alinhada, igual minhas etiquetas.')],
    [keila('Eu tenho shampoo de cachorro. É pro Calebe. Ele ainda não sabe.', 'happy')],
    // mais falas do grupo "Qual próxima resenha"
    [keila('Querem que a gente passe no mercado ou não? Ah. A gente tá no mercado.', 'surprised')],
    [keila('Pra cada processo meu eu crio uma planilha. Inclusive pra etiqueta.', 'happy')],
    [keila('Por que a gente não organiza o que cada um vai levar? Eu faço a planilha.')],
    [keila('Faz uma estimativa e todo mundo manda o pix antes. Assim ninguém foge.')],
    [keila('Ele disse que não aceita "oi" como pagamento. Affff.', 'surprised')],
    [keila('Ver corrida das blogueiras no Javas deve ser uma experiência.', 'happy')],
  ] as DialogueLine[][],

  gioIntro: [
    gio('ATENÇÃO, SENHORES CLIENTES: uma nova funcionária acaba de chegar no Atacadão!', 'surprised'),
    gio('...Ah, desliguei o microfone. Oi! Eu sou o Gio, a voz oficial do alto-falante.', 'happy'),
    vivi('Vivi! Então é você que chama a Ana pelo alto-falante?', 'happy'),
    gio('Eu chamo "Ana" e olham a Ana, a Anna e a Keila. A Keila olha porque é namorada da Ana e acha que é emergência.'),
    gio('Agora com você aqui, vou ter que inventar um jingle novo. "Vivi, Vivi, abastece pra mim..." Tá, ainda tô trabalhando nisso.', 'love'),
  ],

  gioHint: [
    gio('Se precisar, eu anuncio: "Atenção, prateleiras vazias, a Vivi está a caminho!". Dá um clima de filme de ação.', 'happy'),
  ],

  gioCongrats: [
    gio('Vou anunciar: "ATENÇÃO: corredores abastecidos com sucesso pela novata Vivi!". Brincadeira. Já anunciei. Duas vezes.', 'love'),
  ],

  gioIdle: [
    [gio('Hoje eu anunciei "promoção relâmpago no corredor 2". Não tinha promoção. Mas teve relâmpago? Também não. Fui advertido.')],
    [gio('Meu sonho é narrar a pirâmide de milho caindo. Ao vivo. Com efeito sonoro.', 'surprised')],
    [gio('A Ana e a Keila brigaram hoje: uma queria a etiqueta reta, a outra queria fila andando. No fim, as duas venceram. Casal eficiente.', 'happy')],
    [gio('Quando o seu Arlindo pede pra eu chamar ele, eu falo "gerente, comparecer à gerência". Ele vai. Funciona sempre.')],
  ] as DialogueLine[][],

  micFlavor: [vivi('O microfone do Gio. Tem um adesivo escrito "NÃO TOCAR. NEM VOCÊ, KEILA."', 'surprised')],

  matheusIntro: [
    matheus('...'),
    matheus('Relaxa, não vou te revistar. Matheus, prevenção de perdas. Eu cuido da porta e das câmeras.'),
    vivi('Vivi! Novata. Você parece meio sério.', 'surprised'),
    matheus('É a cara. Por dentro eu tô ouvindo música alta o tempo todo.', 'happy'),
    matheus('Dica: se o alarme da porta apitar, não corre. Noventa por cento das vezes é a Keila com a etiquetadora no bolso.'),
  ],

  matheusHint: [
    matheus('Pelas câmeras eu vi três prateleiras vazias. Corredor 1, 2 e 3. Eu ia avisar, mas tô de olho na pirâmide de milho.'),
  ],

  matheusCongrats: [
    matheus('Vi tudo pelas câmeras. Abasteceu rápido e não derrubou nada. Respeito.', 'happy'),
  ],

  matheusIdle: [
    [matheus('Hoje o alarme apitou 4 vezes. 3 foram a Keila. 1 foi o seu Arlindo com um pacote de bolacha que ele "ia pagar depois".')],
    [matheus('Pedi pro Gio tocar rock no alto-falante. Ele tocou uma versão em flauta doce. Estamos em guerra fria.', 'surprised')],
    [matheus('Câmera 3 é a minha preferida. Pega a porta automática abrindo pro nada. A Anna fica olhando junto, de lá. É quase poético.')],
    [matheus('Tenho uma playlist pra cada situação. Fila no caixa: metal. Pirâmide balançando: suspense. Café da Bruna: acústico.', 'happy')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [matheus('Quando vai ser a próxima resneja? É resneja mesmo, não corrige.', 'happy')],
    [matheus('Eu sou o mais fácil de agradar aqui. Tenho muitos hiperfocos. O de hoje é câmera de segurança.')],
    [matheus('Em 2027 eu não quero ninguém se atrasando, hein. Nem pro turno, nem pra praia.', 'surprised')],
    [matheus('JAVDKAHDKADH eu amo esse bgl. Desculpa. É o alarme novo da porta.', 'happy')],
    [matheus('Eu sou da galera da possível praia. Possível. Depende da escala.')],
    // mais falas do grupo "Qual próxima resenha"
    [matheus('Se depender da organização, a gente vai morrer de fome na resenha.', 'surprised')],
    [matheus('Crie um grupo. Não cometa erros.')],
    [matheus('"Daqui a pouco", ele disse. Faltam quatro meses e dez dias.', 'surprised')],
    [matheus('Meu segredo é igual o do Hulk: eu tô sempre pensando em resenha.', 'happy')],
    [matheus('Não. Advérbio de negação. Sei. Verbo saber, primeira pessoa do presente. Não sei.')],
    [matheus('Achei uma caixinha de fósforo no estoque. Tô guardando pros fumantes não gastarem com isqueiro.', 'happy')],
  ] as DialogueLine[][],

  titoIntro: [
    tito('...'),
    vivi('Oi! Sou a Vivi, novata. Você trabalha no estoque também?', 'happy'),
    tito('Tito. Conferente. Eu confiro o que chega.'),
    tito('...'),
    tito('Bem-vinda.', 'happy'),
    vivi('Você fala pouco, né?', 'surprised'),
    tito('O Dorval fala por nós dois.', 'happy'),
  ],

  titoHint: [
    tito('Caixa de arroz. Caixa de feijão. Caixa de óleo. Conferi as três hoje cedo.'),
    tito('Etiqueta colorida. Não tem erro.', 'happy'),
  ],

  titoCarrying: [tito('Levanta com as pernas.'), tito('...O Dorval já falou isso, né. Mas é verdade.', 'happy')],

  titoCongrats: [tito('Prateleiras cheias.'), tito('Bom trabalho, Vivi.', 'love')],

  titoIdle: [
    [tito('Chegou caminhão às seis. Cento e doze caixas. Conferi todas.'), tito('A Cláudia não estava na nota. Nunca está.', 'surprised')],
    [tito('O Gio anunciou meu aniversário ano passado. Em março. Meu aniversário é em agosto.'), tito('Agradeci mesmo assim.', 'happy')],
    [tito('Palete bem montado é tipo quebra-cabeça. Cada caixa tem seu lugar.')],
    [tito('A Bruna me dá café todo dia às dez. A gente não conversa. É bom assim.', 'love')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [tito('Vamos fazer um grupo pra averiguar a criação de um novo grupo.')],
    [tito('Nada supera o balde de pipoca da manopla do infinito. Nem o pão de queijo do Thiago.', 'happy')],
    [tito('Tô levando lenços indecifráveis pra próxima resenha. Não pergunta.')],
    [tito('Pôquer na copa depois do expediente? Sim.', 'happy')],
    [tito('Vocês trocam as informações de cinco em cinco minutos. Eu só confiro as caixas.')],
    // mais falas do grupo "Qual próxima resenha"
    [tito('Rolê em casa de praia é o mais normal.')],
    [tito('Muda o nome do grupo pra "praia concluída".')],
    [tito('Vou levar minha comida e comer na tua frente enquanto você trabalha.', 'happy')],
    [tito('Faz a votação pra melhor playlist dirigindo. Aí a gente vê.')],
    [tito('Acendeu tanto erro no painel do carro que pareceu uma árvore de Natal.', 'surprised')],
    [tito('Vou restaurar meu clã. E conferir as caixas.')],
  ] as DialogueLine[][],

  calebeIntro: [
    narr('Um cachorro vem trotando pelo corredor, senta na frente da Vivi e abana o rabo com o corpo inteiro.'),
    calebe('Au!', 'happy'),
    vivi('Oi, amigão! Quem é você? ...A plaquinha da coleira diz "Calebe".', 'surprised'),
    calebe('Au! Au!', 'happy'),
    narr('Calebe deita de barriga para cima. É claramente um pedido oficial de carinho.'),
    vivi('Primeiro dia e já fiz um amigo. Esse mercado tem futuro.', 'love'),
  ],

  calebeHint: [
    narr('Calebe fareja o ar e olha para a porta do estoque, como quem diz: "as caixas estão lá".'),
    calebe('Au!'),
  ],

  calebeIdle: [
    [narr('Vivi faz carinho atrás da orelha do Calebe. A perna de trás dele começa a bater sozinha.'), calebe('...', 'love')],
    [calebe('Au!', 'happy'), narr('Calebe dá uma volta completa em torno da Vivi e senta, orgulhoso de si mesmo.')],
    [narr('Calebe encosta a cabeça na perna da Vivi e fecha os olhos.'), calebe('...', 'love')],
    [narr('Calebe late para a pirâmide de milho. Uma vez. Por precaução.'), calebe('Au!', 'surprised')],
    [narr('Calebe traz uma etiqueta de preço na boca e entrega para a Vivi. R$ 4,99. De quê? Ninguém sabe.'), calebe('Au.', 'happy')],
  ] as DialogueLine[][],

  alanaIntro: [
    alana('ATENÇÃO, SENHORES CLIENTES! Já conhecem o cartão da loja? Sem anuidade, com desconto na quinta e...', 'happy'),
    alana('...Ah, você é funcionária. Crachá novo. Oi!', 'surprised'),
    vivi('Oi! Vivi. Primeiro dia.', 'happy'),
    alana('Alana, promotora do cartão. Eu fico aqui oferecendo cartão no microfone o dia inteiro.'),
    alana('Funcionário não pode pedir cartão. Mas eu vou te oferecer mesmo assim, todo dia. É mais forte que eu.', 'love'),
    alana('Então: já pensou em ter o cartão da loja?', 'happy'),
    vivi('...Não posso, né?', 'surprised'),
    alana('Não. Mas o "não" conta pra minha meta de abordagens. Obrigada!', 'happy'),
  ],

  alanaHint: [
    alana('Novata! As prateleiras vazias são no corredor 1, 2 e 3. Eu vejo tudo daqui. E enquanto isso: já pensou no cartão?', 'happy'),
  ],

  alanaCongrats: [
    alana('Prateleiras cheias, cliente feliz, cliente feliz pede cartão. Você trabalhou pra mim hoje, Vivi. Obrigada!', 'love'),
  ],

  alanaIdle: [
    [alana('Já pensou em ter o cartão da loja?', 'happy'), vivi('Alana, eu trabalho aqui.'), alana('Isso é um talvez?', 'surprised')],
    [alana('Hoje já ouvi 112 "nãos" e 2 "vou pensar". O "vou pensar" é o "não" mais educado que existe.')],
    [alana('O Gio e eu temos um acordo: quando ele anuncia no alto-falante, eu pauso. Quando eu ofereço cartão, ele pausa.'), alana('Às vezes a loja fica três segundos em silêncio. É lindo.', 'love')],
    [alana('O Calebe passou aqui e eu ofereci cartão pra ele por reflexo. Ele latiu. Vou contar como "vou pensar".', 'happy')],
    [alana('Um senhor me perguntou se o cartão "dá desconto na vida". Eu disse que só na quinta.')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [alana('Obaaa! Alguém quer o cartão da loja? Simmm? Não? Tá bom.', 'happy')],
    [alana('Meu deus, hoje vai fazer 35 graus. A geladeira do açougue tá chamando meu nome.', 'surprised')],
    [alana('Mano, o Alano quer experimentar tudo que tem na degustação. Até o que não é pra comer.', 'surprised')],
    [alana('Infelizmente desse tópico eu não faço parte. Mas o cartão da loja faz.', 'happy')],
    [alana('Vamo no Joel depois do expediente? Lá é tudo barato. Igual aqui, mas sem o cartão.', 'happy')],
    // mais falas do grupo "Qual próxima resenha"
    [alana('Compra uma casa que caiba todo mundo, então. Aí resolve a resenha.', 'happy')],
    [alana('Enquete: onde? Praia, Ferrabraz ou Javas. Eu já sei qual vai ganhar.', 'happy')],
    [alana('Vai fazer sol, 30 graus, sábado e domingo. E eu aqui oferecendo cartão.', 'surprised')],
    [alana('Tem três carros, cada um volta quando quiser. Logística da Alana.')],
    [alana('Eu chamei o cara de "seu meca"... Ele tinha cara de mecânico, gente.', 'surprised')],
    [alana('Leva garrafa de cinco litros no carro. Confia.')],
    // Alano e Alana: casal
    [alana('O Alano passa com os carrinhos aqui na frente umas trinta vezes por dia. Vinte e nove são desculpa pra me ver.', 'love')],
    [alana('Se o Alano te oferecer carrinho, aceita. É o jeito dele de ser gentil.', 'happy')],
    [alana('A gente divide a marmita: eu levo a comida, ele leva a fome.', 'happy')],
  ] as DialogueLine[][],

  cardBoothFlavor: [
    narr('Banner do estande: "CARTÃO DA LOJA - SEM ANUIDADE*".'),
    vivi('O asterisco é do tamanho de um grão de arroz. Do arroz que eu abasteci, inclusive.', 'surprised'),
  ],

  giveCoffee: [narr('Vivi entregou o café para viagem.')],
  ruivaIntro: [
    ruiva('Peraí, não se mexe. ...Pronto. Desenhei você.', 'happy'),
    vivi('Oi?! Eu nem te conheço!', 'surprised'),
    ruiva('Agora conhece. Todo mundo me chama de Ruiva. Sou a cartazista gerente: os cartazes de oferta da loja passam todos por mim, e eu desenho à mão.'),
    ruiva('Você tem um traço bom. Ombro de quem carrega caixa. Rende um ótimo esboço.', 'love'),
    vivi('Vou entender isso como elogio.', 'happy'),
  ],

  ruivaHint: [
    ruiva('As três prateleiras vazias tão com etiqueta vermelha da Keila. Eu teria desenhado um cartaz dramático, mas ela foi mais rápida.'),
  ],

  ruivaCongrats: [
    ruiva('Vou fazer um cartaz: "PRATELEIRAS CHEIAS - CORTESIA DA NOVATA". Com moldura e tudo.', 'love'),
  ],

  ruivaIdle: [
    [ruiva('Hoje desenhei o cartaz do óleo. Mudaram o preço três vezes. O cartaz agora tem mais corretivo que papel.')],
    [ruiva('O Calebe posou pra mim por dez minutos. Depois comeu a borracha.', 'surprised')],
    [ruiva('A Bruna me pediu um cartaz que só diz "OFERTA". Sem produto. Foi o cartaz mais difícil da minha vida.')],
    [ruiva('Tô fazendo um retrato de cada um da loja. Falta você posar direito. Para de piscar.', 'happy')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [ruiva('Bem que podia ter uma mesa de sinuca na copa. Do lado do pôquer. Tô só falando.')],
    [ruiva('Meu deus, irmão. Escreveram OFERTA com dois F. JDKDJDKS eu vou refazer.', 'surprised')],
    [ruiva('Tô fazendo cartaz de pastel pra feira de sábado. Aonde eu boto o preço sem estragar o desenho?', 'happy')],
    [ruiva('Era a quantidade de espeto que tava errada no cartaz do açougue. Não o preço. Corrigi.')],
    // mais falas do grupo "Qual próxima resenha"
    [ruiva('Mil mensagens no grupo. Isso não é de Deus.', 'surprised')],
    [ruiva('Miojo eu tenho três pacotes. Se a resenha der errado, tá garantido.', 'happy')],
    [ruiva('Fiquei com as coisas de todo mundo que esqueceu. Só não esqueceram a cabeça porque tá colada.', 'surprised')],
    [ruiva('O de strogonoff com quatro queijos é o meu favorito. Vou fazer cartaz pra ele.', 'love')],
    [ruiva('Nossa senhora, aquela praça é tenebrosa. Nem cartaz salva.', 'surprised')],
    [ruiva('Se querem gastar pra ir pra praia, beleza. Eu faço o cartaz da vaquinha.')],
  ] as DialogueLine[][],

  sketchBuy: [narr('Vivi pegou um sketchbook de capa preta na papelaria.'), vivi('Folha grossa, boa pra lápis. A Ruiva vai gostar.', 'happy')],
  sketchHas: [vivi('Já tô com um sketchbook. Um por vez.')],
  sketchNoMoney: [vivi('Sem dinheiro pro sketchbook. Vou desenhar um no ar.', 'surprised')],
  guitarBuy: [narr('Vivi comprou a guitarra preta do expositor. Pesa mais do que parece.'), vivi('A Ana vai surtar.', 'love')],
  guitarHas: [vivi('Já tô com uma guitarra nas costas. Duas e eu viro banda.')],
  guitarNoMoney: [vivi('R$ 40,00... Vou ter que trabalhar mais uns dias pra essa.', 'surprised')],

  guitarSoldOut: (days: number): DialogueLine[] => [
    narr('O expositor está vazio. Tem um papelzinho colado: "VENDIDA. A Ana já tá ensaiando no intervalo."'),
    vivi(days === 1 ? 'Chega guitarra nova amanhã.' : `Chega guitarra nova em ${days} dias.`),
  ],
  frogOferta: (days: number): DialogueLine[] => [
    narr('O sapinho Oferta está sentado ao lado da placa, vigiando a promoção que ninguém sabe qual é.'),
    vivi(
      days <= 1 ? 'Hoje é o último dia dele aqui. Amanhã a Bruna leva ele pra casa.' : 'A Bruna disse que ele fica aqui mais uns dias. Ele leva o cargo a sério.',
      'love',
    ),
  ],
  alanoIntro: [
    alano('E aí. Pode passar, esse carrinho aqui tá comigo.'),
    alano('Sou o Alano. Cuido dos carrinhos. Junto, alinho, destravo roda emperrada.', 'happy'),
    vivi('Tem tanto carrinho assim pra cuidar?', 'surprised'),
    alano('Você não faz ideia. Já achei carrinho no estacionamento, no estoque do Tito e uma vez dentro da padaria.', 'surprised'),
    alano('Ninguém nunca explicou o da padaria.'),
  ],
  alanoHint: [
    alano('A lista da Anna? Fala das prateleiras vazias nos corredores. Se precisar de carrinho pra levar as caixas, é só pedir.'),
  ],
  alanoCongrats: [
    alano('Corredor cheio no primeiro dia. Respeito. Vou alinhar um carrinho em sua homenagem.', 'happy'),
  ],
  alanoIdle: [
    [alano('O carrinho 7 puxa pra esquerda. Não adianta brigar com ele. Tem que aceitar.')],
    [alano('Fila de carrinho alinhada é a coisa mais bonita dessa loja. Depois do pão de queijo do Thiago.', 'happy')],
    [alano('O Calebe dorme dentro do carrinho às vezes. Esse eu deixo separado.', 'happy')],
    [alano('Alguém deixou um carrinho no meio do corredor 2 com um único pacote de miojo dentro. Ainda tô processando.', 'surprised')],
    [alano('Preto não mostra mancha de graxa de roda. Pensa nisso.')],
    [alano('Se o Gio anunciar "carrinho abandonado" no alto-falante, sou eu que vou buscar. Sempre sou eu.')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [alano('Cara. Eu vou dar uma informação da qual eu vou me arrepender: o carrinho 7 era meu.', 'surprised')],
    [alano('O Calebe está na minha lista negra. Ele fez xixi na roda do carrinho 3.')],
    [alano('Tô sem um puto, mano véio. Só segunda pra cair o décimo.')],
    [alano('Bacupari no fim de semana, então? Entre amigos. Entre irmãos.', 'happy')],
    [alano('O Joel é tudo muito barato. Isso que é loucura. Não conta pra Alana.', 'surprised')],
    // mais falas do grupo "Qual próxima resenha"
    [alano('Cara, eu olhei AGORA a minha fatura. Volto pros carrinhos.', 'surprised')],
    [alano('Mandei uma mensagem só de sacanagem e criei uma guerra sem querer.', 'surprised')],
    [alano('Parem de falar no grupo por duas semanas, por favor.')],
    [alano('Meu nome é Alano. Não estou entendendo.')],
    [alano('Todos de acordo que a melhor parte do rolê foi a lagoa? Que foi só entre amigos.', 'happy')],
    // Alano e Alana: casal
    [alano('Toda volta com os carrinhos eu passo pela Alana. Caminho mais longo? Talvez.', 'love')],
    [alano('A Alana me vendeu o cartão da loja. Eu já tenho três. Não consigo dizer não.', 'surprised')],
    [alano('Não conta pra Alana, mas o carrinho 7 é o meu favorito. Depois dela, claro.', 'happy')],
  ],
  evelynIntro: [
    evelyn('Oi! Você é a nova? Prazer, Evelyn. Fiscal de caixa.', 'happy'),
    evelyn('Se ouvir alguém gritar "chama a fiscal!", sou eu. Troco, cancelamento, cupom travado, tudo cai aqui.'),
    vivi('Gritam muito?', 'surprised'),
    evelyn('Umas quarenta vezes por dia. Já reconheço a voz da Ana e da Babi de olho fechado.', 'happy'),
  ],
  evelynHint: [
    evelyn('A lista da Anna é das prateleiras vazias nos corredores. Corre que ela confere tudo no fim, igual eu confiro o caixa.'),
  ],
  evelynCongrats: [
    evelyn('Corredores cheios! Se fosse caixa, fechava sem diferença nenhuma. Parabéns.', 'love'),
  ],
  evelynIdle: [
    [evelyn('Alguém pagou um chiclete com nota de cem. Às oito da manhã. Eu respeito a coragem.', 'surprised')],
    [evelyn('A Babi cancela item e fala "desculpa" pro leitor de código de barras. Toda vez.', 'happy')],
    [evelyn('O segredo de fiscal é andar rápido sem parecer que tá correndo.')],
    [evelyn('Tenho uma moedinha de um centavo da sorte na gaveta do caixa 1. Ninguém pode usar de troco.', 'happy')],
    [evelyn('Quando o sistema trava, eu respiro, conto até três e desligo da tomada. Funciona mais que qualquer manual.')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [evelyn('Tô apavorada. O sistema do caixa 2 fez um barulho que eu nunca ouvi. Bizarro.', 'surprised')],
    [evelyn('Vocês sabiam que existe figurinha com som? Eu juro. Mandei uma no grupo da loja e a Anna surtou.', 'happy')],
    [evelyn('Dei shazam na música do alto-falante. Era o Gio cantando. Top, vei.', 'happy')],
    [evelyn('Não volto mais naquele mercado da esquina. Aqui pelo menos o troco bate.')],
    // mais falas do grupo "Qual próxima resenha"
    [evelyn('Gravataí é a capital dos malucos. Aliás, todas as cidades são capitais de alguma coisa.', 'happy')],
    [evelyn('Meu herói favorito é o Flash Reverso. Ele fecha caixa mais rápido que eu.', 'happy')],
    [evelyn('A gente não tem nada de interessante na cidade. Vamos INVENTAR algo levemente turístico.', 'surprised')],
    [evelyn('Às vezes é só uma borrachinha que tá solta. No caixa e na vida.')],
    [evelyn('Queria muito poder gastar dinheiro na Black. Mas eu sou a fiscal. Eu vejo os preços.', 'surprised')],
  ],
  brayanIntro: [
    brayan('E aí! Você é nova aqui? Brayan, promotor da Nestlé.', 'happy'),
    vivi('Promotor? Então você não trabalha no Atacadão?', 'surprised'),
    brayan('Trabalho pra Nestlé, mas passo mais tempo aqui do que em casa. Cuido da gôndola da marca e faço degustação.'),
    brayan('Se alguém bagunçar a fileira de chocolate, pode me chamar. É pessoal.', 'happy'),
  ],
  brayanHint: [
    brayan('A lista da Anna é das prateleiras vazias. Repõe tudo certinho, com a frente do produto virada pro cliente. Dica de promotor.'),
  ],
  brayanCongrats: [
    brayan('Prateleira cheia e bem alinhada no primeiro dia? Se quiser, te indico pra Nestlé.', 'love'),
  ],
  brayanIdle: [
    [brayan('Alinhei a gôndola inteira de achocolatado. Aí veio um cliente e puxou a lata do fundo. Por quê?', 'surprised')],
    [brayan('Degustação de chocolate às três da tarde. Não conta pra ninguém que eu te avisei antes.', 'happy')],
    [brayan('Promotor tem dois chefes: a Nestlé e a Anna. Adivinha qual dá mais medo.', 'surprised')],
    [brayan('Produto da concorrência na altura dos olhos? Não no meu corredor.')],
    [brayan('Hoje eu montei uma pilha de leite condensado que tá mais firme que a minha vida.', 'happy')],
    [brayan('Quando sobra amostra de degustação, a copa vira festa. O Thiago já sabe o horário.', 'happy')],
    // falas inspiradas no grupo "Qual próxima resenha"
    [brayan('Javas hoje? Mandei com @all no grupo e ninguém respondeu. Vocês são péssimos.', 'surprised')],
    [brayan('Saio daqui e vou direto pra academia. Pra mim é hobby mesmo, gosto de passar tempo lá.', 'happy')],
    [brayan('Até hoje não sei se no app de treino eu coloco o peso que aparece na polia ou o peso que eu tô puxando de verdade.', 'surprised')],
    [brayan('Seria tri aparecer uma resenha numa casa. Do nada assim. Sem ninguém combinar.', 'happy')],
    [brayan('No aniversário da Emi roubaram o salchipão do meu prato enquanto eu conversava com o Tito. Eu ainda penso nisso.', 'surprised')],
    [brayan('O Fulber falou que vai me cadastrar no boxe. Mn, eu só quero fazer meu treino em paz.')],
    [brayan('Vocês realmente usam aquele app que conta o volume do treino? Pensei que era só pra passar o tempo.', 'surprised')],
    [brayan('Damn...', 'surprised')],
  ],
  luizIntro: [
    luiz('Opa. Cuidado, a paleteira não tem freio de mão. Quer dizer, tem. Mas não confio.', 'surprised'),
    luiz('Luiz. Eu levo os paletes do estoque pra loja.'),
    vivi('Você tava com uma cara tão séria, achei que tava bravo.', 'surprised'),
    luiz('Essa é a minha cara normal. Eu tô ótimo. Pode perguntar pro Tito.', 'happy'),
  ],
  luizHint: [
    luiz('As caixas da lista da Anna tão aqui no estoque. Pega e leva pros corredores. Se quiser, eu levo na paleteira. Brincadeira, é sua tarefa.'),
  ],
  luizCongrats: [
    luiz('Três prateleiras no primeiro dia, sem paleteira. Tô impressionado. Essa é minha cara de impressionado.', 'happy'),
  ],
  luizIdle: [
    [luiz('O palete do óleo é o mais pesado. Eu deixo ele por último pra criar suspense.')],
    [luiz('Uma vez a paleteira ficou sem bateria no meio do corredor 2. Fiquei lá parado, fingindo que era de propósito.', 'surprised')],
    [luiz('O Tito confere, eu carrego. Somos tipo uma dupla de filme. Só que mais devagar.', 'happy')],
    [luiz('Não é que eu sou sério. É que eu tô concentrado. O tempo todo.')],
    [luiz('Se você ouvir um "bip bip bip" de ré, sai da frente. Sou eu. Pode ser eu imitando, mas sai mesmo assim.', 'happy')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [luiz('Eu queria ser o cachorro Calebe. Ninguém cobra palete dele.', 'love')],
    [luiz('O Grêmio tem todos os gatinhos. Pode escrever isso no mural.', 'happy')],
    [luiz('Fulber, o açougueiro de Gravataí Harbor. Ele odeia quando eu falo isso. Por isso eu falo.', 'happy')],
    [luiz('Amigo secreto às três da tarde? No meio do pico? Precisamos conversar como sociedade.', 'surprised')],
    [luiz('Se a paleteira falhar hoje, nunca vamos perdoar ela.')],
    // mais falas do grupo "Qual próxima resenha"
    [luiz('Até o cachorro tem buzina e o meu carro não.', 'surprised')],
    [luiz('Vamos fazer também um TikTok pra rua do Javas.', 'happy')],
    [luiz('Briga de quem fica mais tempo no mecânico. Eu tô ganhando.')],
    [luiz('Açougueiro não sabe ler porque tá sempre ocupado pegando caixa. Fulber, não fica bravo.', 'happy')],
    [luiz('Vocês perdendo todos os passeios nos museus. Eu fui. Sozinho. De paleteira, não.')],
  ],
  fantasiasIntro: [
    narr('Às cinco da tarde a porta da frente abre sozinha. Tem alguém parado no meio da loja, sorrindo demais.'),
    fant('Oiiii. Você é a novata. Eu sei. Eu sei de tudo.', 'happy'),
    vivi('Quem é você?! O expediente já acabou!', 'surprised'),
    fant('Matheus. Matheus Fantasias. Eu não trabalho aqui. Eu só... apareço.', 'happy'),
    fant('Todo dia às cinco. Cada dia com uma roupa. Ninguém sabe de onde eu venho. Nem eu. Hehehe.', 'love'),
    vivi('...Vou fingir que isso é normal.'),
  ],
  fantasiasIdle: [
    [fant('Se ouvir uma risada no estoque depois que fechar, sou eu. Se não for eu... corre.')],
    [fant('Amanhã eu venho de outra coisa. Você não vai adivinhar. Ninguém nunca adivinha.', 'happy')],
    [fant('Você andou, eu andei. Você parou, eu parei. A gente combina muito.', 'love')],
    [fant('Não olha pra trás. Brincadeira, pode olhar. Eu tô na frente.', 'happy')],
  ],
  fantasias_palhaco_first: [
    fant('Gostou do balão? É vermelho. Combina com... tudo. Hehehe.', 'happy'),
    fant('Quer um? Eu tenho um pra cada funcionário. Já escrevi o nome de todo mundo neles.'),
    vivi('O meu também?', 'surprised'),
    fant('O seu eu escrevi duas vezes.', 'love'),
  ],
  fantasias_palhaco_idle: [
    [fant('Depois que a loja fecha eu fico no cesto de brinquedos. As pelúcias me contam coisas.')],
    [fant('Hehehe. Hehe. He. Desculpa, lembrei de uma coisa.', 'happy')],
    [fant('A bolsinha? Tem confete. E outras coisas. Não abre.', 'surprised')],
    [fant('Você olhou pra trás agora há pouco? Eu tava lá. Agora eu tô aqui.', 'happy')],
    [fant('Tô sempre segurando o balão. Se eu soltar, ele vai embora. Igual todo mundo quando me vê.')],
  ],
  fantasias_listrado_first: [
    fant('Boa noite, boa noite! Chapéu de palha, bengala listrada e nenhum motivo.', 'happy'),
    vivi('Isso é uma bengala de doce?', 'surprised'),
    fant('É. Eu lambi ela inteira no caminho. Quer experimentar? Hehehe.', 'happy'),
    vivi('Não, obrigada.'),
    fant('Mais pra mim. E pro Calebe.', 'love'),
  ],
  fantasias_listrado_idle: [
    [fant('Eu sapateio no corredor 3 depois que todo mundo vai embora. O eco é perfeito. Ninguém aplaude.')],
    [fant('A bengala não é pra andar. É pra bater no chão três vezes quando eu quero que as luzes pisquem. Às vezes funciona.', 'happy')],
    [fant('Listra vermelha, listra branca, listra vermelha. Eu contei as do seu uniforme também. Fica entre nós.', 'love')],
    [fant('Tira o chapéu pra você. Pronto. Agora coloca de volta. Pronto. Agora tira de novo. Hehehe.', 'happy')],
    [fant('Por que eu me vesto assim? Porque alguém tem que manter o Atacadão elegante depois das cinco.')],
  ],
  fantasias_aranha_first: [
    fant('...', 'neutral'),
    vivi('Matheus? É você aí dentro?', 'surprised'),
    fant('Talvez. Talvez não. Com a máscara ninguém sabe. Esse é o ponto.', 'happy'),
    fant('Eu desci do teto do estoque agora há pouco. O Tito nem piscou.', 'surprised'),
    vivi('Ele tava dormindo.', 'happy'),
    fant('Mesmo assim. Respeito o profissionalismo dele.', 'love'),
  ],
  fantasias_aranha_idle: [
    [fant('O correntão pesa uns três quilos. Faz parte do personagem. Que personagem? Não sei ainda.', 'happy')],
    [fant('Passei a tarde no forro do teto. Dá pra ver a loja inteira lá de cima. Você coça a orelha quando tá pensando.', 'love')],
    [fant('Não consigo comer com a máscara. Nem tirar. Tô assim desde terça. Hehehe.', 'surprised')],
    [fant('Tem teia nos cantos da prateleira do macarrão. Não fui eu. Mas podia ter sido.')],
    [fant('Debaixo dessa máscara tem um sorriso. Você não vê, mas tá aqui. O tempo todo. Olhando.', 'happy')],
  ],
  fantasias_terno_first: [
    fant('Roupa nova. Roxo é a cor de quem pensa demais depois das cinco.', 'happy'),
    fant('Passei a tarde ensaiando esse sorriso no espelho do banheiro do estoque.'),
    vivi('E o Tito?', 'surprised'),
    fant('O Tito saiu correndo. Achei uma ótima avaliação.', 'happy'),
  ],
  fantasias_terno_idle: [
    [fant('Sabe o que é engraçado? O preço do feijão. Hahaha. Não, sério, você viu o preço do feijão?', 'happy')],
    [fant('Eu vi você repondo prateleira hoje. Da porta. A tarde toda.')],
    [fant('Tenho um plano. Envolve o alto-falante do Gio, um carrinho do Alano e trezentos sacos de pipoca.', 'happy')],
    [fant('Não precisa ter medo. Precisa? Hehe. Não precisa.', 'love')],
    [fant('Um dia eu vou te contar por que eu sorrio tanto. Hoje não. Hoje eu só sorrio.', 'happy')],
  ],
  thiagoIntro: [
    thiago('Opa! Cuidado que a bandeja tá quente.', 'surprised'),
    thiago('Thiago, da padaria. Cheguei às cinco, o pão francês já tá na segunda fornada.', 'happy'),
    vivi('Cinco da manhã?! Você dorme quando?', 'surprised'),
    thiago('No intervalo. Em pé. Encostado no forno. É quentinho.', 'happy'),
  ],
  thiagoHint: [
    thiago('Prateleira vazia nos corredores? A lista da Anna diz quais. Eu só entendo de pão, mas sei que ela não gosta de esperar.'),
  ],
  thiagoCongrats: [
    thiago('Corredor cheio, padaria cheia. Hoje o Atacadão tá cheiroso e organizado. Valeu, Vivi!', 'love'),
  ],
  thiagoIdle: [
    [thiago('Pão de queijo sai às dez. Se quiser, passa aqui às 9:58. Fica entre nós.', 'happy')],
    [thiago('O segredo do pão francês é paciência. E não abrir o forno pra ver. Nunca abra o forno pra ver.')],
    [thiago('A Babi pede sonho todo dia e jura que é pra outra pessoa.', 'happy')],
    [thiago('O Fulber do açougue me pediu pão de alho pro churrasco de sábado. Já separei.')],
    [thiago('Tem dia que eu acho que o forno tem personalidade. Hoje ele acordou de mau humor.', 'surprised')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [thiago('Alguém tá levando papel higiênico pra resenha??? Pergunta séria, o do estoque não conta.', 'surprised')],
    [thiago('Slk, o forno chegou a 300 graus hoje. Mas o que importa é a adrenalina.', 'happy')],
    [thiago('Só queria mostrar que eu ainda tô aqui, tlg. Atrás do pão de queijo.')],
    [thiago('Kombi é quatro marcha, se não me engano. Sonhei que entregava pão de kombi.')],
    [thiago('Almoço e janta hoje vão ser salchipão. Da padaria. Feito por mim. Com amor.', 'love')],
    // mais falas do grupo "Qual próxima resenha"
    [thiago('Na próxima, cada um leva a comida de casa pronta. Já tô cansado de assar sozinho.')],
    [thiago('Mandem a localização de vocês. Eu levo o pão.')],
    [thiago('Enquete: casa de praia do Thiago em Pinhal. Pilho ou não pilho?', 'happy')],
    [thiago('Vocês vão demorar no mínimo uma hora e meia ainda. Eu conheço vocês.', 'surprised')],
    [thiago('Tô esperando o cara da oficina liberar o carro. Enquanto isso, pão de queijo.')],
    [thiago('Hoje em dia eu não tenho mais carro. Quero ir de Virtus.', 'love')],
  ],
  luiIntro: [
    lui('Oi! Você é a nova? Vivi, né? A Anna falou de você.', 'happy'),
    lui('Eu sou a Lui, cuido do hortifrúti. Banana, maçã, kiwi, tudo passa por mim.'),
    vivi('Então foi você que arrumou aquela pirâmide de laranjas perfeita?', 'surprised'),
    lui('Fui eu. Se alguém tirar a de baixo, eu sinto daqui.', 'happy'),
  ],
  luiHint: [
    lui('Os corredores 1, 2 e 3 tão com buraco na prateleira. Dá pra ver daqui. Me dá agonia.'),
  ],
  luiCongrats: [
    lui('Prateleira completa! Agora a loja tá tão bonita quanto a minha banca. Quase.', 'love'),
  ],
  luiIdle: [
    [lui('Dica de quem entende: kiwi bom é o que cede um pouquinho quando aperta. Pode contar pra Keila.', 'happy')],
    [lui('Abacate nunca tá no ponto hoje. Ou tá ontem, ou tá amanhã.')],
    [lui('Fiz uma playlist pra repor fruta. Ninguém ouve, mas as bananas ficam mais retinhas.', 'happy')],
    [lui('O Calebe passa aqui toda hora. Acho que ele tá de olho na cenoura.', 'surprised')],
    [lui('A Alana me ofereceu o cartão três vezes hoje. Eu trabalho aqui, Alana.')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [lui('Literalmente. Literalmente. Esse kiwi tá perfeito.', 'love')],
    [lui('Ué. Quem mexeu na pirâmide de laranja? Poise, ninguém. Ela se mexeu sozinha.', 'surprised')],
    [lui('Deixei minha dignidade em Pinhal. Mas abacate maduro eu sei escolher.', 'happy')],
    [lui('Se eu tenho quatro amigos nessa loja, é muito. Você conta como meio.', 'happy')],
    [lui('Comi uma manga madura agora. Eu podia ter morrido ali que ia feliz.', 'love')],
    // mais falas do grupo "Qual próxima resenha"
    [lui('Abençoado seja o protetor solar 50. Hortifrúti perto da janela queima.', 'love')],
    [lui('Isso é literalmente melhor que Méqui. Tô falando da banana.', 'happy')],
    [lui('Quem me tirou no amigo secreto: eu gosto de chaveiro, caneca e qualquer cacareco.', 'happy')],
    [lui('Cama de solteiro com dois colchões tava bem ok. Resenha boa é assim.', 'happy')],
    [lui('Todos desse grupo são homens de mentira. Menos o Calebe.', 'surprised')],
    [lui('Eu caminho rapidão por meia hora todo dia. É o corredor do hortifrúti, ida e volta.')],
  ],
  fulberIntro: [
    fulber('E aí. Senha?'),
    vivi('Ah, não, eu trabalho aqui! Sou a Vivi, primeiro dia.', 'surprised'),
    fulber('Ah. Foi mal. Fulber, do açougue.', 'happy'),
    fulber('Se precisar de alguma coisa, chama. Só não chama enquanto eu tô na serra, que eu não escuto.'),
  ],
  fulberHint: [
    fulber('Lista da Anna, caixas no estoque, prateleira vazia. É isso. Sem mistério.'),
  ],
  fulberCongrats: [
    fulber('Terminou tudo no primeiro dia? Respeito.', 'happy'),
  ],
  fulberIdle: [
    [fulber('Picanha boa tem a capa de gordura grossa. Anota aí.')],
    [fulber('O Calebe senta aqui na frente e fica me olhando. Eu finjo que não vejo. Ele finge que acredita.', 'happy')],
    [fulber('Senha 47. ...Senha 47? Ninguém. Toda vez é assim.')],
    [fulber('O Thiago me deve um pão de alho. Ele diz que já separou. Eu nunca vi esse pão.', 'surprised')],
    [fulber('Sábado tem churrasco. Se a Vivi aparecer, eu faço a fraldinha.', 'happy')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [fulber('Que tri, gnt. Chegou picanha. Coisa boa.', 'happy')],
    [fulber('Vinte pila de cada já dá resenha. Eu entro com a carne.', 'happy')],
    [fulber('Acha que eu não vejo teus treinos no app? Carregar caixa de óleo também conta, viu.')],
    [fulber('Vamo subir um morro de madrugada depois do expediente? Sla, ideia minha.', 'surprised')],
    [fulber('Eu não tô com idade pra isso mais. Diz o cara que carrega meio boi por dia.')],
    // mais falas do grupo "Qual próxima resenha"
    [fulber('Tamo indo no Camisa 13 ver o jogo depois do expediente. Grêmio, claro.', 'happy')],
    [fulber('Hoje vim de Gol pro trabalho. Se eu sumir, o carro me deixou na mão.')],
    [fulber('Resenha no Fulber sábado. Tá bom, tá decidido. Ninguém me perguntou, mas tá decidido.', 'happy')],
    [fulber('Ah, meu, eu queria uma árvore de Natal aqui no açougue. De espeto.', 'love')],
    [fulber('Ficou parecendo um monte de besouro no espeto. Mas o gosto tá bom, juro.', 'surprised')],
    [fulber('Por todos os anos vão lembrar do Gre-Nal que pediram arrego.', 'happy')],
  ],
  emiIntro: [
    emi('Oi! Cuidado, não encosta no balcão, acabei de limpar.', 'surprised'),
    emi('Sou a Emi, do açougue. O Fulber corta, eu organizo, embalo e anoto tudo.', 'happy'),
    vivi('Anota tudo?', 'surprised'),
    emi('Tenho um caderninho pra tudo. Senhas chamadas, cortes do dia, clientes que agradeceram.', 'happy'),
    vivi('Vivi, primeiro dia. Prometo agradecer sempre.', 'happy'),
    emi('Promessa anotada. Página nova só pra você.', 'love'),
  ],
  emiHint: [
    emi('A lista da Anna fala de três prateleiras vazias nos corredores. Vazio me dá aflição. Vai lá, por favor.'),
  ],
  emiCongrats: [
    emi('Corredores cheios no primeiro dia? Isso vai pro caderninho das coisas boas.', 'love'),
  ],
  emiIdle: [
    [emi('As bandejas ficam do clarinho pro escurinho: frango, porco, boi. Alguém misturou ontem. Eu senti.', 'surprised')],
    [emi('O Fulber fala pouco, mas cada "uhum" dele tem um significado. Eu anoto todos.', 'happy')],
    [emi('Hoje um cliente pediu "aquele corte que o pai dele comprava". O Fulber sabia qual era. Eu anotei pra próxima.')],
    [emi('O Calebe fica sentadinho na frente do balcão com a cara mais educada do mundo. É estratégia. Funciona.', 'happy')],
    [emi('No intervalo eu fico no sofá da copa lendo. O Gio sempre senta do lado e narra o que eu tô lendo. Em voz alta.', 'surprised')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [emi('Bah, lembro até hoje do rato que correu no meu pé no estoque. Quase desmaiei.', 'surprised')],
    [emi('Que lindo! O Fulber cortou a carne em formato de coração. Sem querer, mas conta.', 'love')],
    [emi('Ss. Nn. Ss. Desculpa, tô respondendo o grupo e você ao mesmo tempo.', 'happy')],
    [emi('A geladeira do açougue segue a lei de Arrhenius: mais quente, tudo estraga mais rápido. Fecha a porta, gnt.')],
    [emi('Eu não sei quanto eu vou ganhar de décimo. Mas já gastei.', 'surprised')],
    // mais falas do grupo "Qual próxima resenha"
    [emi('Amigos, um lugar legal pra confraternização da empresa? Tipo um barzinho... Javas?', 'happy')],
    [emi('Eu me acho bem reguladinha. Meu problema é quando fazem as coisas errado. Aí eu surto.', 'surprised')],
    [emi('Eu gosto muito de drinks diferentes. Mas no açougue é só água mesmo.', 'happy')],
    [emi('Guardei as conchas que a Lui me deu. Tão na minha gaveta.', 'love')],
    [emi('Era pra chegar a tempo, mas três entregas atrasaram. Culpa do fornecedor.', 'surprised')],
    [emi('O chefão final desse mercado pode ser os ratos do depósito.', 'surprised')],
  ],
  babiIntro: [
    babi('Oi, oi! Caixa 2 tá fechado, mas eu já tô aqui aquecendo os dedos.', 'happy'),
    vivi('Oi! Sou a Vivi, novata.', 'happy'),
    babi('Babi, do caixa 2. A Ana é do caixa 1. A gente tem uma rivalidade saudável. Eu ganho.', 'happy'),
    babi('Ah, e se você vir um adesivo do Snoopy no meu caixa: fui eu. Se vir dois: também fui eu.', 'love'),
    vivi('Você gosta do Snoopy, né?', 'surprised'),
    babi('"Gostar" é pouco. É um estilo de vida.', 'love'),
  ],
  babiHint: [
    babi('As prateleiras vazias tão nos corredores 1, 2 e 3. Corre lá que o caixa abre às nove e aí a loja vira uma maratona.'),
  ],
  babiCongrats: [
    babi('Prateleira cheia, cliente feliz, fila andando. Hoje meu caixa vai voar. Valeu, Vivi!', 'love'),
  ],
  babiIdle: [
    [babi('Hoje passei 51 itens num minuto. Não conta pra Ana. Ela vai querer revanche.', 'happy')],
    [babi('Um cliente me perguntou se o adesivo do Snoopy dava desconto. Eu disse que dá felicidade, que é melhor.', 'love')],
    [babi('Uso o óculos na cabeça pra parecer que eu tô sempre de saída. Ajuda a fila andar.', 'happy')],
    [babi('O seu Arlindo me pediu pra tirar os adesivos do caixa. Tirei um. Coloquei três.', 'surprised')],
    [babi('Se a Alana oferecer cartão pra minha fila mais uma vez, eu vou oferecer adesivo pra fila dela.')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [babi('Pqp, a sensação de passar 47 itens seguidos. É de morrer.', 'surprised')],
    [babi('Para de fazer isso com os coitados dos estagiários. Eles nem sabem onde fica o leite.')],
    [babi('Com esse barulho todo, acho que vai chover agora. Queria tomar banho de chuva.', 'love')],
    [babi('Ai, que delícia o ventilador do caixa 2. Capaz de eu nem ir pro almoço.', 'happy')],
    // mais falas do grupo "Qual próxima resenha"
    [babi('Não fala assim, eles têm pizza e sinuca. Tô falando do Javas.', 'happy')],
    [babi('Capaz de ficar mais calor ainda depois do almoço.', 'surprised')],
    [babi('Eu tava assim até ficar de cara no ventilador do caixa.', 'love')],
  ] as DialogueLine[][],
  mugBuy: [narr('Vivi pegou a caneca do Snoopy da prateleira.'), vivi('A Babi vai gritar. No bom sentido.', 'happy')],
  mugHas: [vivi('Já tô com uma caneca. Uma por vez, senão a Babi monta uma coleção nova.')],
  mugNoMoney: [vivi('Sem dinheiro pra caneca. O Snoopy vai entender.', 'surprised')],
  kiwiBuy: [narr('Vivi pegou um kiwi bem bonito na banca de frutas. Com adesivinho e tudo.'), vivi('O adesivo tá reto. A Keila vai aprovar.', 'happy')],
  kiwiHas: [vivi('Já tô com um kiwi. Um por dia, Keila.')],
  kiwiNoMoney: [vivi('Sem dinheiro nem pro kiwi. A fase tá difícil.', 'surprised')],

  giveItem: (name: string): DialogueLine[] => [narr(`Vivi entregou: ${name}.`)],
  favoriteRepeat: (who: string, item: string): DialogueLine[] => [
    narr(`${who} já ganhou o presente favorito hoje. Guarde ${item.toLowerCase()} para amanhã.`),
  ],
  drinkCoffee: [narr('Vivi tomou o café para viagem. Quentinho.')],

  cigarBuy: [narr('Vivi comprou um maço de cigarro no caixa 1.'), vivi('Não é pra mim. É estratégia de amizade.', 'happy')],
  cigarHas: [vivi('Já tô com um maço. Um presente por vez.')],
  cigarNoMoney: [vivi('Sem dinheiro pro maço. A Anna vai ter que esperar o salário.', 'surprised')],
  toyFlavorBuy: [narr('Vivi pegou um sapinho de pelúcia do cesto. Ele tem olhos enormes e um sorriso torto.'), vivi('Esse sapo tem cara de Bruna.', 'love')],
  toyHas: [vivi('Já tô com um sapinho. A Bruna não precisa de um exército. Ainda.')],
  toyNoMoney: [vivi('Sem dinheiro nem pro sapinho. Que fase.', 'surprised')],
  lostFoundFind: [
    narr('Vivi abre a caixa de achados e perdidos. Entre um guarda-chuva quebrado e um pé de meia, tem um saquinho suspeito.'),
    vivi('Isso aqui definitivamente não é do Atacadão... Já sei quem vai gostar.', 'surprised'),
  ],
  lostFoundEmpty: [narr('Achados e perdidos: um guarda-chuva quebrado, um pé de meia e uma figurinha da Copa de 2014.'), vivi('Nada de novo hoje.')],
  lostFoundHas: [vivi('Já tô com o saquinho. Melhor entregar logo pro Dorval antes que o Matheus veja nas câmeras.', 'surprised')],

  breadFlavor: [vivi('Pão francês saindo do forno. Esse cheiro devia ser proibido durante o expediente.', 'love')],
  breadNoMoney: [vivi('Sem dinheiro nem pro pão de queijo. Vou só sentir o cheiro. De graça.', 'surprised')],
  breadFull: [vivi('Tô cheia de energia. Se eu comer mais um pão de queijo, eu viro um.', 'happy')],
  breadEat: [narr('Vivi comprou um pão de queijo quentinho.'), vivi('Crocante por fora, macio por dentro. Isso é felicidade em formato redondo.', 'love')],
  cakeFlavor: [vivi('Bolo de cenoura com cobertura, bolo de coco e bolo de chocolate. Eu escolheria os três. Em fatias honestas.', 'love')],
  fridgeFlavor: [vivi('Geladeira do açougue. Lá dentro faz dois graus. A Keila jura que guarda as etiquetas aqui no verão.', 'surprised')],
  meatFlavor: [vivi('Picanha, alcatra e linguiça toscana. A linguiça me olha com uma confiança que eu não tenho.')],
  boneHasOne: [vivi('Já tô com um ossinho. O Calebe merece, mas um por vez.')],
  boneNoMoney: [vivi('Sem dinheiro pro ossinho. Desculpa, Calebe.', 'surprised')],
  boneTake: [narr('Vivi pediu um ossinho no açougue. Agora é só achar o Calebe.')],
  ticket: (n: number, current: number): DialogueLine[] => [
    narr(`Vivi tirou a senha ${n}. Painel: "Atendendo senha ${current}".`),
    vivi(n - current > 20 ? 'Volto no próximo expediente.' : 'Tá perto! ...Eu nem ia comprar nada.', 'surprised'),
  ],
  thermosHasCup: [vivi('Já tô com um café na mão. Primeiro entrego esse, depois pego outro.')],
  thermosNoMoney: [vivi('Sem dinheiro nem pro café dos outros. A amizade vai ter que esperar o pagamento.', 'surprised')],
  thermosTake: [narr('Vivi encheu um copo de café para viagem. Dá pra entregar pra um colega.')],

  boxBeforeList: [vivi('Muitas caixas. Melhor falar com a Anna antes de sair carregando coisa aleatória.')],
  boxHandsFull: [vivi('Já tô com as mãos cheias. Só tenho dois braços... e uma coluna.', 'surprised')],
  shelfBeforeList: [vivi('Uma prateleira vazia. Alguém deveria abastecer isso... ah. Provavelmente eu.')],
  shelfDone: [vivi('Abastecida e alinhada. Rótulo pra frente, como manda o figurino.', 'happy')],
  rackFlavor: [vivi('Prateleira do estoque. Caixas até o teto. Algumas aqui têm idade pra votar.')],
  palletFlavor: [vivi('Um palete embalado em filme plástico. Desembalar isso é uma arte marcial.')],
  cartFlavor: [
    [vivi('Um carrinho com uma roda torta. Clássico.')],
    [vivi('Esse carrinho tem um chiclete grudado na alça. Não vou investigar.')],
    [vivi('Carrinho número 7. A Anna falou dele. Ele treme de leve, como se tivesse medo.')],
  ] as DialogueLine[][],
  checkoutFlavor: [vivi('O caixa ainda tá fechado. A fila imaginária já tá enorme.')],
  wetSignFlavor: [vivi('"Cuidado: piso molhado". O piso está seco. A placa mora aqui há meses.')],
  pyramidFlavor: [vivi('Pirâmide de milho em lata. Não encosta, não respira perto, não olha diretamente.', 'surprised')],
  promoFlavor: [vivi('"OFERTA!" Oferta de quê? A placa não diz. A placa nunca diz.')],
  managerDoor: [
    vivi('Porta da gerência. Tem um bilhete: "Volto em 5 minutos".'),
    vivi('O bilhete está amarelado.', 'surprised'),
  ],
  noticeBoard: [
    narr('Mural de avisos:'),
    narr('"Proibido esconder o último pacote de café no estoque." - Gerência'),
    narr('"Quem pegou meu iogurte da geladeira: eu sei quem você é." - Anônimo'),
    vivi('Esse ambiente de trabalho é... intenso.', 'surprised'),
  ],
  timeClock: [vivi('Relógio de ponto. Já bati o meu. Ele fez um bip que parecia julgamento.')],
  wallClock: [vivi('O relógio da parede está 10 minutos adiantado. Ou o dia está 10 minutos atrasado.')],
  entranceEarly: [vivi('Ir embora agora? O expediente mal começou. Respira, Vivi.')],
  entranceDone: [vivi('Expediente cumprido. Hora de ir pra casa e tirar esse tênis.', 'happy')],
  coffeeNoMoney: [vivi('Sem dinheiro nem pro café. Isso sim é um pesadelo.', 'surprised')],
  coffeeFull: [vivi('Já tô ligada no 220. Mais um café e eu começo a ouvir cores.', 'surprised')],
  coffeeDrink: [vivi('Café da copa. Amargo, quente e exatamente o que eu precisava.', 'love')],
  wrongProduct: (have: string, need: string): DialogueLine[] => [
    vivi(`Isso aqui é ${have}. A prateleira é de ${need}. Os clientes iam fazer um escândalo.`, 'surprised'),
  ],
  needProduct: (need: string): DialogueLine[] => [
    vivi(`Prateleira de ${need} vazia. As caixas de ${need} ficam no estoque.`),
  ],
  pickBox: (name: string): DialogueLine[] => [narr(`Vivi pegou: ${name}.`)],
  stocked: (name: string): DialogueLine[] => [vivi(`Prateleira de ${name} abastecida! Ficou bonita até.`, 'happy')],
  tired: [vivi('Minhas pernas estão pedindo demissão... Preciso de um café.', 'surprised')],
};
