#!/usr/bin/env node
// ARA 488 Roleta — Gerador de Senhas (CLI).
// Gire a roleta da quermesse, saia com uma senha que só você conhece.

import { readFileSync, writeFileSync } from "node:fs";
import {
  analisarSenha,
  ErroDeUso,
  estimarQuebra,
  fonteSemeada,
  formatarBits,
  gerarFrase,
  gerarSenha,
  type Resultado,
} from "./core.ts";
import { gerarGraficoSvg } from "./grafico.ts";
import { ENDERECO, PORTA_PADRAO, servir } from "./servidor.ts";

export const VERSAO = "1.0.0";

const AJUDA = `ARA 488 Roleta — Gerador de Senhas
Gire a roleta da quermesse, saia com uma senha que só você conhece.

Uso: ara488 <comando> [opções]

Comandos:
  frase [opções]     Gera uma frase-senha em português (padrão: 6 palavras + número)
  senha [opções]     Gera uma senha de caracteres (padrão: 16, quatro classes)
  analisar           Analisa uma senha lida da entrada padrão (não vai pro histórico do shell)
  demo               Demonstração determinística (semente fixa — EXEMPLOS, não use!)
  serve [--porta N]  Sobe a barraca web em http://127.0.0.1:4880 (só local)
  grafico [arquivo]  Escreve o gráfico SVG de entropia (padrão: saída padrão)
  help               Mostra esta ajuda
  --version          Mostra a versão

Opções de frase:
  --palavras N       3 a 12 (padrão 6; cada palavra vale 8 bits)
  --separador S      - . _ espaço / + (padrão -)
  --sem-numero       Não acrescenta o número de 00–99 no fim
  --maiuscula        Primeira palavra com maiúscula (não soma entropia)

Opções de senha:
  --comprimento N    8 a 64 (padrão 16)
  --sem-minusculas | --sem-maiusculas | --sem-digitos | --sem-simbolos
  --sem-ambiguos     Remove 0/O, 1/l/I e afins

Opções comuns:
  --quantidade N     Gera N de uma vez (1 a 20, padrão 1)
  --json             Saída em JSON

Tudo roda nesta máquina: sem rede, sem registro, sem histórico.
A geração real usa crypto.randomInt (CSPRNG do sistema).
`;

function mostrarResultado(resultado: Resultado): void {
  console.log(resultado.valor);
  console.log(`  entropia: ${formatarBits(resultado.entropiaBits)} (${resultado.forca}) — ${resultado.detalhes}`);
  for (const cenario of estimarQuebra(resultado.entropiaBits)) {
    console.log(`  quebra ${cenario.nome}: ~${cenario.texto} em média`);
  }
}

function lerQuantidade(args: string[]): number {
  const indice = args.indexOf("--quantidade");
  if (indice === -1) return 1;
  const valor = Number(args[indice + 1]);
  if (!Number.isInteger(valor) || valor < 1 || valor > 20) {
    throw new ErroDeUso("--quantidade deve ser um inteiro entre 1 e 20");
  }
  return valor;
}

function valorDe(args: string[], bandeira: string): string | undefined {
  const indice = args.indexOf(bandeira);
  if (indice === -1) return undefined;
  const valor = args[indice + 1];
  if (valor === undefined) throw new ErroDeUso(`${bandeira} precisa de um valor`);
  return valor;
}

const BANDEIRAS_CONHECIDAS = new Set([
  "--palavras", "--separador", "--sem-numero", "--maiuscula",
  "--comprimento", "--sem-minusculas", "--sem-maiusculas", "--sem-digitos",
  "--sem-simbolos", "--sem-ambiguos", "--quantidade", "--json", "--porta",
]);

function conferirBandeiras(args: string[]): void {
  for (const arg of args) {
    if (arg.startsWith("--") && !BANDEIRAS_CONHECIDAS.has(arg)) {
      throw new ErroDeUso(`opção desconhecida: ${arg} (veja "ara488 help")`);
    }
  }
}

export function demo(): string {
  // Semente fixa 488: saída idêntica em qualquer máquina e em clone git.
  // É EXEMPLO impresso no README — quem usar isto como senha está
  // usando uma senha publicada. A geração real nunca usa semente.
  const fonte = fonteSemeada(488);
  const linhas: string[] = [];
  linhas.push("ARA 488 Roleta — demonstração determinística (semente fixa 488)");
  linhas.push("ATENÇÃO: tudo abaixo é EXEMPLO previsível. Nunca use como senha de verdade.");
  linhas.push("");
  linhas.push("Frases-senha (lista pública de 256 palavras em português, 8 bits por palavra):");
  for (const palavras of [5, 6, 7]) {
    const r = gerarFrase({ palavras }, fonte);
    linhas.push(`  ${palavras} palavras + número: ${r.valor}  [${formatarBits(r.entropiaBits)}, ${r.forca}]`);
  }
  linhas.push("");
  linhas.push("Senhas de caracteres (quatro classes, pelo menos uma de cada):");
  for (const comprimento of [12, 16, 20]) {
    const r = gerarSenha({ comprimento }, fonte);
    linhas.push(`  ${comprimento} caracteres: ${r.valor}  [${formatarBits(r.entropiaBits)}, ${r.forca}]`);
  }
  linhas.push("");
  const referencia = gerarFrase({ palavras: 7 }, fonteSemeada(488));
  linhas.push(`Tempo médio de quebra de uma frase de 7 palavras + número (${formatarBits(referencia.entropiaBits)}):`);
  for (const cenario of estimarQuebra(referencia.entropiaBits)) {
    linhas.push(`  ${cenario.nome}: ~${cenario.texto} (${cenario.descricao})`);
  }
  linhas.push("");
  linhas.push("Para gerar de verdade: ara488 frase   |   ara488 senha   |   ara488 serve");
  return linhas.join("\n") + "\n";
}

async function main(argv: string[]): Promise<number> {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "-V":
        console.log(`ara488 ${VERSAO}`);
        return 0;
      case "demo":
        process.stdout.write(demo());
        return 0;
      case "grafico": {
        const svg = gerarGraficoSvg();
        if (args[0]) {
          writeFileSync(args[0], svg);
          console.log(`gráfico escrito em ${args[0]}`);
        } else {
          process.stdout.write(svg);
        }
        return 0;
      }
      case "frase":
      case "senha": {
        conferirBandeiras(args);
        const quantidade = lerQuantidade(args);
        const resultados: Resultado[] = [];
        for (let i = 0; i < quantidade; i++) {
          resultados.push(
            comando === "frase"
              ? gerarFrase({
                  palavras: valorDe(args, "--palavras") ? Number(valorDe(args, "--palavras")) : undefined,
                  separador: valorDe(args, "--separador"),
                  numero: !args.includes("--sem-numero"),
                  maiuscula: args.includes("--maiuscula"),
                })
              : gerarSenha({
                  comprimento: valorDe(args, "--comprimento") ? Number(valorDe(args, "--comprimento")) : undefined,
                  minusculas: !args.includes("--sem-minusculas"),
                  maiusculas: !args.includes("--sem-maiusculas"),
                  digitos: !args.includes("--sem-digitos"),
                  simbolos: !args.includes("--sem-simbolos"),
                  semAmbiguos: args.includes("--sem-ambiguos"),
                }),
          );
        }
        if (args.includes("--json")) {
          console.log(JSON.stringify(resultados.map((r) => ({ ...r, quebra: estimarQuebra(r.entropiaBits) })), null, 2));
        } else {
          resultados.forEach(mostrarResultado);
        }
        return 0;
      }
      case "analisar": {
        // Lê da entrada padrão para a senha não parar no histórico do shell.
        const entrada = readFileSync(0, "utf-8").split("\n")[0].replace(/\r$/, "");
        if (!entrada) {
          console.error("uso: printf '%s' 'sua-senha' | ara488 analisar");
          return 2;
        }
        const analise = analisarSenha(entrada);
        if (args.includes("--json")) {
          console.log(JSON.stringify(analise, null, 2));
        } else {
          console.log(`${analise.comprimento} caracteres · classes: ${analise.classesPresentes.join(", ")}`);
          console.log(`teto de entropia: ${formatarBits(analise.entropiaTetoBits)} (${analise.forcaTeto}) — supõe sorteio uniforme`);
          console.log(`contra hash rápido, no teto: ~${analise.quebraHashRapido} em média`);
          for (const aviso of analise.avisos) console.log(`  aviso: ${aviso}`);
        }
        return 0;
      }
      case "serve": {
        conferirBandeiras(args);
        const portaTexto = valorDe(args, "--porta");
        const porta = portaTexto ? Number(portaTexto) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          throw new ErroDeUso("--porta deve ser um inteiro entre 1 e 65535");
        }
        await servir(porta);
        console.log(`ARA 488 Roleta na barraca: http://${ENDERECO}:${porta} (só nesta máquina; Ctrl+C para fechar)`);
        return await new Promise<number>(() => {});
      }
      default:
        console.error(`comando desconhecido: ${comando}\n`);
        console.error(AJUDA);
        return 2;
    }
  } catch (erro) {
    if (erro instanceof ErroDeUso) {
      console.error(`erro: ${erro.message}`);
      return 2;
    }
    throw erro;
  }
}

const executadoDireto = process.argv[1]?.endsWith("main.ts");
if (executadoDireto) {
  main(process.argv.slice(2)).then(
    (codigo) => process.exit(codigo),
    (erro) => {
      console.error(erro);
      process.exit(1);
    },
  );
}
