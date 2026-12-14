# Receitas de configuração — ARA 488 Roleta

Configurações recomendadas por tipo de conta. Os bits são calculados
pelo próprio núcleo; confira com `./bin/ara488 frase --palavras N` ou
`./bin/ara488 senha --comprimento N`.

| Uso | Comando | Entropia |
|---|---|---:|
| Conta descartável, fórum sem importância | `./bin/ara488 frase --palavras 5` | 46,6 bits |
| Uso geral (padrão da roleta) | `./bin/ara488 frase` | 54,6 bits |
| E-mail principal, banco, gerenciador de senhas | `./bin/ara488 frase --palavras 7` | 62,6 bits |
| Chave-mestra, cofre, conta que guarda as outras | `./bin/ara488 frase --palavras 8` | 70,6 bits |
| Site que exige símbolos e maiúsculas | `./bin/ara488 senha` (16 caracteres) | 100,1 bits |
| Senha para ditar por telefone | `./bin/ara488 senha --comprimento 16 --sem-ambiguos` | 98,1 bits |
| PIN de aparelho (só se o aparelho travar após erros) | `./bin/ara488 senha --comprimento 8 --sem-minusculas --sem-maiusculas --sem-simbolos` | 26,6 bits |

Notas honestas:

- Frase-senha ganha em digitação e memória; senha de caracteres ganha
  em bits por caractere. Para o que você digita todo dia, frase.
- PIN curto só faz sentido com trava após tentativas erradas no
  aparelho. Sem trava, 26,6 bits caem em segundos offline.
- Nunca reutilize a mesma senha em dois serviços: gere uma por conta e
  guarde todas num gerenciador de senhas. A roleta gera e esquece.
- Os exemplos impressos no README e na demo são de semente fixa:
  previsíveis por construção, nunca use como senha.
