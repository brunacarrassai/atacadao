# Atacadão: Sobrevivendo ao Expediente

Simulador de trabalho em supermercado atacadista, com humor, visão top-down e pixel art.
Protótipo jogável feito em **TypeScript + Phaser 3 + Vite**.

## Como executar

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal (normalmente http://localhost:5173).

Outros comandos:

| Comando | O que faz |
| --- | --- |
| `npm run build` | Verifica os tipos e gera a versão final em `dist/` |
| `npm run preview` | Serve a versão de `dist/` localmente |
| `npm run typecheck` | Só a checagem de tipos |
| `npm run sprites` | Regera os sprites a partir das imagens em `reference/` (precisa de Python 3, Pillow e numpy) |

## Link jogável (GitHub Pages)

O projeto já vem com `.github/workflows/deploy.yml`. Depois de subir para o GitHub:

1. No repositório, vá em **Settings > Pages**.
2. Em **Build and deployment > Source**, escolha **GitHub Actions**.
3. Faça um push (ou rode o workflow em **Actions > Publicar jogo no GitHub Pages > Run workflow**).

O link fica em `https://SEU-USUARIO.github.io/NOME-DO-REPO/` e é atualizado sozinho a cada push na `main` (leva 1 a 2 minutos).

## Controles

| Tecla | Ação |
| --- | --- |
| WASD / setas | Andar |
| E | Interagir / avançar diálogo |
| 1–6 / rodinha do mouse | Selecionar item da barra |
| N | Liga/desliga o som (música e efeitos) |
| F | Usar o item selecionado (tomar café para viagem: +10 de energia) |
| Espaço / Enter / clique | Avançar diálogo |
| Tab | Abrir/fechar lista de tarefas |
| C | Painel de colegas (amizade) |
| Esc | Menu: retomar, configurações (volume da música e dos efeitos, som liga/desliga), comandos e voltar ao menu |

## O que já funciona

- Menu com **Novo jogo** e **Continuar** (salvamento automático no LocalStorage).
- Vivi com caminhada nas 4 direções, câmera seguindo e colisão com paredes, gôndolas, caixas, carrinhos e caixas registradoras.
- Supermercado com entrada, 3 corredores, 2 caixas registradoras, carrinhos, pirâmide de latas, estoque com estantes, paletes e copa (máquina de café).
- Sistema de interação: o objeto à frente da Vivi ganha um "E" flutuante e um aviso na tela.
- **Amizade com os colegas** (Anna, Dorval, Ana, Bruna, Keila, Gio, Matheus, Tito, Calebe e Alana): até 5 corações cada.
  - Conversar rende pontos uma vez por dia; entregar um café para viagem (garrafa térmica na copa do estoque, R$ 1,50) rende mais, uma vez por dia por colega; concluir a missão aproxima a Vivi da Anna e do Dorval.
  - Com 2 e 4 corações cada colega libera uma história própria (incluindo o que tem dentro da caixa Cláudia).
  - Painel **C** mostra corações, progresso e a próxima história; corações flutuam sobre o colega quando a amizade sobe.
  - Depois do primeiro dia, a porta da frente encerra o expediente e o jogo segue para o dia seguinte (08:00, energia cheia).
- **Presentes que mudam o mercado**: quando a Ana recebe a guitarra, o expositor fica vazio e só repõe 4 dias depois (enquanto a Vivi carrega a guitarra ele também fica vazio). Quando a Bruna recebe o sapinho, o "Oferta" fica sentado ao lado da placa de oferta por 3 dias.
- O Dorval tem uma queda pela Bruna: ele cita ela nas falas soltas, no presente de café e nas histórias de coração (ela não percebe nada).
- **Bordões**: personagens soltam o bordão num balão sobre a cabeça quando a Vivi passa perto, e às vezes no fim da conversa. O Dorval: "Que aura da porra". Para adicionar bordões, edite `src/game/data/catchphrases.ts`.
- **Presentes favoritos**: Anna ama cigarro (caixa 1, R$ 5,00), Calebe ama ossinho (açougue, R$ 1,00), Bruna ama sapo (sapinho de pelúcia no cesto da entrada, R$ 3,00) Dorval ama maconha (aparece uma vez por dia no achados e perdidos do estoque), Ana ama a guitarra preta (expositor na entrada, R$ 40,00) Ruiva ama sketchbook (papelaria na entrada, R$ 4,00) Keila ama kiwi (banca de frutas perto do açougue, R$ 2,00) e Babi ama Snoopy (caneca do Snoopy na prateleira de canecas perto dos carrinhos, R$ 6,00; o ícone é só uma caneca, sem o personagem desenhado). O favorito vale 30 pontos (café vale 15). Para dar um presente, selecione o item na barra (1–6 ou rodinha) e fale com a pessoa; o aviso muda para "Dar ... para ...". Cada colega aceita um favorito e um café por dia (limites separados).
- O painel de colegas (C) mostra o perfil da Vivi no topo (corações totais, histórias vistas, colega mais próximo) e o favorito de cada um ao lado do nome.
- **Padaria e açougue** numa área nova de perecíveis à direita da loja: estantes de pão, vitrines de pão e bolo (pão de queijo por R$ 2,00 = +15 de energia), geladeiras e balcão do açougue, máquina de senha e placa pendurada. O açougue vende ossinho (R$ 1,00), o presente que o Calebe aceita.
- **Cenas entre colegas: "Oferta do dia"** (a partir do dia 2): a história do Dorval e da Bruna, que gostam um do outro e não têm coragem de falar. São 5 cenas, uma por dia: o terceiro copinho, a caixa mais bonita do estoque, uma hipótese, café fraco com açúcar e "OFERTA: EU, sem limite por CPF". Quando tem cena esperando, aparece um balão com coração em cima do Dorval ou da Bruna; chegue perto e os dois andam até se encontrar. Cada cena dá pontos de amizade com os dois, e no fim eles começam a namorar (o cargo muda no painel de Colegas e as falas do dia a dia mudam). A última cena só acontece no fim da tarde, a partir das 15:30. Roteiro em `src/game/data/romance.ts`.
- Emi (açougueira, atrás do balcão do açougue com o Fulber) como NPC, com falas próprias, duas histórias de amizade e lugar na mesa de pôquer.
- Alano (carrinheiro da entrada, ao lado dos carrinhos) como NPC, com falas próprias, duas histórias de amizade ("O carrinho 7" e "Fim de tarde no estacionamento") e lugar na mesa de pôquer.
- Evelyn (fiscal de caixa, entre os caixas 1 e 2) e Luiz (operador de paleteira, no estoque) como NPCs, cada um com falas próprias, duas histórias de amizade e lugar na mesa de pôquer.
- **Usar a maconha**: a maconha do achados e perdidos agora pode ser usada (selecione na barra e aperte F, ou o botão F no celular; enquanto ela estiver selecionada, aparece "aperte F para usar" ao lado da barra), além de ser o presente favorito do Dorval. A tela fica esquisita por uns 14 segundos: cores girando, imagem ondulando, câmera balançando, pensamentos soltos sobre a cabeça e a Vivi anda um pouco mais devagar. A interface não muda. Código em `src/game/world/HighEffect.ts`.
- **Matheus Fantasias**: aparece todo dia às 17:00 pela porta da frente, com uma fantasia diferente a cada dia (em ciclo de 4 dias: palhaço do balão vermelho, palhaço de terno roxo, listrado de chapéu de palha e bengala, máscara de aranha com correntão). Ele segue a Vivi pela loja, mas só anda quando ela está de costas: se ela virar pra ele, ele congela e fica encarando, soltando risadinhas. Tem falas próprias para cada fantasia, duas histórias de amizade ("O armário 13" e "Depois das cinco") e aparece no painel de Colegas com o retrato da fantasia do dia. Para adicionar fantasias, gere os sprites com `scripts/extract_sprites.py` e inclua em `src/game/data/costumes.ts`. Código em `src/game/world/MatheusFantasias.ts`.
- **Clientes** (desligados por enquanto: para ligar, troque `CUSTOMERS_ENABLED` para `true` em `src/game/world/Customers.ts`): gente genérica desenhada por código (10 variações de pele, cabelo, boné e roupa) entra pela porta, passeia pelos corredores, padaria, açougue e banca de frutas enchendo o carrinho, faz fila no caixa 1 (Ana) ou 2 (Babi), paga e vai embora. Das 12:00 às 14:00 é hora do pico e a loja enche. Dá pra conversar com qualquer cliente (E). Na tarefa do caixa no pico, cada atendimento da Vivi libera o primeiro da fila do caixa 2. Código em `src/game/world/Customers.ts` e `src/game/art/CustomerArt.ts`.
- **Luz do dia**: a loja muda de cor com o relógio. Manhã levemente quente, meio do dia neutro e, a partir das 15:30, um tom alaranjado cada vez mais forte com o sol entrando pela porta da frente até as 17:00. A interface não muda de cor. Código em `src/game/world/DayLight.ts`.
- **Seleção de personagem** ("Novo jogo"): jogue com a **Vivi** ou com o **Dorval** (o Dorval jogador tem uma folha de caminhada própria, `dorval_player_walk.png`; como NPC ele usa a de sempre). Quem não for escolhido continua na loja como colega: o Dorval no estoque, ou a Vivi repondo os corredores (com falas, amizade e duas histórias próprias). Jogando de Dorval, as falas se adaptam (nome e masculino), as falas que falavam dele em terceira pessoa mudam e ele solta o bordão "Que aura da porra!" em momentos bons. A escolha fica no save. Código em `src/game/protagonist.ts` e `src/game/ui/CharacterSelect.ts`.
- **Namoro com a Bruna** (para Vivi ou Dorval): compre um buquê (R$ 8,00) no balde de flores ao lado da banca da Lui e, com 5 corações, entregue pra Bruna (selecione o buquê e converse). Antes disso ela pede pra esperar. Namorando, o cargo dela muda, as falas mudam e no dia seguinte tem o primeiro encontro na copa. Jogando de Vivi: se a história "Oferta do dia" já terminou com Bruna e Dorval juntos, ela recusa com carinho; se a Vivi começar a namorar antes, a história para e o Dorval reage. Jogando de Dorval, a Bruna tem histórias próprias de 2 e 4 corações. Conteúdo em `src/game/data/dating.ts` e `src/game/world/Dating.ts`.
- **Soneca do Tito**: no estoque, perto do Tito, tem uma geladeira (dá pra abrir) com um papelão escondido atrás. Das 12:00 às 13:00 o Tito vai até lá, deita no papelão e dorme ("Zzz"); dá pra tentar acordar ele. Às 13:00 ele volta pro posto. Código em `src/game/world/TitoNap.ts`.
- **Sala de descanso** (canto direito do estoque, porta na parede): piso de madeira, máquina de café e garrafa térmica, bebedouro, armários dos funcionários, plantas, sofá e uma **mesa de pôquer**. O sofá recupera 25 de energia (gasta 30 minutos, uma vez por dia).
- **Pôquer na copa** (Texas Hold'em, limite fixo, blinds 2/4): a entrada custa R$ 5,00 = 100 fichas (cada ficha vale R$ 0,05) e, ao sair, as fichas viram dinheiro de novo. Três colegas sorteados sentam na mesa, cada um com seu jeito de jogar (o Tito é cauteloso, o Dorval e o Gio blefam mais) e frases próprias em balões. Quem fica sem fichas dá lugar a outro colega. Cada mão gasta 6 minutos do relógio, e jogar com um colega dá pontos de amizade (uma vez por dia por colega). Controles: setas/A-D para escolher o botão e E para confirmar, ou tocar/clicar nos botões; Esc sai entre as mãos. Código em `src/game/poker/`.
- **Resumo do fim do dia**: ao sair pela porta aparece o resumo do expediente: tarefas feitas, dinheiro ganho e gasto, quantos colegas a Vivi conversou, quem ganhou pontos de amizade (com "NOVO!" para quem subiu um coração) e a **nota da Anna de 1 a 5 estrelas** com um comentário. A nota soma: tarefas do dia (até 2 estrelas), horário de saída (1 estrela se sair a partir das 16:30; meia a partir das 15:00) e conversas com a equipe (1 estrela com 5 colegas ou mais). Sair sem energia tira meia estrela. No primeiro dia o horário não conta. Código em `src/game/systems/DayReport.ts` e `src/game/ui/EndOfDayPanel.ts`.
- **Versão para celular**: em aparelhos de toque aparecem um direcional (esquerda) com o botão Tela cheia acima dele, os botões E e F (direita) e os botões Colegas e Menu logo abaixo do painel de tarefas; tocar no painel de tarefas abre e fecha a lista, e tocar em qualquer lugar fecha o painel de Colegas. O jogo ocupa a tela toda e pede para girar o celular quando ele está em pé. Tocar na tela também avança os diálogos, e a barra de itens funciona com toque. No Android dá pra usar "Tela cheia"; no iPhone, a melhor forma é "Adicionar à Tela de Início" no Safari. Os controles ficam em `src/touch/TouchControls.ts` e só aparecem em telas de toque.
- **Menu de configurações** (Esc no jogo ou "Configurações" na tela de título): retomar, volume da música e dos efeitos em 10 níveis, som liga/desliga, lista de comandos e salvar e voltar ao menu. Os volumes ficam salvos no navegador.
- **Som**: música de fundo em loop (chiptune em Dó maior) e efeitos sintetizados na hora com Web Audio, sem arquivos de áudio: bipe do caixa em toda compra, "dim-dom" ao chamar senha, impressora da máquina de senha, rodo no chão, prancheta na conferência de validade, moedinha ao concluir tarefa, fanfarra ao terminar tudo, corações, latido do Calebe, café, pão, passos, campainha da porta e um bipe suave a cada fala. O navegador só libera o som depois da primeira tecla ou clique. A tecla N liga e desliga (a escolha fica salva) e a música abaixa na pausa e no fim do dia. Tudo fica em `src/game/audio/AudioEngine.ts`.
- **Tarefas diárias** (a partir do dia 2): 6 tarefas por dia, divididas em três turnos. **Manhã** (08:00–12:00): 2 sorteadas entre secar poças, conferir validade (etiqueta vermelha), repor pão nas estantes da padaria e recolher carrinhos largados. **Almoço** (12:00–14:00): ajudar no caixa 2 e chamar senhas no açougue, todo dia. **Tarde** (14:00–17:00): 2 sorteadas entre trocar etiquetas das ofertas (etiqueta amarela), separar frutas machucadas na banca da Lui e desmontar caixas vazias no estoque. Os alvos de cada turno só aparecem no mapa quando o turno começa (com aviso na tela), e o que não for feito até o fim do turno vira "perdida". O painel (Tab) mostra o turno atual completo e os outros numa linha só. Cada ação gasta alguns minutos e um pouco de energia; cada tarefa paga R$ 5,00 (o caixa paga R$ 7,00) e fazer todas rende bônus de R$ 15,00. O sorteio é fixo por dia. Código em `src/game/data/dailyTasks.ts` e `src/game/quests/DailyTaskController.ts`.
- Fulber (açougueiro, no balcão do açougue), Lui (repositora do hortifrúti, na banca de frutas) e Thiago (padeiro, na padaria) como NPCs, cada um com falas próprias e duas histórias de amizade.
- Babi como NPC no caixa 2: rápida, tranquila e apaixonada pelo Snoopy; "rival" da Ana no caixa; duas histórias de amizade.
- Ruiva como NPC perto do banner de ofertas: cartazista gerente, que comanda e desenha os cartazes da loja; duas histórias de amizade.
- Alana como NPC no estande do cartão da loja, perto da entrada: oferece o cartão no microfone pra todo mundo (inclusive pra Vivi, todo dia); duas histórias de amizade.
- Calebe, o cachorro mascote, perambula sozinho pela loja (para, fareja, desvia das gôndolas e para quando recebe carinho). Café ele recusa; carinho diário conta para a amizade, e ele tem duas histórias.
- Tito como NPC no estoque: conferente de mercadoria, fala pouco e é mais sensível do que parece; duas histórias de amizade.
- Matheus como NPC na entrada: fiscal de prevenção de perdas, cara de sério e coração mole; duas histórias de amizade.
- Gio como NPC, locutor do alto-falante, ao lado do microfone perto do corredor 1: inventa promoções, comenta a vida da loja e tem duas histórias de amizade.
- Ana e Keila são namoradas: as duas falam uma da outra nas apresentações, nas falas soltas e nas histórias de 4 corações, e o painel de colegas mostra o relacionamento.
- Keila como NPC no corredor 3: etiquetadora oficial, obcecada por etiqueta reta; dicas na missão, parabéns no final e duas histórias de amizade.
- Bruna como NPC na degustação de café, ao lado da placa de OFERTA: na primeira conversa dá um copinho grátis (+10 de energia); depois dá dicas e solta falas.
- Ana como NPC no caixa 1: apresentação com piada sobre os nomes Ana/Vivi, dicas durante a missão, parabéns no final e falas soltas.
- Dorval como NPC no estoque: apresentação na primeira conversa, dicas sobre as caixas durante a missão e falas soltas depois.
- Anna como NPC: diálogos com retrato e expressões, olha em volta e vira para a Vivi ao conversar. Falas mudam conforme o progresso da missão.
- Missão **Primeiro dia de trabalho** completa: conversar com a Anna → receber a lista → pegar caixas no estoque (até 2 por vez) → levar aos corredores → abastecer 3 prateleiras → voltar à Anna → recompensa → sair pela porta e ver o resumo do dia.
- HUD: relógio do expediente (08:00–17:00), barra de energia, dinheiro, lista de tarefas com progresso, inventário de 6 espaços com descrição ao passar o mouse, avisos rápidos e caixa de diálogo.
- Energia cai com o tempo e com o esforço; abaixo de 20% a Vivi anda mais devagar. Café na copa custa R$ 2,50 e devolve energia.
- Vários comentários de humor ao examinar objetos (mural de avisos, porta da gerência, carrinho 7...).

## Estrutura

```
src/
  main.ts                    ponto de entrada (carrega a fonte e inicia o Phaser)
  styles/main.css            moldura da página
  game/
    config.ts                configuração do Phaser e lista de cenas
    constants.ts             resolução, tamanho do tile, zoom, velocidades
    events.ts                barramento de eventos entre mundo e interface
    GameContext.ts           estado da partida (compartilhado entre cenas)
    scenes/                  Boot, Menu, Game (mundo) e UI (interface)
    entities/                Character (base), Player (Vivi), NPC (Anna)
    systems/                 Interaction, Quest, Inventory, Time, Stats, Dialogue, Save
    quests/                  FirstDayController (lógica da primeira missão)
    world/                   WorldBuilder (tilemap + objetos), interações genéricas, efeitos
    data/                    personagens, itens/produtos, missões, diálogos, mapa
    ui/                      HUD, QuestPanel, InventoryBar, DialogBox, Toasts, Overlays
    art/                     TextureFactory (pixel art do cenário gerada por código), paleta
public/assets/sprites/       sprites e retratos da Vivi e da Anna
reference/                   imagens de referência oficiais das personagens
scripts/extract_sprites.py   gera os sprites a partir das referências
```

Diferenças em relação à estrutura sugerida, e por quê:

- `constants.ts` separado de `config.ts`: as cenas usam as constantes, e o `config.ts` importa as cenas; manter tudo junto criava importação circular.
- `quests/` e `world/`: a lógica da missão e a montagem do mapa ficam fora da `GameScene`, que só orquestra.
- `StatsSystem`, `DialogueSystem` e `SaveSystem` foram adicionados aos sistemas pedidos (energia/dinheiro, ponte com a caixa de diálogo e salvamento).
- A interface roda numa cena própria (`UIScene`) sem zoom, para os textos ficarem nítidos enquanto o mundo usa zoom 2x.

## Artes

**Vivi, Anna, Dorval, Ana, Bruna, Keila, Gio, Matheus e Tito** usam as imagens de referência oficiais (`reference/`). O script `scripts/extract_sprites.py` recorta da própria referência:

- a tira de caminhada (frente, dois passos de lado, costas) → `*_walk.png`, 4×4 quadros de 24×48 px (linhas: baixo, esquerda, direita, cima);
- os 4 retratos (neutro, feliz, surpresa, carinho) → `*_portraits.png`, usados na caixa de diálogo;
- a arte de corpo inteiro → `*_full.png`, usada no menu.

A Vivi tem caminhada completa (4 quadros por direção) a partir de `reference/vivi_walk_sheet_ref.png`, com cada quadro ancorado pela cabeça e pelos pés. Os demais personagens só têm uma pose de frente e uma de costas na referência, então a caminhada deles para cima/baixo usa um leve balanço; basta adicionar uma folha 4x4 igual (campo `walk_sheet` no script) para eles ganharem passos reais.

**Cenário e objetos** são gerados por código em `src/game/art/TextureFactory.ts` (pixel art provisória, sem emojis). Para trocar por arte desenhada, carregue um PNG com a mesma chave no `BootScene.preload`: o gerador pula chaves que já existem.

## Mapa e Tiled

O mapa está em `src/game/data/map.ts` como um grid de caracteres (camada de tiles) + lista de objetos com posição em tiles (camada de objetos). É o mesmo modelo do Tiled, então a migração futura é trocar `buildWorld` por `this.make.tilemap({ key })` com um JSON exportado do Tiled, mantendo os mesmos tipos de objeto.

## Próximos passos sugeridos

1. Spritesheets definitivos com mais quadros de caminhada para frente/costas.
2. Clientes NPC com pedidos ("tem aquele biscoito da propaganda?").
3. Segundo dia: caixa registradora como minijogo.
4. Sons (porta automática, bip do caixa, música ambiente).
