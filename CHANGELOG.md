# Changelog

## 1.0.0 — 2026-12-14

- Primeira versão do ARA 488 Roleta, gerador local de senhas e frases-senha.
- Frases-senha em português: lista pública embutida de 256 substantivos
  concretos sem acento (8 bits por palavra), separador configurável,
  número de 00–99 opcional (+6,6 bits) e maiúscula inicial opcional.
- Senhas de caracteres com quatro classes, garantia de pelo menos um
  caractere por classe via amostragem por rejeição e opção sem ambíguos.
- Entropia calculada: frase por palavras × 8 bits; senha por log2 da
  contagem exata de senhas válidas (inclusão–exclusão com BigInt).
- Tempo médio estimado de quebra em três cenários (online com limite,
  offline com hash lento, offline com hash rápido).
- Aleatoriedade real com `crypto.randomInt`; semente fixa só na demo e
  nos testes, rotulada como exemplo nunca utilizável.
- Barraca web em 127.0.0.1:4880: roleta de quermesse, fichas de papelão,
  bilhetes de opções, medidor de entropia, análise de senha própria,
  sem registro, sem histórico e sem recursos externos.
- API JSON local (`/api/saude`, `/api/gerar`, `/api/analisar`,
  `/api/palavras`) com 200/400/404/405 e `Cache-Control: no-store`.
- CLI `frase`, `senha`, `analisar` (via entrada padrão), `demo`
  determinística, `serve`, `grafico` e `help`.
- Gráfico SVG determinístico conferido byte a byte; `demo.gif` e
  `print.png` (820×460) gerados da saída real da demo.
