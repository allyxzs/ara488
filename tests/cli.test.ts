import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { test } from "node:test";
import { demo } from "../src/main.ts";

const RAIZ = new URL("..", import.meta.url).pathname;

function rodar(args: string[], entrada?: string) {
  return spawnSync("./bin/ara488", args, { cwd: RAIZ, encoding: "utf-8", input: entrada });
}

test("demo é determinística e avisa que é exemplo", () => {
  assert.equal(demo(), demo());
  const saida = execFileSync("./bin/ara488", ["demo"], { cwd: RAIZ, encoding: "utf-8" });
  assert.equal(saida, demo());
  assert.ok(saida.includes("EXEMPLO"));
  assert.ok(saida.includes("Nunca use como senha"));
});

test("frase pela CLI gera frase válida com entropia", () => {
  const r = rodar(["frase", "--palavras", "7"]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /^([a-z]+-){7}\d{2}\n/);
  assert.ok(r.stdout.includes("62,6 bits"));
});

test("senha pela CLI em JSON", () => {
  const r = rodar(["senha", "--comprimento", "16", "--json"]);
  assert.equal(r.status, 0);
  const dados = JSON.parse(r.stdout) as { valor: string; entropiaBits: number }[];
  assert.equal(dados[0].valor.length, 16);
  assert.ok(dados[0].entropiaBits > 100);
});

test("analisar lê da entrada padrão", () => {
  const r = rodar(["analisar"], "abc12345\n");
  assert.equal(r.status, 0);
  assert.ok(r.stdout.includes("8 caracteres"));
  assert.ok(!r.stdout.includes("abc12345"));
});

test("grafico emite SVG determinístico", () => {
  const a = execFileSync("./bin/ara488", ["grafico"], { cwd: RAIZ, encoding: "utf-8" });
  const b = execFileSync("./bin/ara488", ["grafico"], { cwd: RAIZ, encoding: "utf-8" });
  assert.equal(a, b);
  assert.match(a, /^<svg /);
});

test("help e --version", () => {
  const ajuda = rodar(["help"]);
  assert.equal(ajuda.status, 0);
  assert.ok(ajuda.stdout.includes("127.0.0.1:4880"));
  const versao = rodar(["--version"]);
  assert.equal(versao.stdout.trim(), "ara488 1.0.0");
});

test("erros de uso saem com código 2", () => {
  assert.equal(rodar(["inventado"]).status, 2);
  assert.equal(rodar(["frase", "--palavras", "99"]).status, 2);
  assert.equal(rodar(["senha", "--comprimento", "4"]).status, 2);
  assert.equal(rodar(["frase", "--bandeira-falsa"]).status, 2);
});
