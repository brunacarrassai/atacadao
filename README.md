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

## Controles

| Tecla | Ação |
| --- | --- |
| WASD / setas | Andar |
| E | Interagir / avançar diálogo |
| Espaço / Enter / clique | Avançar diálogo |
| Tab | Abrir/fechar lista de tarefas |
| C | Painel de colegas (amizade) |
| Esc | Pausar (M no menu de pausa volta ao título) |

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
- **Presentes favoritos**: Anna ama cigarro (caixa 1, R$ 5,00), Calebe ama ossinho (açougue, R$ 1,00), Bruna ama sapo (sapinho de pelúcia no cesto da entrada, R$ 3,00) Dorval ama maconha (aparece uma vez por dia no achados e perdidos do estoque), Ana ama a guitarra preta (expositor na entrada, R$ 40,00) Ruiva ama sketchbook (papelaria na entrada, R$ 4,00) Keila ama kiwi (banca de frutas perto do açougue, R$ 2,00) e Babi ama Snoopy (caneca do Snoopy na prateleira de canecas perto dos carrinhos, R$ 6,00; o ícone é só uma caneca, sem o personagem desenhado). O favorito vale 30 pontos (café vale 15); um presente por colega por dia.
- O painel de colegas (C) mostra o perfil da Vivi no topo (corações totais, histórias vistas, colega mais próximo) e o favorito de cada um ao lado do nome.
- **Padaria e açougue** numa área nova de perecíveis à direita da loja: estantes de pão, vitrines de pão e bolo (pão de queijo por R$ 2,00 = +15 de energia), geladeiras e balcão do açougue, máquina de senha e placa pendurada. O açougue vende ossinho (R$ 1,00), o presente que o Calebe aceita.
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
