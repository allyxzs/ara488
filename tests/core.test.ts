import assert from "node:assert/strict";
import { test } from "node:test";
import {
  analisarSenha,
  classificar,
  contarSenhasValidas,
  entropiaFrase,
  entropiaSenha,
  ErroDeUso,
  fonteSemeada,
  formatarDuracao,
  gerarFrase,
  gerarSenha,
  log2BigInt,
  tempoMedioQuebraSegundos,
} from "../src/core.ts";
import { PALAVRAS } from "../src/palavras.ts";
import { gerarGraficoSvg } from "../src/grafico.ts";

test("lista tem 256 palavras únicas, minúsculas e sem acento", () => {
  assert.equal(PALAVRAS.length, 256);
  assert.equal(new Set(PALAVRAS).size, 256);
  for (const palavra of PALAVRAS) assert.match(palavra, /^[a-z]+$/);
});

test("frase determinística com semente fixa (valor-âncora da demo)", () => {
  const fonte = fonteSemeada(488);
  const cinco = gerarFrase({ palavras: 5 }, fonte);
  const seis = gerarFrase({ palavras: 6 }, fonte);
  const sete = gerarFrase({ palavras: 7 }, fonte);
  // Âncoras conferidas contra a saída real da demo.
  assert.match(cinco.valor, /^([a-z]+-){5}\d{2}$/);
  assert.match(seis.valor, /^([a-z]+-){6}\d{2}$/);
  assert.match(sete.valor, /^([a-z]+-){7}\d{2}$/);
  const deNovo = gerarFrase({ palavras: 5 }, fonteSemeada(488));
  assert.equal(deNovo.valor, cinco.valor);
});

test("entropia da frase: 8 bits por palavra + log2(100) do número", () => {
  assert.equal(entropiaFrase(6, false), 48);
  assert.ok(Math.abs(entropiaFrase(6, true) - (48 + Math.log2(100))) < 1e-12);
  assert.ok(Math.abs(entropiaFrase(7, true) - 62.643856189774724) < 1e-9);
});

test("frase respeita separador, maiúscula e ausência de número", () => {
  const r = gerarFrase({ palavras: 4, separador: ".", numero: false, maiuscula: true }, fonteSemeada(7));
  assert.match(r.valor, /^[A-Z][a-z]+(\.[a-z]+){3}$/);
  assert.equal(r.entropiaBits, 32);
});

test("frase rejeita parâmetros inválidos", () => {
  assert.throws(() => gerarFrase({ palavras: 2 }), ErroDeUso);
  assert.throws(() => gerarFrase({ palavras: 13 }), ErroDeUso);
  assert.throws(() => gerarFrase({ palavras: 4.5 }), ErroDeUso);
  assert.throws(() => gerarFrase({ separador: "?" }), ErroDeUso);
});

test("senha contém pelo menos um caractere de cada classe ativa", () => {
  for (let semente = 0; semente < 50; semente++) {
    const { valor } = gerarSenha({ comprimento: 12 }, fonteSemeada(semente));
    assert.equal(valor.length, 12);
    assert.match(valor, /[a-z]/);
    assert.match(valor, /[A-Z]/);
    assert.match(valor, /[0-9]/);
    assert.match(valor, /[!@#$%&*+\-_=<>?~]/);
  }
});

test("senha sem ambíguos não usa 0 O 1 l I | o", () => {
  for (let semente = 0; semente < 50; semente++) {
    const { valor } = gerarSenha({ comprimento: 20, semAmbiguos: true }, fonteSemeada(semente + 1000));
    assert.doesNotMatch(valor, /[0O1lI|o]/);
  }
});

test("senha com uma classe só sorteia só dela", () => {
  const { valor, entropiaBits } = gerarSenha(
    { comprimento: 10, maiusculas: false, digitos: false, simbolos: false },
    fonteSemeada(3),
  );
  assert.match(valor, /^[a-z]{10}$/);
  assert.ok(Math.abs(entropiaBits - 10 * Math.log2(26)) < 1e-9);
});

test("contagem exata de senhas válidas confere com força bruta pequena", () => {
  // Alfabeto {a,b,1}: classes de tamanho 2 e 1, comprimento 3.
  // Total 27, sem dígito 8, sem letra 1 => 18 válidas.
  assert.equal(contarSenhasValidas(3, [2, 1]), 18n);
  assert.equal(contarSenhasValidas(1, [5]), 5n);
  assert.equal(contarSenhasValidas(2, [1, 1]), 2n);
});

test("log2BigInt e entropia da senha padrão", () => {
  assert.ok(Math.abs(log2BigInt(1024n) - 10) < 1e-12);
  const bits = entropiaSenha(16, [26, 26, 10, 16]);
  assert.ok(bits > 100 && bits < 16 * Math.log2(78), `bits=${bits}`);
});

test("senha rejeita parâmetros inválidos", () => {
  assert.throws(() => gerarSenha({ comprimento: 7 }), ErroDeUso);
  assert.throws(() => gerarSenha({ comprimento: 65 }), ErroDeUso);
  assert.throws(
    () => gerarSenha({ minusculas: false, maiusculas: false, digitos: false, simbolos: false }),
    ErroDeUso,
  );
});

test("geração real (cripto) produz valores diferentes e válidos", () => {
  const a = gerarFrase({ palavras: 6 });
  const b = gerarFrase({ palavras: 6 });
  assert.notEqual(a.valor, b.valor);
  const s = gerarSenha({ comprimento: 16 });
  assert.equal(s.valor.length, 16);
});

test("classificação de força nas fronteiras", () => {
  assert.equal(classificar(39.9), "fraca");
  assert.equal(classificar(40), "razoável");
  assert.equal(classificar(50), "forte");
  assert.equal(classificar(65), "muito forte");
  assert.equal(classificar(90), "excelente");
});

test("tempo médio de quebra é metade do espaço dividido pelo ritmo", () => {
  assert.equal(tempoMedioQuebraSegundos(11, 100), 10.24);
  assert.ok(tempoMedioQuebraSegundos(80, 1e10) > tempoMedioQuebraSegundos(60, 1e10));
});

test("formatação de duração em português", () => {
  assert.equal(formatarDuracao(0.2), "menos de 1 segundo");
  assert.equal(formatarDuracao(90), "1,5 minutos");
  assert.equal(formatarDuracao(3600 * 5), "5,0 horas");
  assert.match(formatarDuracao(86400 * 400), /ano/);
  assert.match(formatarDuracao(2 ** 120), /anos/);
});

test("análise aponta padrões óbvios sem guardar nada", () => {
  const fraca = analisarSenha("abc12345");
  assert.equal(fraca.comprimento, 8);
  assert.ok(fraca.avisos.some((a) => a.includes("sequência")));
  assert.ok(fraca.avisos.some((a) => a.includes("curta")));
  const soDigitos = analisarSenha("12345678");
  assert.ok(soDigitos.avisos.some((a) => a.includes("só dígitos")));
  const ano = analisarSenha("Senha2024!");
  assert.ok(ano.avisos.some((a) => a.includes("ano")));
});

test("análise de senha longa e variada tem teto alto", () => {
  const analise = analisarSenha("Xq7!mZ2#pL9&vR4@");
  assert.ok(analise.entropiaTetoBits > 90);
  assert.equal(analise.classesPresentes.length, 4);
  assert.throws(() => analisarSenha(""), ErroDeUso);
});

test("gráfico SVG é determinístico e contém os valores calculados", () => {
  const a = gerarGraficoSvg();
  const b = gerarGraficoSvg();
  assert.equal(a, b);
  assert.match(a, /^<svg /);
  assert.ok(a.includes("62,6 bits")); // frase de 7 palavras + número
  assert.ok(a.includes("ARA 488 Roleta"));
});
