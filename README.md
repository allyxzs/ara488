<p align="center"><img src="assets/logo.svg" alt="Logo do ARA 488 Roleta" width="140"></p>

<h1 align="center">ARA 488 Roleta — Gerador de Senhas</h1>

<p align="center"><em>Gire a roleta da quermesse, saia com uma senha que só você conhece.</em></p>

<p align="center"><img src="assets/demo.gif" alt="Demonstração do ARA 488 Roleta: a roleta gira e as fichas de papelão caem com as palavras da frase-senha" width="820"></p>

Gerador de **senhas e frases-senha em português**, 100% local e privado: roda na sua máquina, não manda nada para a nuvem, não registra as senhas geradas e não tem histórico. A barraca web é uma roleta de quermesse com fichas de papelão; por trás da festa, quem sorteia é o gerador criptográfico do sistema (`crypto.randomInt`), e a força de cada resultado vem com a **entropia calculada em bits** e o **tempo médio estimado de quebra** em três cenários.

## Por que frase-senha em português?

Uma frase de palavras sorteadas é fácil de digitar e de memorizar, e a conta de força é exata: a lista embutida tem **256 substantivos concretos em português** (sem acento, para qualquer teclado), então cada palavra vale exatamente **8 bits**. Seis palavras + um número de dois dígitos = **54,6 bits**; sete palavras + número = **62,6 bits**. A lista é pública de propósito — a segurança está no sorteio, não no segredo da lista.

Para quem prefere caracteres, o modo senha sorteia de até quatro classes (minúsculas, maiúsculas, dígitos, símbolos), garantindo pelo menos um de cada classe ativa por **amostragem por rejeição** — distribuição uniforme sobre o conjunto válido, sem o viés do truque "garante um de cada e embaralha". A entropia é o `log2` da **contagem exata** de senhas válidas (inclusão–exclusão com `BigInt`), não uma aproximação.

## A barraca web

<p align="center"><img src="assets/print.png" alt="Tela do ARA 488 Roleta: toldo listrado, bandeirinhas, roleta colorida e fichas de papelão com a frase gerada" width="820"></p>

```sh
./bin/ara488 serve
# ARA 488 Roleta na barraca: http://127.0.0.1:4880 (só nesta máquina; Ctrl+C para fechar)
```

Abra `http://127.0.0.1:4880`: gire a roleta, as fichas caem com cada palavra, copie o resultado e limpe a tela. O servidor escuta **somente em `127.0.0.1`** (nunca `0.0.0.0`), responde com `Cache-Control: no-store`, não escreve log de senha nenhuma e a página não carrega fonte, script ou imagem de fora — funciona offline. A animação do giro é só festa: não influencia o sorteio.

## Como rodar

Requer **Node.js ≥ 22.18** (TypeScript com type stripping nativo). Zero dependências, sem etapa de build.

```sh
./bin/ara488 frase                    # frase-senha: 6 palavras + número
./bin/ara488 frase --palavras 7       # 62,6 bits — alvo para contas importantes
./bin/ara488 senha                    # 16 caracteres, quatro classes (100,1 bits)
./bin/ara488 senha --comprimento 20 --sem-ambiguos
./bin/ara488 frase --quantidade 5     # cinco de uma vez
./bin/ara488 demo                     # demonstração determinística (exemplos!)
./bin/ara488 help
```

Exemplo de saída (valores da demo determinística — **exemplo previsível, nunca use como senha**):

```text
$ ./bin/ara488 demo
ARA 488 Roleta — demonstração determinística (semente fixa 488)
ATENÇÃO: tudo abaixo é EXEMPLO previsível. Nunca use como senha de verdade.

Frases-senha (lista pública de 256 palavras em português, 8 bits por palavra):
  5 palavras + número: alavanca-canela-prado-cervo-pandeiro-60  [46,6 bits, razoável]
  6 palavras + número: pa-roldana-aveia-telefone-padaria-cacau-84  [54,6 bits, forte]
  7 palavras + número: cervo-borboleta-formiga-museu-remanso-rio-balao-04  [62,6 bits, forte]

Senhas de caracteres (quatro classes, pelo menos uma de cada):
  12 caracteres: E_bQRb=0Nxt5  [74,8 bits, muito forte]
  16 caracteres: w6zKw3SBSamO-1>Q  [100,1 bits, excelente]
  20 caracteres: >fsy3oxPHgkqd=f&h$dk  [125,2 bits, excelente]

Tempo médio de quebra de uma frase de 7 palavras + número (62,6 bits):
  online, com limite: ~1,1 bilhão de anos
  offline, hash lento: ~11 milhões de anos
  offline, hash rápido: ~11 anos
```

A demo usa semente fixa só para ser reproduzível (inclusive dentro de um clone git) e rotula tudo como exemplo. A geração real (`frase`, `senha`, web e API) usa sempre `crypto.randomInt`, sem semente.

### Conferir uma senha sua

```sh
printf '%s' 'abc12345' | ./bin/ara488 analisar
# 8 caracteres · classes: minusculas, digitos
# teto de entropia: 41,4 bits (razoável) — supõe sorteio uniforme
# contra hash rápido, no teto: ~2,4 minutos em média
#   aviso: curta: menos de 12 caracteres
#   aviso: sequência previsível de teclado/alfabeto ("1234")
```

A senha é lida da entrada padrão para não parar no histórico do shell, é analisada em memória e esquecida. A entropia da análise é um **teto** (supõe sorteio uniforme); senha inventada por humano vale menos, e os avisos apontam sequências, repetições, anos e palavras comuns.

## Entropia por configuração

<p align="center"><img src="assets/grafico.svg" alt="Gráfico de barras com a entropia de frases de 4 a 8 palavras e senhas de 12, 16 e 20 caracteres" width="820"></p>

| Configuração | Entropia | Leitura |
|---|---:|---|
| Frase, 4 palavras | 32,0 bits | fraca — só para o que não importa |
| Frase, 5 palavras + número | 46,6 bits | razoável |
| Frase, 6 palavras + número (padrão) | 54,6 bits | forte |
| Frase, 7 palavras + número | 62,6 bits | forte — alvo para contas importantes |
| Frase, 8 palavras + número | 70,6 bits | muito forte |
| Senha, 12 caracteres (4 classes) | 74,8 bits | muito forte |
| Senha, 16 caracteres (4 classes, padrão) | 100,1 bits | excelente |
| Senha, 20 caracteres (4 classes) | 125,2 bits | excelente |

O tempo de quebra é estimado como metade do espaço de busca dividido pelo ritmo do atacante, em três cenários de ordem de grandeza: **online com limite** (100 tentativas/s), **offline com hash lento** tipo bcrypt/argon2 (10 mil/s) e **offline com hash rápido** tipo MD5 sem sal numa GPU forte (10 bilhões/s). São referências honestas, não promessas: hardware e configuração mudam o ritmo, mas cada bit a mais dobra o tempo em qualquer cenário.

## API JSON local

Com `serve` no ar (só `127.0.0.1:4880`):

```sh
curl -s http://127.0.0.1:4880/api/saude
curl -s -X POST http://127.0.0.1:4880/api/gerar -H 'content-type: application/json' \
  -d '{"modo":"frase","palavras":7}'
curl -s -X POST http://127.0.0.1:4880/api/gerar -H 'content-type: application/json' \
  -d '{"modo":"senha","comprimento":16,"semAmbiguos":true}'
curl -s -X POST http://127.0.0.1:4880/api/analisar -H 'content-type: application/json' \
  -d '{"senha":"abc12345"}'
curl -s http://127.0.0.1:4880/api/palavras   # a lista pública de 256 palavras
```

Respostas: `200` com `valor`, `entropiaBits`, `forca`, `detalhes` e `quebra[]`; `400` para parâmetro inválido ou JSON quebrado; `404` para rota desconhecida; `405` para método errado. A análise nunca devolve a senha analisada.

## Testes

```sh
make test    # node --test tests/*.test.ts
make check   # testes + gráfico conferido byte a byte + demo
make assets  # regenera print.png e demo.gif da saída real da demo (Pillow)
```

33 testes cobrem: a lista de 256 palavras únicas sem acento, entropia exata de frase e de senha (contagem conferida contra força bruta pequena), garantia de classes, remoção de ambíguos, classificação e formatação de duração, análise de padrões, CLI (demo determinística, JSON, erros com código 2) e o servidor (rotas, 400/404/405, `no-store`, escuta só em `127.0.0.1`). O CI (`.github/workflows/ci.yml`, ubuntu-24.04, Node 22) roda os testes, a demo e confere `assets/grafico.svg` byte a byte.

## Estrutura

```text
bin/ara488            lançador (sh → node src/main.ts)
src/palavras.ts       lista pública de 256 palavras em português (8 bits cada)
src/core.ts           sorteio, entropia exata, quebra estimada, análise
src/pagina.ts         a barraca: roleta, fichas e bilhetes (CSS/SVG à mão, offline)
src/servidor.ts       HTTP só em 127.0.0.1:4880, API JSON, sem log de senhas
src/grafico.ts        gráfico SVG determinístico de entropia
src/main.ts           CLI: frase, senha, analisar, demo, serve, grafico, help
tests/                core, CLI e servidor (node:test)
tools/gerar_assets.py print.png e demo.gif (820×460) a partir da demo real
exemplo/receitas.md   configurações recomendadas por tipo de conta
assets/               logo.svg, demo.gif, print.png, grafico.svg
```

## Limitações honestas

- **Não é um gerenciador de senhas**: gera e esquece. Guarde o resultado num gerenciador de verdade; se perder, a roleta não lembra de nada por você.
- **A lista tem 256 palavras**, menos que listas clássicas de ~7.776 (12,9 bits/palavra). Compensa-se com mais palavras: 7–8 palavras daqui equivalem, em bits, a ~5 de uma lista grande. Em troca, as palavras são curtas, concretas e em português.
- **Sem acentos nas palavras**, para digitar em qualquer teclado — `balao`, não `balão`.
- **Tempo de quebra é ordem de grandeza**: os ritmos dos cenários são referências; um serviço com hash mal configurado ou um atacante com mais hardware muda a conta, nunca a favor de senhas curtas.
- **A análise é um teto, não um veredito**: ela não conhece dicionários de vazamentos nem os seus dados pessoais. Senha com nome de filho e ano de nascimento pode "passar" no teto e cair no primeiro palpite.
- **A página web é local, mas é uma página**: quem tiver acesso à sua máquina destravada vê a tela. Copie, limpe e feche. A área de transferência também guarda o que você copiou até copiar outra coisa.
- Maiúscula inicial e escolha do separador **não somam entropia** (são previsíveis) — estão ali por exigência de formulários, não por força.

## Licença

MIT © 2026 allyxzs. Veja [LICENSE](LICENSE).
