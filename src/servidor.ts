// Servidor local do ARA 488 Roleta.
// Escuta SOMENTE em 127.0.0.1 (nunca 0.0.0.0), não registra senhas
// em log nenhum e responde com Cache-Control: no-store.

import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { analisarSenha, ErroDeUso, estimarQuebra, gerarFrase, gerarSenha } from "./core.ts";
import { PALAVRAS } from "./palavras.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA_PADRAO = 4880;
export const ENDERECO = "127.0.0.1";

function responderJson(res: ServerResponse, status: number, corpo: unknown): void {
  const texto = JSON.stringify(corpo);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(texto);
}

async function lerCorpoJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const partes: Buffer[] = [];
  let tamanho = 0;
  for await (const parte of req) {
    tamanho += (parte as Buffer).length;
    if (tamanho > 16384) throw new ErroDeUso("corpo grande demais (máx. 16 KB)");
    partes.push(parte as Buffer);
  }
  const texto = Buffer.concat(partes).toString("utf-8").trim();
  if (!texto) return {};
  let dados: unknown;
  try {
    dados = JSON.parse(texto);
  } catch {
    throw new ErroDeUso("JSON inválido no corpo da requisição");
  }
  if (typeof dados !== "object" || dados === null || Array.isArray(dados)) {
    throw new ErroDeUso("o corpo deve ser um objeto JSON");
  }
  return dados as Record<string, unknown>;
}

function numeroOpcional(dados: Record<string, unknown>, campo: string): number | undefined {
  const valor = dados[campo];
  if (valor === undefined) return undefined;
  if (typeof valor !== "number") throw new ErroDeUso(`campo "${campo}" deve ser número`);
  return valor;
}

function booleanoOpcional(dados: Record<string, unknown>, campo: string): boolean | undefined {
  const valor = dados[campo];
  if (valor === undefined) return undefined;
  if (typeof valor !== "boolean") throw new ErroDeUso(`campo "${campo}" deve ser true ou false`);
  return valor;
}

function textoOpcional(dados: Record<string, unknown>, campo: string): string | undefined {
  const valor = dados[campo];
  if (valor === undefined) return undefined;
  if (typeof valor !== "string") throw new ErroDeUso(`campo "${campo}" deve ser texto`);
  return valor;
}

async function tratar(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? "/", `http://${ENDERECO}`);
  const caminho = url.pathname;
  const metodo = req.method ?? "GET";
  try {
    if (caminho === "/") {
      if (metodo !== "GET") return responderJson(res, 405, { erro: "método não permitido aqui; use GET" });
      res.writeHead(200, {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
        "content-security-policy": "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'",
        "referrer-policy": "no-referrer",
      });
      res.end(paginaHtml());
      return;
    }
    if (caminho === "/api/saude") {
      if (metodo !== "GET") return responderJson(res, 405, { erro: "método não permitido aqui; use GET" });
      return responderJson(res, 200, { ok: true, agente: "ARA 488 Roleta", endereco: ENDERECO, porta: PORTA_PADRAO });
    }
    if (caminho === "/api/palavras") {
      if (metodo !== "GET") return responderJson(res, 405, { erro: "método não permitido aqui; use GET" });
      // A lista é pública por desenho; expô-la não enfraquece nada.
      return responderJson(res, 200, { total: PALAVRAS.length, bitsPorPalavra: Math.log2(PALAVRAS.length), palavras: PALAVRAS });
    }
    if (caminho === "/api/gerar") {
      if (metodo !== "POST") return responderJson(res, 405, { erro: "método não permitido aqui; use POST" });
      const dados = await lerCorpoJson(req);
      const modo = textoOpcional(dados, "modo") ?? "frase";
      let resultado;
      if (modo === "frase") {
        resultado = gerarFrase({
          palavras: numeroOpcional(dados, "palavras"),
          separador: textoOpcional(dados, "separador"),
          numero: booleanoOpcional(dados, "numero"),
          maiuscula: booleanoOpcional(dados, "maiuscula"),
        });
      } else if (modo === "senha") {
        resultado = gerarSenha({
          comprimento: numeroOpcional(dados, "comprimento"),
          minusculas: booleanoOpcional(dados, "minusculas"),
          maiusculas: booleanoOpcional(dados, "maiusculas"),
          digitos: booleanoOpcional(dados, "digitos"),
          simbolos: booleanoOpcional(dados, "simbolos"),
          semAmbiguos: booleanoOpcional(dados, "semAmbiguos"),
        });
      } else {
        throw new ErroDeUso('modo deve ser "frase" ou "senha"');
      }
      return responderJson(res, 200, { modo, ...resultado, quebra: estimarQuebra(resultado.entropiaBits) });
    }
    if (caminho === "/api/analisar") {
      if (metodo !== "POST") return responderJson(res, 405, { erro: "método não permitido aqui; use POST" });
      const dados = await lerCorpoJson(req);
      const senha = textoOpcional(dados, "senha");
      if (senha === undefined) throw new ErroDeUso('campo "senha" é obrigatório');
      return responderJson(res, 200, analisarSenha(senha));
    }
    return responderJson(res, 404, { erro: `rota não encontrada: ${caminho}` });
  } catch (erro) {
    if (erro instanceof ErroDeUso) return responderJson(res, 400, { erro: erro.message });
    return responderJson(res, 500, { erro: "erro interno inesperado" });
  }
}

export function criarServidor(): Server {
  return createServer((req, res) => {
    void tratar(req, res);
  });
}

export function servir(porta: number = PORTA_PADRAO): Promise<Server> {
  const servidor = criarServidor();
  return new Promise((resolve, reject) => {
    servidor.once("error", reject);
    servidor.listen(porta, ENDERECO, () => resolve(servidor));
  });
}
