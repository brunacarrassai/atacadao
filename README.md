<div align="center">

# 🛒 ATACADÃO
### Sobrevivendo ao Expediente

*Um simulador de trabalho em supermercado atacadista, com humor, visão de cima e pixel art.*

![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)
![Phaser](https://img.shields.io/badge/Phaser-3.90-8a2a1e)
![Vite](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)
![Status](https://img.shields.io/badge/status-protótipo%20jogável-f0c43a)

<img src="docs/titulo.png" width="48%" alt="Tela de título" /> <img src="docs/jogo.png" width="48%" alt="Dentro da loja" />

</div>

---

## 📑 Sumário

- [Como jogar no computador](#-como-jogar-no-computador)
- [Controles](#-controles)
- [O dia de trabalho](#-o-dia-de-trabalho)
- [A equipe](#-a-equipe)
- [Sistemas do jogo](#-sistemas-do-jogo)
- [Publicar o link jogável](#-publicar-o-link-jogável)
- [Estrutura do código](#-estrutura-do-código)
- [Artes e sprites](#-artes-e-sprites)
- [Save](#-save)
- [Dicas de teste](#-dicas-de-teste)

---

## ▶️ Como jogar no computador

```bash
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente **http://localhost:5173**).

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Abre o jogo em modo de desenvolvimento |
| `npm run build` | Confere os tipos e gera a versão final em `dist/` |
| `npm run preview` | Abre a versão de `dist/` localmente |
| `npm run typecheck` | Só confere os tipos |
| `npm run sprites` | Gera de novo os sprites a partir das imagens em `reference/` (precisa de Python 3, Pillow, numpy e scipy) |

---

## 🎮 Controles

| Tecla | Ação |
| --- | --- |
| **WASD** / setas | Andar |
| **E** | Interagir / avançar diálogo |
| **F** | Usar o item selecionado (café para viagem, maconha) |
| **1–6** / rodinha do mouse | Escolher item da barra |
| **Tab** | Abrir/fechar a lista de tarefas |
| **C** | Painel de colegas (amizade) |
| **N** | Liga/desliga o som |
| **Esc** | Menu: retomar, volume, comandos, voltar ao menu |
| Espaço / Enter / clique | Avançar diálogo |

> 📱 **No celular:** o jogo se ajusta ao formato da tela deitada e ocupa a largura toda (no computador continua 16:9). Direcional na esquerda (encoste em qualquer lugar do canto de baixo à esquerda e ele aparece embaixo do dedo) e botões **E** e **F** na direita, todos quase transparentes e um pouco mais visíveis enquanto você toca; barra de energia embaixo do dinheiro e os botões Colegas, Menu e Tela cheia embaixo do painel de tarefas. Tocar na tela avança os diálogos, e a barra de itens funciona com toque. No iPhone o Safari não deixa usar tela cheia, então o jogo mostra a dica de "Compartilhar → Adicionar à Tela de Início", que abre o jogo sem as barras do navegador.

---

## 🕗 O dia de trabalho

O expediente vai das **08:00 às 17:00**. Cada minuto do jogo dura 0,75 segundo (um dia inteiro leva uns 7 minutos). O relógio continua andando enquanto você joga pôquer na copa.

**Dia 1: Primeiro dia de trabalho**
Fale com a Anna, receba a lista, pegue as caixas no estoque (até 2 por vez), abasteça 3 prateleiras nos corredores, volte pra Anna e saia pela porta da frente.

**A partir do dia 2: tarefas por turno**
São 6 tarefas por dia, divididas em três turnos. Os alvos de cada turno só aparecem no mapa quando o turno começa (com setinha amarela em cima), e o que sobrar no fim dele vira *perdida*. Quando o alvo mais perto está longe, uma **seta-guia** gira em volta da Vivi apontando pra ele.

| Turno | Horário | Tarefas |
| --- | --- | --- |
| 🌅 Manhã | 08:00–12:00 | 2 sorteadas: secar poças · conferir validade · repor pão na padaria · recolher carrinhos largados (vermelhos, nos corredores) |
| 🍽️ Almoço | 12:00–14:00 | Ajudar no caixa 2 (minijogo) · chamar senhas no açougue |
| 🌇 Tarde | 14:00–17:00 | 2 sorteadas: trocar etiquetas das ofertas · separar frutas machucadas · desmontar caixas vazias |

🧾 **Minijogo do caixa 2:** cada cliente passa pela esteira. Compare a etiqueta da prateleira com o preço que o sistema bipou e escolha **Passar** ou **Preço errado**; depois o cliente paga e você escolhe o **troco certo**. Todo pico tem um cliente difícil: a das **moedinhas de 10 centavos** (conte se deu o valor; ficam em fileiras de 10) ou o do **cupom vencido de 2018**. Cliente atendido sem erro deixa R$ 1,00 na caixinha. Setas/A-D e E, teclas 1-3 ou toque; Esc (ou "Sair" no celular) sai, e os clientes já atendidos contam. Código em `src/game/minigames/CheckoutScene.ts`.

💰 Cada tarefa paga **R$ 5,00** (o caixa paga R$ 7,00), e fazer todas rende um **bônus de R$ 15,00**.

☕ **Café dá embalo:** qualquer café (máquina da copa, café para viagem ou o copinho da Bruna) deixa a Vivi uns 30% mais rápida por **3 minutos** de jogo rodando (pausa e conversas não contam). Tomar outro renova o tempo. Dá pra tomar até com a energia cheia, só pelo embalo.

**No fim do dia**
Sair pela porta mostra o resumo do expediente: tarefas, dinheiro, conversas, quem subiu de coração e a **nota da Anna, de 1 a 5 estrelas**, com um comentário.

### ⚽ Dia de Gre-Nal

No **dia 3** (quarta da primeira semana) e depois **a cada 14 dias** tem Gre-Nal:

- a **Vivi e o Dorval vêm de camisa do Grêmio** (sprites próprios do dia, gerados por `scripts/import_grenal.py`), e os retratos dos dois nos diálogos também (`scripts/import_grenal_portraits.py`);
- todo mundo aparece com uma **bandeirinha do time** (azul, preto e branco ou vermelho e branco) e solta grito de torcida quando você passa perto;
- a primeira conversa do dia com cada um é sobre o jogo: quem é do mesmo time da Vivi anima, quem é do outro **provoca**;
- às **17:00** o placar sai no rádio, e a partir daí (e o dia seguinte inteiro) quem ganhou tira onda e quem perdeu não quer papo;
- o mural de fofocas anuncia o jogo e depois o resultado.

| Time | Quem |
| --- | --- |
| 🔵⚫⚪ Grêmio | Vivi, Dorval, Ana, Bruna, Gio, Alana, Ruiva, Babi, Fulber, Lui, Thiago, Alano, Evelyn, Luiz, Brayan |
| 🔴⚪ Inter | Anna, Tito, Matheus, Emi, Keila |

### 🍺 Sexta é dia de Javas

Toda **sexta-feira**, depois das **17:00**, a porta da frente vira **"Ir pro Javas"**: a galera atravessa a rua e a noite continua no barzinho (antes das 17:00 a porta avisa pra terminar o expediente primeiro).

<p align="center"><img src="docs/javas.png" alt="O Javas" width="720"></p>

| Onde | O que fazer |
| --- | --- |
| 🍺 Balcão (esquerda) | Pedir um **chope** (R$ 8,00, +12 energia). Do 4º em diante a Vivi fica alegrinha. |
| 🍟 Balcão (direita) | Pedir **porção de fritas** (R$ 15,00, +25 energia). |
| 🎱 Sinucas | **Minijogo de sinuca de verdade** contra a Keila ou o Luiz, valendo R$ 5,00 (sem grana, vale a honra). Mira com o mouse/dedo ou ← →, segura pra carregar a força e solta pra tacar. 7 bolas: encaçapou, ganha ponto e joga de novo; quem fizer mais ganha. |
| 🎤 Karaokê | Cantinho do karaokê do lado da Evelyn. **Minijogo de ritmo** com 3 músicas originais (*Sexta no Javas*, *Balada do Caixa 2*, *Rock da Paleteira*): as notas descem e você aperta ← ↓ ↑ → (ou A S W D, ou toca nos botões) na hora certa. A Evelyn canta as partes dela, o refrão é junto. Cantar bem rende amizade com ela. |
| 🏖️ Cadeiras de praia | Sentar um pouco (+8 energia). |
| 💬 A galera | Fulber, Lui, Tito, Thiago, Evelyn, Alano, Dorval, Bruna, Keila, Ana, Luiz, Brayan e o Matheus Fantasias (claro). A primeira conversa da noite com cada um rende **amizade extra**. |
| 🚶 Calçada | **Ir pra casa** encerra a noite e mostra o resumo. Às **23:00** o Javas fecha sozinho. |

A arte é gerada por `scripts/javas_art.py` (fundo, luz quente e varal de lâmpadas em `public/assets/tilesets/javas_*.png`; o logo vem de `reference/javas_logo_ref.png`). O código fica em `src/game/world/Javas.ts` e `src/game/data/javas.ts`.

---

## 👥 A equipe

Escolha jogar com a **Vivi** ou com o **Dorval**. Quem não for escolhido continua na loja como colega. Jogando de Dorval, as falas se adaptam (nome e masculino) e ele solta o bordão *"Que aura da porra!"*.

| Colega | Função | Onde fica | Ama ❤️ |
| --- | --- | --- | --- |
| **Anna** | Veterana da entrada | Entrada | Cigarro |
| **Vivi** / **Dorval** | Repositora · Responsável pelo estoque | Corredores · Estoque | — · Maconha |
| **Ana** | Operadora do caixa 1, namorada da Keila | Caixa 1 | Guitarra preta |
| **Bruna** | Promotora da degustação | Ao lado da placa de OFERTA | Sapinho de pelúcia |
| **Keila** | Etiquetadora oficial, namorada da Ana | Corredor 3 | Kiwi |
| **Gio** | Locutor do alto-falante | Microfone, perto do corredor 1 | — |
| **Matheus** | Fiscal de prevenção de perdas | Perto da pirâmide de milho | — |
| **Tito** | Conferente de mercadoria | Estoque | — |
| **Calebe** 🐶 | Mascote do Atacadão | Anda pela loja | Ossinho |
| **Alana** | Promotora do cartão da loja | Estande do cartão | — |
| **Ruiva** | Cartazista gerente | Banner de ofertas | Sketchbook |
| **Babi** | Operadora do caixa 2 | Caixa 2 | Caneca do Snoopy |
| **Fulber** | Açougueiro | Açougue | — |
| **Emi** | Açougueira | Atrás do balcão do açougue | — |
| **Lui** | Repositora do hortifrúti | Banca de frutas | — |
| **Thiago** | Padeiro | Padaria | — |
| **Alano** | Carrinheiro da entrada | Fila de carrinhos | — |
| **Evelyn** | Fiscal de caixa | Entre os caixas 1 e 2 | — |
| **Luiz** | Operador de paleteira | Estoque | — |
| **Brayan** | Promotor da Nestlé | Corredor do meio (gôndola da marca) | — |
| **Matheus Fantasias** 🎭 | Ninguém sabe | Aparece às 17:00 | — |

---

## ⚙️ Sistemas do jogo

<details>
<summary><b>❤️ Amizade e presentes</b></summary>

- Cada colega vai até **5 corações**. Conversar rende pontos uma vez por dia.
- **Café para viagem** (garrafa térmica na sala de descanso, R$ 1,50) vale 15 pontos; o **presente favorito** vale 30. Cada colega aceita um café e um favorito por dia.
- Para dar um presente, selecione o item na barra e fale com a pessoa.
- Com **2 e 4 corações**, cada colega libera uma história própria.
- O painel **C** mostra corações, progresso, próxima história e o favorito de cada um.
- Alguns presentes mudam a loja: a guitarra some do expositor por 4 dias, e o sapinho "Oferta" fica sentado ao lado da placa por 3 dias.

**Onde comprar os favoritos:** cigarro no caixa 1 (R$ 5,00) · ossinho no açougue (R$ 1,00) · sapinho no cesto da entrada (R$ 3,00) · guitarra no expositor da entrada (R$ 40,00) · sketchbook na papelaria (R$ 4,00) · kiwi na banca de frutas (R$ 2,00) · caneca do Snoopy na prateleira de canecas (R$ 6,00) · maconha no achados e perdidos do estoque (uma por dia, de graça).

</details>

<details>
<summary><b>💘 Romance: "Oferta do dia" e namoro com a Bruna</b></summary>

- **Oferta do dia** (a partir do dia 2): 5 cenas, uma por dia, da história do Dorval e da Bruna, que gostam um do outro e não têm coragem de falar. Um balão de coração aparece em cima de um dos dois quando tem cena esperando. No fim, a Bruna dá um beijinho no Dorval (ele trava: "...a aura... da porra...") e os dois começam a namorar.
- **Conferindo mercadoria** (a partir do dia seguinte ao começo do namoro, das 13:00 às 16:30): a Bruna some da degustação e vai se esconder com o Dorval no estoque. De longe dá pra ver os dois juntinhos, com coraçõezinhos. Chegando perto, a Vivi flagra um selinho, e os dois juram que estavam conferindo a validade da Cláudia.
- **Namoro com a Bruna:** compre um buquê (R$ 8,00) no balde de flores ao lado da banca da Lui e entregue pra ela com 5 corações. Namorando, o cargo e as falas dela mudam, e no dia seguinte tem o primeiro encontro na copa.

</details>

<details>
<summary><b>🎭 Matheus Fantasias</b></summary>

Aparece todo dia às **17:00** pela porta da frente, cada dia com uma fantasia (ciclo de 4 dias):

1. Palhaço do balão vermelho
2. Palhaço de terno roxo
3. Listrado de chapéu de palha e bengala
4. Máscara de aranha com correntão

Ele **segue você pela loja, mas só anda quando você está de costas**. Se você virar, ele congela e fica encarando, soltando risadinhas. Cada fantasia tem falas próprias.

➕ Para adicionar fantasias: gere os sprites com `scripts/extract_sprites.py` e inclua em `src/game/data/costumes.ts`.

</details>

<details>
<summary><b>🃏 Sala de descanso e pôquer</b></summary>

- No canto direito do estoque: café, garrafa térmica, bebedouro, armários, plantas, sofá (+25 de energia, uma vez por dia) e uma **mesa de pôquer**.
- **Texas Hold'em** de limite fixo, blinds 2/4. A entrada custa R$ 5,00 = 100 fichas, e as fichas viram dinheiro ao sair.
- Três colegas sentam na mesa, cada um com seu jeito de jogar e frases próprias. Jogar com um colega dá pontos de amizade.

</details>

<details>
<summary><b>😴 Pequenos acontecimentos</b></summary>

- **Mural de fofocas:** o mural de avisos do estoque (perto do Tito) troca os 4 bilhetes todo dia. Alguns dependem do que aconteceu no jogo: o flagra do Dorval e da Bruna, o namoro, o sujeito fantasiado depois das 17h, o cheiro estranho atrás da prateleira, a guitarra da Ana, o sapinho, o caixa sem erro de troco. Os outros são do dia a dia (o Civic da Ana, o iogurte do Matheus, o carrinho 7...). Um balãozinho "..." em cima do mural avisa quando tem fofoca nova. Bilhetes em `src/game/data/gossip.ts`.
- **Soneca do Tito:** das 12:00 às 13:00 ele dorme num papelão atrás da geladeira do estoque. Dá pra tentar acordar.
- **Maconha:** selecione e aperte **F**. A tela fica esquisita por uns 14 segundos (cores girando, borda escura pulsando, câmera balançando, pensamentos soltos).
- **Bordões:** personagens soltam o bordão num balão quando você passa perto (Dorval: "Que aura da porra"; Ana: "Me empresta 30 mil"). Para adicionar, edite `src/game/data/catchphrases.ts`.
- **Luz do dia:** a loja muda de cor com o relógio, com o sol alaranjado entrando pela porta no fim da tarde.
- **Clientes:** existem, mas estão desligados por enquanto (`CUSTOMERS_ENABLED` em `src/game/world/Customers.ts`).

</details>

<details>
<summary><b>🔊 Som e configurações</b></summary>

- Música de fundo e efeitos feitos na hora com Web Audio, sem arquivos de áudio: bipe do caixa, "dim-dom" da senha, rodo no chão, moedinha, fanfarra, latido do Calebe, passos e mais.
- Menu **Esc**: volume da música e dos efeitos em 10 níveis, som liga/desliga, lista de comandos e salvar e voltar ao menu.
- No celular o som liga no primeiro toque. No iPhone o jogo toca mesmo com a chave de silencioso ligada (pede ao Safari o modo "reprodução", como um vídeo), e o som volta sozinho depois de trocar de app.
- O jogo salva sozinho no navegador (LocalStorage).

</details>

---

## 🌐 Publicar o link jogável

**Netlify:** conecte o repositório. A cada `git push` na `main` o site atualiza sozinho.
- Comando de build: `npm run build`
- Pasta publicada: `dist`

**GitHub Pages:** o projeto já vem com `.github/workflows/deploy.yml`.
1. No repositório, abra **Settings → Pages**.
2. Em **Source**, escolha **GitHub Actions**.
3. Faça um push. O link fica em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

**Atualizar o GitHub depois de mudanças:**

```bash
git add -A
git commit -m "descreva a mudança"
git push
```

---

## 🗂️ Estrutura do código

```
src/
├─ main.ts                 ponto de entrada (fonte + Phaser)
├─ touch/                  controles de toque (celular)
└─ game/
   ├─ scenes/              Boot · Menu · Game (mundo) · UI (interface) · Pôquer
   ├─ entities/            Character · Player · NPC · Wanderer
   ├─ systems/             tempo, energia, inventário, missões, diálogo, amizade, save
   ├─ quests/              primeiro dia e tarefas diárias
   ├─ world/               mapa, interações, luz do dia, soneca do Tito, Matheus Fantasias…
   ├─ data/                personagens, falas, itens, mapa, tarefas, fantasias
   ├─ poker/               regras, IA e mesa do pôquer
   ├─ audio/               música e efeitos sintetizados
   ├─ ui/                  HUD, tarefas, barra de itens, diálogo, colegas, fim do dia
   └─ art/                 cenário em pixel art gerado por código
public/assets/sprites/     sprites e retratos dos personagens
reference/                 imagens de referência dos personagens
scripts/extract_sprites.py recorta os sprites das referências
docs/                      imagens deste README
```

📝 **Onde editar:**
- **Falas:** `src/game/data/dialogues.ts`
- **Amizade e histórias:** `src/game/data/friendship.ts`
- **Bordões:** `src/game/data/catchphrases.ts`
- **Tarefas diárias:** `src/game/data/dailyTasks.ts`
- **Mapa e posição dos personagens:** `src/game/data/map.ts`

---

## 🎨 Artes e sprites

Os personagens usam as **imagens de referência** em `reference/`. O script `scripts/extract_sprites.py` recorta de cada uma:

| Arquivo gerado | Conteúdo | Uso |
| --- | --- | --- |
| `*_walk.png` | Caminhada 4×4, quadros de 24×48 px | Personagem andando |
| `*_portraits.png` | 4 retratos (neutro, feliz, surpresa, carinho) | Caixa de diálogo e painel de colegas |
| `*_full.png` | Corpo inteiro | Seleção de personagem |

**Para adicionar alguém novo:** coloque a imagem em `reference/`, crie a entrada dela no script e rode `npm run sprites`.

**Para redesenhar alguém por cima da prévia** (o formato com arte inteira, 4 retratos e caminhada 4x4, como o Fulber com a camisa nova): salve a imagem em `reference/` e rode `python scripts/import_sheet.py <nome> reference/<arquivo>.png`. Inclua o nome em `SHEET_IMPORTED` no `extract_sprites.py` para o `npm run sprites` não voltar a arte antiga.

O **cenário e os objetos** são desenhados por código em `src/game/art/TextureFactory.ts`.

---

## 💾 Save

O jogo salva sozinho no navegador: quando algo muda, a cada 20 segundos e quando o celular troca de app ou fecha a aba. Atualizar o jogo no Netlify **não apaga o save**, desde que o link seja sempre o mesmo (**adovaleatacadao.netlify.app**).

Situações em que o save some:
- abrir por outro link (link de *deploy preview* do Netlify, o link do Claude, `localhost`): cada endereço tem o próprio save;
- abrir pelo navegador interno do WhatsApp/Instagram, ou em aba anônima;
- no iPhone, o Safari pode apagar dados de sites que ficam muitos dias sem ser abertos.

Para não perder nada: **Configurações > Copiar código do save** e guardar o código (ex.: mandar pra si mesmo no WhatsApp). Para recuperar, ou passar o save pra outro aparelho: **Configurações > Colar código do save**.

---

## 🧪 Dicas de teste

Para pular o relógio, abra o console do navegador (**F12 → Console**) com o jogo aberto:

```js
// ir para as 17:00 (Matheus Fantasias)
window.__game.scene.getScene('GameScene').ctx.time.minutes = 17 * 60

// trocar o dia (muda a fantasia e as tarefas)
window.__game.scene.getScene('GameScene').ctx.time.day = 3

// testar o Javas: vira sexta 17:00 e marca o primeiro dia como concluído
const g = window.__game.scene.getScene('GameScene'); g.ctx.quests.complete('primeiro_dia'); g.ctx.time.day = 5; g.ctx.time.minutes = 17 * 60
```

<div align="center">

---

*Feito com ☕, pão de queijo e muita prateleira vazia.*

</div>
