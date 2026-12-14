import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { Server } from "node:http";
import { criarServidor, ENDERECO } from "../src/servidor.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, ENDERECO, resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  assert.equal(endereco.address, "127.0.0.1");
  base = `http://127.0.0.1:${endereco.port}`;
});

after(() => { servidor.closeAllConnections(); servidor.close(); });

test("GET / serve a barraca com a roleta e sem recursos externos", async () => {
  const resposta = await fetch(base + "/");
  assert.equal(resposta.status, 200);
  assert.equal(resposta.headers.get("cache-control"), "no-store");
  const html = await resposta.text();
  assert.ok(html.includes("ARA 488"));
  assert.ok(html.includes("roleta"));
  assert.doesNotMatch(html, /https?:\/\/(?!127\.0\.0\.1)/);
});

test("GET /api/saude", async () => {
  const resposta = await fetch(base + "/api/saude");
  assert.equal(resposta.status, 200);
  const dados = (await resposta.json()) as { ok: boolean; porta: number };
  assert.equal(dados.ok, true);
  assert.equal(dados.porta, 4880);
});

test("POST /api/gerar frase devolve valor, entropia e quebra", async () => {
  const resposta = await fetch(base + "/api/gerar", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ modo: "frase", palavras: 6 }),
  });
  assert.equal(resposta.status, 200);
  const dados = (await resposta.json()) as {
    valor: string; entropiaBits: number; forca: string; quebra: unknown[];
  };
  assert.match(dados.valor, /^([a-z]+-){6}\d{2}$/);
  assert.ok(Math.abs(dados.entropiaBits - 54.643856189774724) < 1e-9);
  assert.equal(dados.quebra.length, 3);
});

test("POST /api/gerar senha respeita comprimento e classes", async () => {
  const resposta = await fetch(base + "/api/gerar", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ modo: "senha", comprimento: 20, simbolos: false }),
  });
  assert.equal(resposta.status, 200);
  const dados = (await resposta.json()) as { valor: string };
  assert.equal(dados.valor.length, 20);
  assert.doesNotMatch(dados.valor, /[!@#$%&*+\-_=<>?~]/);
});

test("POST /api/analisar não devolve a senha analisada", async () => {
  const resposta = await fetch(base + "/api/analisar", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ senha: "abc12345" }),
  });
  assert.equal(resposta.status, 200);
  const texto = await resposta.text();
  assert.ok(!texto.includes("abc12345"));
  const dados = JSON.parse(texto) as { comprimento: number };
  assert.equal(dados.comprimento, 8);
});

test("GET /api/palavras expõe a lista pública de 256", async () => {
  const resposta = await fetch(base + "/api/palavras");
  assert.equal(resposta.status, 200);
  const dados = (await resposta.json()) as { total: number; bitsPorPalavra: number };
  assert.equal(dados.total, 256);
  assert.equal(dados.bitsPorPalavra, 8);
});

test("erros: 400 em parâmetro inválido e JSON quebrado", async () => {
  const invalido = await fetch(base + "/api/gerar", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ modo: "frase", palavras: 99 }),
  });
  assert.equal(invalido.status, 400);
  const quebrado = await fetch(base + "/api/gerar", { method: "POST", body: "{não é json" });
  assert.equal(quebrado.status, 400);
  const modoRuim = await fetch(base + "/api/gerar", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ modo: "dado" }),
  });
  assert.equal(modoRuim.status, 400);
  const semSenha = await fetch(base + "/api/analisar", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({}),
  });
  assert.equal(semSenha.status, 400);
});

test("erros: 404 em rota desconhecida e 405 em método errado", async () => {
  assert.equal((await fetch(base + "/nada")).status, 404);
  assert.equal((await fetch(base + "/api/gerar")).status, 405);
  assert.equal((await fetch(base + "/", { method: "POST" })).status, 405);
  assert.equal((await fetch(base + "/api/saude", { method: "DELETE" })).status, 405);
});
