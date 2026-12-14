// Gráfico SVG determinístico: entropia de configurações típicas,
// calculada pelo próprio núcleo. Sem data, sem aleatoriedade —
// o CI confere byte a byte contra assets/grafico.svg.

import { entropiaFrase, entropiaSenha, classesAtivas } from "./core.ts";

interface Barra {
  rotulo: string;
  bits: number;
  cor: string;
}

function barras(): Barra[] {
  const todas = classesAtivas({}).map((c) => c.caracteres.length);
  return [
    { rotulo: "frase · 4 palavras", bits: entropiaFrase(4, false), cor: "#c0392b" },
    { rotulo: "frase · 5 palavras + número", bits: entropiaFrase(5, true), cor: "#d35400" },
    { rotulo: "frase · 6 palavras + número", bits: entropiaFrase(6, true), cor: "#e67e22" },
    { rotulo: "frase · 7 palavras + número", bits: entropiaFrase(7, true), cor: "#229954" },
    { rotulo: "frase · 8 palavras + número", bits: entropiaFrase(8, true), cor: "#1e8449" },
    { rotulo: "senha · 12 caracteres (4 classes)", bits: entropiaSenha(12, todas), cor: "#2471a3" },
    { rotulo: "senha · 16 caracteres (4 classes)", bits: entropiaSenha(16, todas), cor: "#1a5276" },
    { rotulo: "senha · 20 caracteres (4 classes)", bits: entropiaSenha(20, todas), cor: "#154360" },
  ];
}

const fmt = (n: number) => n.toFixed(1).replace(".", ",");

export function gerarGraficoSvg(): string {
  const dados = barras();
  const largura = 820;
  const altura = 460;
  const margemEsq = 250;
  const margemDir = 90;
  const topo = 78;
  const alturaBarra = 30;
  const passo = 42;
  const maxBits = 140;
  const escala = (largura - margemEsq - margemDir) / maxBits;
  const linhas: string[] = [];
  linhas.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}">`);
  linhas.push(`<rect width="${largura}" height="${altura}" fill="#fdf6e3"/>`);
  // toldo listrado da barraca
  for (let x = 0; x < largura; x += 40) {
    linhas.push(`<rect x="${x}" y="0" width="20" height="18" fill="#c0392b"/>`);
  }
  linhas.push(`<text x="30" y="52" font-family="Georgia, serif" font-size="24" font-weight="bold" fill="#5d2a1a">ARA 488 Roleta — entropia por configuração</text>`);
  linhas.push(`<text x="30" y="72" font-family="sans-serif" font-size="13" fill="#7a5a44">Cada palavra da lista de 256 vale 8 bits. Senha: log2 da contagem exata de senhas válidas.</text>`);
  // linhas de referência 50 / 65 bits
  for (const ref of [50, 65]) {
    const x = margemEsq + ref * escala;
    linhas.push(`<line x1="${x.toFixed(1)}" y1="${topo}" x2="${x.toFixed(1)}" y2="${topo + dados.length * passo}" stroke="#b7950b" stroke-width="1.5" stroke-dasharray="5 4"/>`);
    linhas.push(`<text x="${(x + 3).toFixed(1)}" y="${topo - 6}" font-family="sans-serif" font-size="11" fill="#7d6608">${ref} bits</text>`);
  }
  dados.forEach((barra, i) => {
    const y = topo + i * passo;
    const w = barra.bits * escala;
    linhas.push(`<text x="${margemEsq - 10}" y="${y + alturaBarra / 2 + 4}" text-anchor="end" font-family="sans-serif" font-size="13" fill="#4a3226">${barra.rotulo}</text>`);
    linhas.push(`<rect x="${margemEsq}" y="${y}" width="${w.toFixed(1)}" height="${alturaBarra}" rx="4" fill="${barra.cor}"/>`);
    linhas.push(`<text x="${(margemEsq + w + 8).toFixed(1)}" y="${y + alturaBarra / 2 + 4}" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4a3226">${fmt(barra.bits)} bits</text>`);
  });
  const rodape = topo + dados.length * passo + 26;
  linhas.push(`<text x="30" y="${rodape}" font-family="sans-serif" font-size="12" fill="#7a5a44">Referências: 50 bits já resiste bem a hash lento; 65+ bits é o alvo para contas importantes.</text>`);
  linhas.push(`</svg>`);
  return linhas.join("\n") + "\n";
}
