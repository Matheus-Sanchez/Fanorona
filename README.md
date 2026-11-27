<h1 align="center">Fanorona</h1>
<p align="center"><strong>Jogo de estratégia com inteligência artificial clássica e aprendizado por reforço</strong></p>
<p align="center">
  <img src="https://img.shields.io/badge/Python-3.11%2B-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.11+">
  <img src="https://img.shields.io/badge/Pygame-interface%20gr%C3%A1fica-16803C?style=flat-square" alt="Pygame">
  <img src="https://img.shields.io/badge/IA-Minimax%20%7C%20Q--Learning-6346B4?style=flat-square" alt="Minimax e Q-Learning">
  <img src="https://img.shields.io/badge/Projeto-acad%C3%AAmico-475569?style=flat-square" alt="Projeto acadêmico">
</p>

<p align="center">
  <a href="#como-executar">Como executar</a> · <a href="#modos-de-jogo">Modos de jogo</a> · <a href="#inteligência-artificial">Inteligência artificial</a> · <a href="#arquitetura">Arquitetura</a>
</p>

![Diagrama ilustrativo do tabuleiro e de uma captura por aproximação](assets/board-demo.svg)

## Demonstração web

[![Jogar Fanorona](https://img.shields.io/badge/Jogar%20agora-Web%20Edition-16803C?style=for-the-badge&logo=github&logoColor=white)](https://matheus-sanchez.github.io/Fanorona/)

A versão web permite jogar contra o Minimax ou contra outra pessoa no mesmo dispositivo, sem Python, servidor ou dependências externas. Inclui tabuleiro responsivo, destaques de movimentos legais, escolha do tipo de captura, cadeias, contagem de peças, histórico e métricas da busca.

- [Código da demonstração web](docs/index.html)
- [Testes do motor JavaScript](tests/web-engine.test.cjs)

Para jogar localmente, baixe `docs/index.html` e abra-o em um navegador moderno. Para validar o motor, execute `node tests/web-engine.test.cjs` na raiz do repositório.

**Hospedagem:** GitHub Pages, branch `main`, pasta `/docs`. [Abrir a demonstração online](https://matheus-sanchez.github.io/Fanorona/).

A versão web é uma implementação independente das regras e da busca Minimax com poda alfa-beta; não executa o código Python nem o agente Q-Learning original. A continuação de captura é obrigatória nesta versão, seguindo a implementação acadêmica original; empates por repetição não são detectados automaticamente.

## Sobre o projeto

Implementação acadêmica do Fanorona, um jogo de estratégia originário de Madagascar, em Python e Pygame. O objetivo do projeto é explorar a tomada de decisão em jogos de dois jogadores por meio de busca adversarial e aprendizado por reforço tabular, disponibilizando uma interface para jogar e observar confrontos entre agentes.

O tabuleiro tem 45 interseções (5 × 9), 22 peças de cada cor e uma posição central inicialmente livre. As peças se movem por arestas horizontais, verticais e diagonais quando conectadas.

### Interface do jogo

<p align="center">
  <img src="assets/menu.jpg" width="760" alt="Arte original do menu do Fanorona com seis modos de jogo e opção de treinamento">
</p>

<p align="center"><em>Arte original usada no menu do aplicativo Pygame.</em></p>

### Regras implementadas

- Captura por aproximação: avançar em direção a uma sequência adversária.
- Captura por afastamento: afastar-se de uma sequência adversária.
- Capturas em cadeia, com restrições de direção e posições já visitadas.
- Captura obrigatória quando disponível.
- Destaques de seleção, possibilidades de captura e animações de movimento na interface.

## Modos de jogo

| Tecla | Modo |
| :---: | :--- |
| 1 | Humano × Humano |
| 2 | Humano × Minimax |
| 3 | Minimax × Minimax |
| 4 | Humano × Q-Learning |
| 5 | Minimax × Q-Learning |
| 6 | Q-Learning × Q-Learning |
| 7 | Treinar Q-Learning |

Use o teclado para selecionar o modo, V ou B para escolher a cor quando solicitado e o mouse para selecionar uma peça e seu destino. ESC retorna ao menu durante o turno humano. O [manual ilustrado original](assets/2.png) detalha as regras.

## Inteligência artificial

### Minimax e busca adversarial

O agente gera movimentos candidatos, explora estados futuros e avalia as posições por uma função heurística. A versão usada pelo jogo distribui a avaliação dos movimentos iniciais com `ThreadPoolExecutor`, utiliza poda alfa-beta, hashing Zobrist e tabela de transposição compartilhada protegida por locks.

A heurística combina diferença de material (peso 100), mobilidade (peso 1) e controle de interseções fortes (peso 10). A execução em threads não implica, por si só, ganho de velocidade.

Código: [geração de movimentos](MiniMax/gerador_movimentos.py) · [busca alfa-beta](MiniMax/alpha_beta.py) · [heurística](MiniMax/heuristica.py) · [agente](MiniMax/ia.py).

### Q-Learning

O segundo agente utiliza uma tabela Q, política persistida, exploração epsilon-greedy e atualização por recompensa. O treinamento alterna aleatoriamente a cor do agente e usa Minimax como adversário.

| Configuração no código | Valor |
| :--- | :--- |
| Episódios | 10.000 |
| Taxa de aprendizado (α) | 0,001 |
| Fator de desconto (γ) | 0,999 |
| Epsilon inicial / mínimo | 1,0 / 0,001 |
| Decaimento de epsilon | 0,9995 |
| Checkpoints | A cada 500 episódios |

O repositório contém checkpoints até o episódio 10.000 e uma política serializada. A presença desses arquivos não comprova convergência nem superioridade sobre o Minimax. Não carregue arquivos pickle de origem desconhecida.

Código: [agente](Q_Learning/agent.py) · [ambiente](Q_Learning/environment.py) · [treinamento](Q_Learning/train.py).

## Arquitetura

```mermaid
flowchart TD
    UI["Interface Pygame · main.py"] --> GAME["Tabuleiro, peças, movimentação e captura"]
    UI --> MM["Agente Minimax"]
    UI --> Q["Agente Q-Learning"]
    MM --> MOVE["Gerador de movimentos"]
    MM --> SEARCH["Alfa-beta · heurística · transposição"]
    SEARCH --> MOVE
    Q --> MOVE
    Q --> POLICY["Q-table e política"]
    TRAIN["Treinamento"] --> ENV["Ambiente Fanorona"]
    TRAIN --> MM
    TRAIN --> POLICY
    ENV --> MOVE
```

| Caminho | Responsabilidade |
| :--- | :--- |
| `main.py` | Menu, modos, loop de jogo e integração dos agentes |
| `Tabuleiro.py`, `Pecas.py` | Tabuleiro e representação visual das peças |
| `Movimentacao.py`, `Captura.py` | Interação e regras de captura |
| `MiniMax/` | Busca adversarial, heurística, geração de movimentos e paralelismo |
| `Q_Learning/` | Agente tabular, ambiente, treinamento e checkpoints |
| `assets/` | Recursos visuais e demonstração ilustrativa |

## Como executar

Pré-requisitos: Python 3.11+ e Git. A interface requer ambiente gráfico.

```bash
git clone https://github.com/Matheus-Sanchez/Fanorona.git
cd Fanorona
python -m venv .venv
```

Ative o ambiente virtual:

```powershell
# Windows (PowerShell)
.\.venv\Scripts\Activate.ps1
```

```bash
# Linux / macOS
source .venv/bin/activate
```

Instale as dependências e execute a partir da raiz do repositório:

```bash
python -m pip install -r requirements.txt
python main.py
```

Para começar, selecione o modo 1 (humano × humano) ou 2 (humano × Minimax). Os modos de aprendizado por reforço são experimentais; o treinamento pode ser demorado.

## Estado do projeto e próximos passos

Projeto acadêmico de experimentação, preservado como portfólio. A documentação foi atualizada com base na implementação disponível. A execução completa e a conformidade de todas as regras ainda precisam de validação sistemática.

- [ ] Testes automatizados de movimentos, capturas e condições terminais.
- [ ] Revisão da integração entre a lógica de jogo e os agentes.
- [ ] Comparação reproduzível entre Minimax e Q-Learning (vitórias, tempo por decisão, sementes).
- [ ] Capturas de tela e gravação de uma partida real.

## Tecnologias

Python · Pygame · algoritmos de busca · programação concorrente · aprendizado por reforço · estruturas de dados.

---
Projeto acadêmico disponível no [portfólio de Matheus Sanchez](https://github.com/Matheus-Sanchez).
