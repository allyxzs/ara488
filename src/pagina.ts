// Página da barraca: roleta de quermesse com fichas de papelão.
// Tudo desenhado à mão em CSS/SVG, fontes do sistema, zero CDN —
// funciona offline, como convém a uma ferramenta que gera senhas.

export function paginaHtml(): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 488 Roleta — Gerador de Senhas</title>
<style>
  * { box-sizing: border-box; }
  body { margin:0; font-family: "Segoe UI", system-ui, -apple-system, sans-serif; color:#4a2c1a;
         background: #f7ead2 radial-gradient(circle at 20% 0%, #fdf3dd 0, #f7ead2 55%); min-height:100vh; }
  /* toldo listrado da barraca */
  .toldo { height:54px; background: repeating-linear-gradient(90deg,#b03a2e 0 46px,#fdf6e3 46px 92px);
           border-bottom:6px solid #922b21; position:relative; }
  .toldo::after { content:""; position:absolute; left:0; right:0; bottom:-17px; height:18px;
    background: radial-gradient(circle at 23px -4px, transparent 21px, #b03a2e 22px); background-size:46px 18px; }
  /* bandeirinhas de festa junina */
  .bandeirinhas { display:flex; justify-content:center; gap:6px; padding:26px 10px 0; overflow:hidden; }
  .bandeirinhas i { width:26px; height:32px; flex:0 0 auto; clip-path: polygon(0 0,100% 0,100% 72%,50% 100%,0 72%); }
  header { text-align:center; padding:6px 16px 0; }
  h1 { font-family: Georgia, "Times New Roman", serif; font-size:42px; margin:4px 0 2px; color:#7b241c; letter-spacing:.5px; }
  h1 .num { color:#b7950b; }
  .slogan { font-family: Georgia, serif; font-style:italic; font-size:17px; color:#8a5a36; margin:0 0 4px; }
  .privado { display:inline-block; background:#1e8449; color:#fdf6e3; font-size:12.5px; font-weight:700;
             padding:3px 12px; border-radius:999px; letter-spacing:.4px; }
  main { max-width:1060px; margin:18px auto 40px; padding:0 16px; display:grid; grid-template-columns: 380px 1fr; gap:22px; }
  @media (max-width:860px){ main{grid-template-columns:1fr;} }
  /* a roleta */
  .palco { background:#fffaf0; border:3px solid #a0402a; border-radius:18px; padding:18px; text-align:center;
           box-shadow: 0 6px 0 #a0402a33; }
  .roleta-wrap { position:relative; width:300px; height:300px; margin:6px auto 10px; }
  .ponteiro { position:absolute; top:-8px; left:50%; transform:translateX(-50%); z-index:3;
              width:0; height:0; border-left:14px solid transparent; border-right:14px solid transparent;
              border-top:26px solid #7b241c; filter: drop-shadow(0 2px 2px #0004); }
  #roleta { width:300px; height:300px; border-radius:50%; border:10px solid #7b4a21;
            box-shadow: inset 0 0 0 4px #fdf6e3, 0 8px 18px #7b4a2144;
            background: conic-gradient(#c0392b 0 30deg,#f4d03f 30deg 60deg,#229954 60deg 90deg,#2471a3 90deg 120deg,
                        #ca6f1e 120deg 150deg,#8e44ad 150deg 180deg,#c0392b 180deg 210deg,#f4d03f 210deg 240deg,
                        #229954 240deg 270deg,#2471a3 270deg 300deg,#ca6f1e 300deg 330deg,#8e44ad 330deg 360deg);
            transition: transform 2.6s cubic-bezier(.12,.8,.08,1); position:relative; }
  #roleta::after { content:"ARA\\A 488"; white-space:pre; position:absolute; inset:0; margin:auto; width:104px; height:104px;
            background:#fdf6e3; border:5px solid #7b4a21; border-radius:50%; display:flex; align-items:center; justify-content:center;
            text-align:center; font-family:Georgia,serif; font-weight:bold; font-size:21px; line-height:1.15; color:#7b241c; }
  .pregos { position:absolute; inset:6px; border-radius:50%; pointer-events:none; }
  button.girar { font-family:Georgia,serif; font-size:21px; font-weight:bold; color:#fdf6e3; background:#b03a2e;
            border:3px solid #7b241c; border-bottom-width:6px; border-radius:14px; padding:12px 34px; cursor:pointer; }
  button.girar:hover { background:#c0392b; } button.girar:active { transform:translateY(2px); border-bottom-width:3px; }
  button.girar:disabled { opacity:.55; cursor:wait; }
  .dica { font-size:13px; color:#8a5a36; margin:10px 4px 0; }
  /* fichas de papelão */
  .fichas { display:flex; flex-wrap:wrap; gap:10px; justify-content:center; min-height:64px; align-content:center; }
  .ficha { background:linear-gradient(180deg,#e8c98f,#dcb26e); border:2px dashed #a67c3d; border-radius:8px;
           padding:12px 16px; font-family:"Courier New",monospace; font-weight:bold; font-size:19px; color:#5d3a12;
           box-shadow:0 3px 0 #a67c3d66; transform:rotate(-1.2deg); animation: cair .45s ease both; }
  .ficha:nth-child(even){ transform:rotate(1.4deg); }
  .ficha.numero { background:linear-gradient(180deg,#f9e79f,#f4d03f); border-color:#b7950b; }
  @keyframes cair { from { opacity:0; transform:translateY(-18px) rotate(6deg);} to { opacity:1; } }
  .resultado { background:#fffaf0; border:3px solid #a0402a; border-radius:18px; padding:18px; box-shadow:0 6px 0 #a0402a33; }
  .senha { font-family:"Courier New",monospace; font-size:22px; font-weight:bold; word-break:break-all; text-align:center;
           background:#fdf6e3; border:2px solid #d9b878; border-radius:10px; padding:14px; margin:14px 0 8px; min-height:58px; }
  .acoes { display:flex; gap:10px; justify-content:center; flex-wrap:wrap; }
  .acoes button { font-size:15px; font-weight:700; padding:9px 18px; border-radius:10px; cursor:pointer;
                  border:2px solid #7b4a21; background:#fdf6e3; color:#7b4a21; }
  .acoes button:hover { background:#f9ecca; }
  .medidor { margin:16px 0 4px; }
  .medidor .trilho { height:16px; background:#eadfc6; border:2px solid #c9a86a; border-radius:999px; overflow:hidden; }
  .medidor .preenchimento { height:100%; width:0; border-radius:999px; transition:width .7s ease, background .7s ease; }
  .medidor p { margin:6px 2px 0; font-size:14.5px; }
  table.quebra { width:100%; border-collapse:collapse; margin-top:12px; font-size:14px; }
  table.quebra th, table.quebra td { text-align:left; padding:7px 8px; border-bottom:1px dashed #d9b878; }
  table.quebra th { font-family:Georgia,serif; color:#7b241c; }
  /* bilhetes de opção */
  .bilhetes { display:grid; grid-template-columns:1fr 1fr; gap:22px; max-width:1060px; margin:0 auto; padding:0 16px; }
  @media (max-width:860px){ .bilhetes{grid-template-columns:1fr;} }
  .bilhete { background:#fffdf4; border:2px dashed #b7950b; border-radius:6px; padding:16px 18px; position:relative; }
  .bilhete h2 { font-family:Georgia,serif; margin:0 0 10px; font-size:20px; color:#7b241c; }
  .bilhete label { display:block; font-size:14.5px; margin:9px 0; }
  .bilhete input[type=range]{ width:100%; accent-color:#b03a2e; }
  .bilhete select, .bilhete input[type=text], .bilhete input[type=password] {
    font-size:15px; padding:8px 10px; border:2px solid #c9a86a; border-radius:8px; background:#fdf6e3; color:#4a2c1a; }
  .bilhete input[type=text], .bilhete input[type=password]{ width:100%; font-family:"Courier New",monospace; }
  .modo { display:flex; gap:0; margin-bottom:12px; }
  .modo button { flex:1; font-family:Georgia,serif; font-size:16px; font-weight:bold; padding:10px; cursor:pointer;
                 background:#f3e2ba; color:#8a5a36; border:2px solid #b7950b; }
  .modo button:first-child{ border-radius:10px 0 0 10px; } .modo button:last-child{ border-radius:0 10px 10px 0; border-left:none; }
  .modo button.ativo { background:#b03a2e; color:#fdf6e3; border-color:#7b241c; }
  .oculto { display:none; }
  .erro { color:#922b21; font-weight:700; min-height:20px; }
  footer { text-align:center; font-size:13.5px; color:#8a5a36; padding:26px 16px 34px; max-width:820px; margin:0 auto; }
  .analise-resultado { font-size:14.5px; margin-top:10px; }
  .analise-resultado li { margin:3px 0; }
</style>
</head>
<body>
<div class="toldo"></div>
<div class="bandeirinhas" id="bandeirinhas" aria-hidden="true"></div>
<header>
  <h1><span class="num">ARA 488</span> Roleta</h1>
  <p class="slogan">Gire a roleta da quermesse, saia com uma senha que só você conhece.</p>
  <span class="privado">100% local · nada sai desta máquina · nada fica registrado</span>
</header>

<main>
  <section class="palco" aria-label="Roleta">
    <div class="roleta-wrap">
      <div class="ponteiro"></div>
      <div id="roleta" role="img" aria-label="Roleta colorida de quermesse"></div>
    </div>
    <button class="girar" id="girar">🎡 Girar a roleta</button>
    <p class="dica">O giro é festa; quem sorteia de verdade é o gerador criptográfico do sistema
    (<code>crypto.randomInt</code>). A animação não influencia o resultado.</p>
  </section>

  <section class="resultado" aria-label="Resultado">
    <div class="fichas" id="fichas"><span class="dica">Suas fichas aparecem aqui depois do giro.</span></div>
    <div class="senha" id="senha">—</div>
    <div class="acoes">
      <button id="copiar">Copiar</button>
      <button id="limpar">Limpar da tela</button>
    </div>
    <p class="erro" id="erro" role="alert"></p>
    <div class="medidor">
      <div class="trilho"><div class="preenchimento" id="preenchimento"></div></div>
      <p id="entropia">Entropia: —</p>
    </div>
    <table class="quebra" id="quebra" aria-label="Tempo estimado de quebra"></table>
  </section>
</main>

<div class="bilhetes">
  <section class="bilhete" aria-label="Opções de geração">
    <h2>🎟️ Bilhete de opções</h2>
    <div class="modo" role="tablist">
      <button id="modo-frase" class="ativo">Frase-senha</button>
      <button id="modo-senha">Senha de caracteres</button>
    </div>
    <div id="opcoes-frase">
      <label>Palavras: <strong id="n-palavras">6</strong> (lista pública de 256 palavras em português, 8 bits cada)
        <input type="range" id="palavras" min="3" max="12" value="6"></label>
      <label>Separador
        <select id="separador"><option value="-">hífen (-)</option><option value=".">ponto (.)</option>
        <option value="_">sublinhado (_)</option><option value=" ">espaço</option><option value="/">barra (/)</option>
        <option value="+">mais (+)</option></select></label>
      <label><input type="checkbox" id="numero" checked> número de 00–99 no fim (+6,6 bits)</label>
      <label><input type="checkbox" id="maiuscula"> primeira palavra com maiúscula (não soma entropia)</label>
    </div>
    <div id="opcoes-senha" class="oculto">
      <label>Comprimento: <strong id="n-comprimento">16</strong>
        <input type="range" id="comprimento" min="8" max="64" value="16"></label>
      <label><input type="checkbox" id="minusculas" checked> minúsculas (a–z)</label>
      <label><input type="checkbox" id="maiusculas" checked> maiúsculas (A–Z)</label>
      <label><input type="checkbox" id="digitos" checked> dígitos (0–9)</label>
      <label><input type="checkbox" id="simbolos" checked> símbolos (!@#$…)</label>
      <label><input type="checkbox" id="semAmbiguos"> sem caracteres ambíguos (0/O, 1/l/I…)</label>
    </div>
  </section>

  <section class="bilhete" aria-label="Analisar uma senha">
    <h2>🔎 Conferir uma senha sua</h2>
    <p style="font-size:14.5px;margin:0 0 10px">A análise roda nesta máquina e não guarda nada.
    A entropia mostrada é um <em>teto</em>: supõe sorteio uniforme, e senha inventada por humano vale menos.</p>
    <label>Senha para analisar
      <input type="password" id="analise-entrada" autocomplete="off" placeholder="digite aqui (não sai da máquina)"></label>
    <div class="acoes" style="justify-content:flex-start;margin-top:10px">
      <button id="analisar">Analisar</button>
      <button id="mostrar-analise">Mostrar/ocultar</button>
    </div>
    <div class="analise-resultado" id="analise-resultado"></div>
  </section>
</div>

<footer>
  ARA 488 Roleta roda só em <code>127.0.0.1:4880</code>, sem rede externa, sem histórico e sem registro:
  feche a aba e a senha some. Guarde o resultado num gerenciador de senhas — a roleta não lembra de nada por você.
  Frases de 7+ palavras ou senhas de 16+ caracteres são o alvo para contas importantes.
</footer>

<script>
"use strict";
const cores = ["#c0392b","#f4d03f","#229954","#2471a3","#ca6f1e","#8e44ad"];
const bandeiras = document.getElementById("bandeirinhas");
for (let i = 0; i < 36; i++) {
  const b = document.createElement("i");
  b.style.background = cores[i % cores.length];
  b.style.transform = "rotate(" + ((i % 5) - 2) * 2 + "deg) translateY(" + Math.abs((i % 7) - 3) * 2 + "px)";
  bandeiras.appendChild(b);
}
let modo = "frase";
let giroAtual = 0;
let ultimoValor = "";
const $ = (id) => document.getElementById(id);
function trocarModo(novo) {
  modo = novo;
  $("modo-frase").classList.toggle("ativo", modo === "frase");
  $("modo-senha").classList.toggle("ativo", modo === "senha");
  $("opcoes-frase").classList.toggle("oculto", modo !== "frase");
  $("opcoes-senha").classList.toggle("oculto", modo !== "senha");
}
$("modo-frase").onclick = () => trocarModo("frase");
$("modo-senha").onclick = () => trocarModo("senha");
$("palavras").oninput = (e) => { $("n-palavras").textContent = e.target.value; };
$("comprimento").oninput = (e) => { $("n-comprimento").textContent = e.target.value; };

function corDaForca(bits) {
  if (bits < 40) return "#c0392b";
  if (bits < 50) return "#e67e22";
  if (bits < 65) return "#b7950b";
  return "#1e8449";
}
function mostrarFichas(valor, separador) {
  const caixa = $("fichas");
  caixa.innerHTML = "";
  const partes = separador ? valor.split(separador).filter(Boolean) : [valor];
  partes.forEach((parte, i) => {
    const ficha = document.createElement("span");
    ficha.className = "ficha" + (/^\\d+$/.test(parte) ? " numero" : "");
    ficha.textContent = parte;
    ficha.style.animationDelay = (i * 0.12) + "s";
    caixa.appendChild(ficha);
  });
}
async function girar() {
  const botao = $("girar");
  botao.disabled = true;
  $("erro").textContent = "";
  giroAtual += 1440 + Math.floor(Math.random() * 360);
  $("roleta").style.transform = "rotate(" + giroAtual + "deg)";
  const corpo = modo === "frase"
    ? { modo, palavras: Number($("palavras").value), separador: $("separador").value,
        numero: $("numero").checked, maiuscula: $("maiuscula").checked }
    : { modo, comprimento: Number($("comprimento").value), minusculas: $("minusculas").checked,
        maiusculas: $("maiusculas").checked, digitos: $("digitos").checked,
        simbolos: $("simbolos").checked, semAmbiguos: $("semAmbiguos").checked };
  try {
    const resposta = await fetch("/api/gerar", { method: "POST",
      headers: { "content-type": "application/json" }, body: JSON.stringify(corpo) });
    const dados = await resposta.json();
    if (!resposta.ok) throw new Error(dados.erro || "erro ao gerar");
    ultimoValor = dados.valor;
    $("senha").textContent = dados.valor;
    mostrarFichas(dados.valor, modo === "frase" ? corpo.separador : null);
    const barra = $("preenchimento");
    barra.style.width = Math.min(100, dados.entropiaBits) + "%";
    barra.style.background = corDaForca(dados.entropiaBits);
    $("entropia").textContent = "Entropia: " + dados.entropiaBits.toFixed(1).replace(".", ",") +
      " bits — " + dados.forca + ". " + dados.detalhes + ".";
    let html = "<tr><th>Cenário de quebra</th><th>Tempo médio estimado</th></tr>";
    for (const c of dados.quebra) {
      html += "<tr><td>" + c.nome + "<br><small>" + c.descricao + "</small></td><td><strong>" + c.texto + "</strong></td></tr>";
    }
    $("quebra").innerHTML = html;
  } catch (e) {
    $("erro").textContent = e.message;
  } finally {
    setTimeout(() => { botao.disabled = false; }, 900);
  }
}
$("girar").onclick = girar;
$("copiar").onclick = async () => {
  if (!ultimoValor) return;
  try { await navigator.clipboard.writeText(ultimoValor); $("copiar").textContent = "Copiada ✓"; }
  catch { $("erro").textContent = "não consegui copiar; selecione o texto manualmente"; }
  setTimeout(() => { $("copiar").textContent = "Copiar"; }, 1600);
};
$("limpar").onclick = () => {
  ultimoValor = "";
  $("senha").textContent = "—";
  $("fichas").innerHTML = "<span class='dica'>Tela limpa. Nada ficou guardado.</span>";
  $("entropia").textContent = "Entropia: —";
  $("preenchimento").style.width = "0";
  $("quebra").innerHTML = "";
};
$("mostrar-analise").onclick = () => {
  const campo = $("analise-entrada");
  campo.type = campo.type === "password" ? "text" : "password";
};
$("analisar").onclick = async () => {
  const senha = $("analise-entrada").value;
  const caixa = $("analise-resultado");
  try {
    const resposta = await fetch("/api/analisar", { method: "POST",
      headers: { "content-type": "application/json" }, body: JSON.stringify({ senha }) });
    const dados = await resposta.json();
    if (!resposta.ok) throw new Error(dados.erro || "erro ao analisar");
    caixa.innerHTML = "<p><strong>" + dados.comprimento + " caracteres</strong> · classes: " +
      dados.classesPresentes.join(", ") + "<br>Teto de entropia: <strong>" +
      dados.entropiaTetoBits.toFixed(1).replace(".", ",") + " bits (" + dados.forcaTeto + ")</strong>" +
      "<br>Contra hash rápido, no teto: " + dados.quebraHashRapido + ".</p><ul>" +
      dados.avisos.map((a) => "<li>" + a + "</li>").join("") + "</ul>";
  } catch (e) {
    caixa.innerHTML = "<p class='erro'>" + e.message + "</p>";
  }
};
</script>
</body>
</html>
`;
}
