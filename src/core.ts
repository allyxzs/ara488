// Núcleo do ARA 488 Roleta — geração de senhas e frases-senha.
//
// Princípios:
// - Aleatoriedade real vem de node:crypto (randomInt, CSPRNG do sistema).
// - A fonte aleatória é injetável só para a demo e os testes usarem uma
//   semente fixa e determinística. Saída de semente fixa é EXEMPLO,
//   nunca senha utilizável — e a demo diz isso em voz alta.
// - Entropia é calculada, não chutada: frase = palavras × 8 bits
//   (+ log2(100) com número de dois dígitos); senha = log2 da contagem
//   exata de senhas válidas (inclusão–exclusão sobre as classes
//   exigidas), porque a geração usa amostragem por rejeição e é
//   uniforme sobre exatamente esse conjunto.
// - Nada é registrado, gravado ou enviado. Este módulo não faz I/O.

import { randomInt } from "node:crypto";
import { PALAVRAS, BITS_POR_PALAVRA } from "./palavras.ts";

/** Devolve um inteiro uniforme em [0, limite). */
export type FonteAleatoria = (limite: number) => number;

/** Fonte real: CSPRNG do sistema operacional via node:crypto. */
export const fonteCripto: FonteAleatoria = (limite) => randomInt(limite);

/**
 * Fonte determinística (splitmix32) APENAS para demo e testes.
 * Qualquer saída dela é previsível por construção: exemplo, não senha.
 */
export function fonteSemeada(semente: number): FonteAleatoria {
  let estado = semente >>> 0;
  const proximo = (): number => {
    estado = (estado + 0x9e3779b9) >>> 0;
    let z = estado;
    z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
    return (z ^ (z >>> 15)) >>> 0;
  };
  return (limite) => {
    if (!Number.isInteger(limite) || limite <= 0) throw new Error("limite inválido");
    // Rejeição para não enviesar o resto, igual ao randomInt.
    const teto = Math.floor(0x100000000 / limite) * limite;
    let x = proximo();
    while (x >= teto) x = proximo();
    return x % limite;
  };
}

export class ErroDeUso extends Error {}

// ---------------------------------------------------------------- frase

export interface OpcoesFrase {
  palavras?: number; // 3..12, padrão 6
  separador?: string; // padrão "-"
  numero?: boolean; // acrescenta número de 00 a 99 no fim
  maiuscula?: boolean; // capitaliza a primeira palavra (não soma entropia)
}

export interface Resultado {
  valor: string;
  entropiaBits: number;
  forca: string;
  detalhes: string;
}

const SEPARADORES = ["-", ".", "_", " ", "/", "+"];

export function entropiaFrase(palavras: number, numero: boolean): number {
  return palavras * BITS_POR_PALAVRA + (numero ? Math.log2(100) : 0);
}

export function gerarFrase(opcoes: OpcoesFrase = {}, fonte: FonteAleatoria = fonteCripto): Resultado {
  const n = opcoes.palavras ?? 6;
  const separador = opcoes.separador ?? "-";
  const numero = opcoes.numero ?? true;
  const maiuscula = opcoes.maiuscula ?? false;
  if (!Number.isInteger(n) || n < 3 || n > 12) {
    throw new ErroDeUso("palavras deve ser um inteiro entre 3 e 12");
  }
  if (!SEPARADORES.includes(separador)) {
    throw new ErroDeUso(`separador deve ser um de: ${SEPARADORES.map((s) => JSON.stringify(s)).join(" ")}`);
  }
  const sorteadas: string[] = [];
  for (let i = 0; i < n; i++) sorteadas.push(PALAVRAS[fonte(PALAVRAS.length)]);
  if (maiuscula) sorteadas[0] = sorteadas[0][0].toUpperCase() + sorteadas[0].slice(1);
  let valor = sorteadas.join(separador);
  if (numero) valor += separador + String(fonte(100)).padStart(2, "0");
  const bits = entropiaFrase(n, numero);
  return {
    valor,
    entropiaBits: bits,
    forca: classificar(bits),
    detalhes: `${n} palavras × ${BITS_POR_PALAVRA} bits${numero ? " + número de 00–99 (6,6 bits)" : ""} de uma lista pública de ${PALAVRAS.length} palavras`,
  };
}

// ---------------------------------------------------------------- senha

export interface OpcoesSenha {
  comprimento?: number; // 8..64, padrão 16
  minusculas?: boolean;
  maiusculas?: boolean;
  digitos?: boolean;
  simbolos?: boolean;
  semAmbiguos?: boolean; // remove 0 O 1 l I | etc.
}

export const CLASSES: Record<string, string> = {
  minusculas: "abcdefghijklmnopqrstuvwxyz",
  maiusculas: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digitos: "0123456789",
  simbolos: "!@#$%&*+-_=<>?~",
};
const AMBIGUOS = new Set("0O1lI|o".split(""));

export function classesAtivas(opcoes: OpcoesSenha): { nome: string; caracteres: string }[] {
  const ativas: { nome: string; caracteres: string }[] = [];
  for (const nome of Object.keys(CLASSES)) {
    const ligada = (opcoes as Record<string, boolean | undefined>)[nome] ?? true;
    if (!ligada) continue;
    let caracteres = CLASSES[nome];
    if (opcoes.semAmbiguos) caracteres = [...caracteres].filter((c) => !AMBIGUOS.has(c)).join("");
    ativas.push({ nome, caracteres });
  }
  return ativas;
}

/**
 * Contagem exata (BigInt) de senhas de `comprimento` sobre o alfabeto
 * unido que contêm pelo menos um caractere de cada classe, por
 * inclusão–exclusão. É o tamanho do conjunto sobre o qual a amostragem
 * por rejeição é uniforme — logo log2 disto é a entropia exata.
 */
export function contarSenhasValidas(comprimento: number, tamanhos: number[]): bigint {
  const total = tamanhos.reduce((a, b) => a + b, 0);
  let soma = 0n;
  const k = tamanhos.length;
  for (let mascara = 0; mascara < 1 << k; mascara++) {
    let excluidos = 0;
    let bits = 0;
    for (let i = 0; i < k; i++) {
      if (mascara & (1 << i)) {
        excluidos += tamanhos[i];
        bits++;
      }
    }
    const termo = BigInt(total - excluidos) ** BigInt(comprimento);
    soma += bits % 2 === 0 ? termo : -termo;
  }
  return soma;
}

/** log2 de um BigInt positivo, com precisão de sobra para exibir 0,1 bit. */
export function log2BigInt(n: bigint): number {
  if (n <= 0n) throw new Error("log2 de número não positivo");
  const bits = n.toString(2).length;
  if (bits <= 53) return Math.log2(Number(n));
  const deslocamento = BigInt(bits - 53);
  return Number(deslocamento) + Math.log2(Number(n >> deslocamento));
}

export function entropiaSenha(comprimento: number, tamanhos: number[]): number {
  return log2BigInt(contarSenhasValidas(comprimento, tamanhos));
}

export function gerarSenha(opcoes: OpcoesSenha = {}, fonte: FonteAleatoria = fonteCripto): Resultado {
  const comprimento = opcoes.comprimento ?? 16;
  if (!Number.isInteger(comprimento) || comprimento < 8 || comprimento > 64) {
    throw new ErroDeUso("comprimento deve ser um inteiro entre 8 e 64");
  }
  const classes = classesAtivas(opcoes);
  if (classes.length === 0) throw new ErroDeUso("ative pelo menos uma classe de caracteres");
  if (comprimento < classes.length) {
    throw new ErroDeUso("comprimento menor que o número de classes exigidas");
  }
  const alfabeto = classes.map((c) => c.caracteres).join("");
  const conjuntoPorClasse = classes.map((c) => new Set(c.caracteres));
  // Amostragem por rejeição: sorteia uniforme do alfabeto inteiro e
  // repete se faltar alguma classe. Sem truque de "garantir um de cada
  // e embaralhar", que enviesa a distribuição.
  let valor = "";
  for (let tentativa = 0; tentativa < 10000; tentativa++) {
    let candidata = "";
    for (let i = 0; i < comprimento; i++) candidata += alfabeto[fonte(alfabeto.length)];
    if (conjuntoPorClasse.every((conjunto) => [...candidata].some((c) => conjunto.has(c)))) {
      valor = candidata;
      break;
    }
  }
  if (!valor) throw new Error("não foi possível gerar a senha (fonte aleatória defeituosa?)");
  const bits = entropiaSenha(comprimento, classes.map((c) => c.caracteres.length));
  return {
    valor,
    entropiaBits: bits,
    forca: classificar(bits),
    detalhes: `${comprimento} caracteres de um alfabeto de ${alfabeto.length}, com pelo menos um de cada classe (${classes.map((c) => c.nome).join(", ")})`,
  };
}

// ------------------------------------------------------- força e quebra

export function classificar(bits: number): string {
  if (bits < 40) return "fraca";
  if (bits < 50) return "razoável";
  if (bits < 65) return "forte";
  if (bits < 90) return "muito forte";
  return "excelente";
}

export interface CenarioQuebra {
  nome: string;
  tentativasPorSegundo: number;
  descricao: string;
}

/** Ritmos de referência, ordens de grandeza honestas, não promessas. */
export const CENARIOS: CenarioQuebra[] = [
  { nome: "online, com limite", tentativasPorSegundo: 100, descricao: "site que trava após erros (100 tentativas/s já é generoso)" },
  { nome: "offline, hash lento", tentativasPorSegundo: 1e4, descricao: "bcrypt/argon2 bem configurado, vazou o banco (10 mil/s)" },
  { nome: "offline, hash rápido", tentativasPorSegundo: 1e10, descricao: "MD5/SHA sem sal numa placa de vídeo forte (10 bilhões/s)" },
];

/** Tempo médio de quebra: metade do espaço de busca, em segundos. */
export function tempoMedioQuebraSegundos(bits: number, tentativasPorSegundo: number): number {
  return 2 ** (bits - 1) / tentativasPorSegundo;
}

export function formatarDuracao(segundos: number): string {
  if (!Number.isFinite(segundos)) return "tempo demais para contar";
  if (segundos < 1) return "menos de 1 segundo";
  const unidades: [number, string, string][] = [
    [60, "segundo", "segundos"],
    [60, "minuto", "minutos"],
    [24, "hora", "horas"],
    [365.25, "dia", "dias"],
    [1000, "ano", "anos"],
    [1000, "mil anos", "mil anos"],
    [1000, "milhão de anos", "milhões de anos"],
    [1000, "bilhão de anos", "bilhões de anos"],
  ];
  let valor = segundos;
  for (const [fator, singular, plural] of unidades) {
    if (valor < fator) {
      const exibido = valor < 10 ? valor.toFixed(1).replace(".", ",") : String(Math.round(valor));
      return `${exibido} ${valor < 1.5 ? singular : plural}`;
    }
    valor /= fator;
  }
  if (valor < 1000) {
    const exibido = valor < 10 ? valor.toFixed(1).replace(".", ",") : String(Math.round(valor));
    return `${exibido} ${valor < 1.5 ? "trilhão de anos" : "trilhões de anos"}`;
  }
  return `${valor.toExponential(1).replace(".", ",")} trilhões de anos`;
}

export interface EstimativaQuebra extends CenarioQuebra {
  segundos: number;
  texto: string;
}

export function estimarQuebra(bits: number): EstimativaQuebra[] {
  return CENARIOS.map((cenario) => {
    const segundos = tempoMedioQuebraSegundos(bits, cenario.tentativasPorSegundo);
    return { ...cenario, segundos, texto: formatarDuracao(segundos) };
  });
}

// -------------------------------------------------------------- análise

export interface Analise {
  comprimento: number;
  classesPresentes: string[];
  entropiaTetoBits: number; // teto se fosse sorteada ao acaso desse alfabeto
  forcaTeto: string;
  avisos: string[];
  quebraHashRapido: string;
}

/**
 * Analisa uma senha digitada pela pessoa. Não guarda, não registra,
 * não envia: recebe a string, devolve a análise e esquece.
 * A entropia aqui é um TETO (supõe sorteio uniforme); senha escolhida
 * por humano costuma valer bem menos, e os avisos dizem por quê.
 */
export function analisarSenha(senha: string): Analise {
  if (typeof senha !== "string" || senha.length === 0) {
    throw new ErroDeUso("informe uma senha para analisar");
  }
  if (senha.length > 512) throw new ErroDeUso("senha longa demais para analisar (máx. 512)");
  const presentes: string[] = [];
  let alfabeto = 0;
  for (const [nome, caracteres] of Object.entries(CLASSES)) {
    if ([...senha].some((c) => caracteres.includes(c))) {
      presentes.push(nome);
      alfabeto += caracteres.length;
    }
  }
  const outros = [...senha].filter((c) => !Object.values(CLASSES).join("").includes(c));
  if (outros.length > 0) {
    presentes.push("outros (acentos, espaço…)");
    alfabeto += 20;
  }
  const teto = senha.length * Math.log2(Math.max(alfabeto, 2));
  const avisos: string[] = [];
  if (senha.length < 12) avisos.push("curta: menos de 12 caracteres");
  if (presentes.length === 1) avisos.push("uma classe só de caracteres");
  if (/^\d+$/.test(senha)) avisos.push("só dígitos: espaço de busca pequeno");
  if (/(.)\1\1/.test(senha)) avisos.push("caractere repetido três ou mais vezes seguidas");
  const minuscula = senha.toLowerCase();
  const sequencias = ["0123456789", "abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
  for (const seq of sequencias) {
    for (let i = 0; i + 4 <= seq.length; i++) {
      if (minuscula.includes(seq.slice(i, i + 4))) {
        avisos.push(`sequência previsível de teclado/alfabeto (“${seq.slice(i, i + 4)}”)`);
        i = seq.length;
        break;
      }
    }
  }
  const palavrasAchadas = PALAVRAS.filter((p) => p.length >= 5 && minuscula.includes(p));
  if (palavrasAchadas.length > 0 && !/[-._/+]/.test(senha)) {
    avisos.push(`contém palavra(s) comum(ns) sem separador: ${palavrasAchadas.slice(0, 3).join(", ")}`);
  }
  if (/(19|20)\d{2}/.test(senha)) avisos.push("parece conter um ano — datas são os primeiros palpites");
  if (avisos.length === 0) avisos.push("nenhum padrão óbvio encontrado (isso não prova que é forte)");
  return {
    comprimento: senha.length,
    classesPresentes: presentes,
    entropiaTetoBits: teto,
    forcaTeto: classificar(teto),
    avisos,
    quebraHashRapido: formatarDuracao(tempoMedioQuebraSegundos(teto, 1e10)),
  };
}

export function formatarBits(bits: number): string {
  return bits.toFixed(1).replace(".", ",") + " bits";
}
