// Lista embutida de palavras em português para frases-senha.
// 256 substantivos concretos, sem acento e só com letras minúsculas,
// para digitar em qualquer teclado. 256 = 2^8, logo cada palavra
// sorteada de forma uniforme vale exatamente 8 bits de entropia.
// A lista é pública e conhecida: a segurança está no sorteio
// criptográfico, não no segredo da lista (princípio de Kerckhoffs).

export const PALAVRAS: readonly string[] = [
  // natureza e paisagem
  "rio", "pedra", "montanha", "vale", "lago", "praia", "ilha", "floresta",
  "deserto", "vulcao", "geleira", "cachoeira", "nascente", "corredeira", "penhasco", "caverna",
  "duna", "oasis", "pantano", "cerrado", "caatinga", "mangue", "recife", "campo",
  "prado", "bosque", "selva", "tundra", "savana", "estepe", "fiorde", "planalto",
  // céu e tempo
  "sol", "lua", "estrela", "cometa", "planeta", "eclipse", "aurora", "crepusculo",
  "nuvem", "chuva", "vento", "trovao", "relampago", "neblina", "geada", "orvalho",
  "arcoiris", "tempestade", "brisa", "vendaval", "granizo", "nevasca", "mare", "horizonte",
  // animais
  "onca", "tucano", "arara", "capivara", "tamandua", "preguica", "jacare", "tartaruga",
  "coruja", "falcao", "garca", "beijaflor", "borboleta", "abelha", "formiga", "cigarra",
  "cavalo", "ovelha", "cabra", "porco", "galinha", "pato", "ganso", "peru",
  "lobo", "raposa", "urso", "cervo", "coelho", "esquilo", "castor", "lontra",
  // plantas e comida da feira
  "milho", "mandioca", "abobora", "feijao", "arroz", "trigo", "aveia", "centeio",
  "manga", "banana", "laranja", "limao", "abacaxi", "melancia", "morango", "uva",
  "pera", "maca", "pessego", "ameixa", "figo", "goiaba", "maracuja", "caju",
  "cafe", "cacau", "canela", "cravo", "hortela", "alecrim", "manjericao", "pimenta",
  // casa e objetos
  "janela", "porta", "telhado", "parede", "escada", "varanda", "quintal", "jardim",
  "mesa", "cadeira", "armario", "gaveta", "espelho", "tapete", "cortina", "lamparina",
  "chave", "cadeado", "mochila", "sombrinha", "oculos", "relogio", "telefone", "caderno",
  "lapis", "caneta", "tesoura", "agulha", "botao", "novelo", "tecido", "cesta",
  // cidade e caminho
  "rua", "avenida", "praca", "ponte", "viaduto", "tunel", "esquina", "calcada",
  "mercado", "feira", "padaria", "farmacia", "escola", "biblioteca", "museu", "teatro",
  "estacao", "aeroporto", "rodoviaria", "porto", "farol", "torre", "castelo", "moinho",
  "estrada", "trilha", "atalho", "encruzilhada", "porteira", "cerca", "curral", "celeiro",
  // transporte e ferramentas
  "barco", "canoa", "jangada", "navio", "trem", "bonde", "bicicleta", "carroca",
  "balao", "aviao", "foguete", "submarino", "charrete", "trator", "caminhao", "onibus",
  "martelo", "serrote", "enxada", "pa", "foice", "machado", "alicate", "torques",
  "parafuso", "prego", "porca", "mola", "engrenagem", "polia", "alavanca", "roldana",
  // festa, música e ofícios
  "fogueira", "bandeirinha", "quadrilha", "sanfona", "zabumba", "triangulo", "violao", "pandeiro",
  "flauta", "tambor", "corneta", "apito", "sino", "tamborim", "berimbau", "rabeca",
  "pescador", "ferreiro", "carpinteiro", "padeiro", "costureira", "oleiro", "vaqueiro", "tropeiro",
  "palhaco", "malabarista", "equilibrista", "domador", "vendedor", "feirante", "artesao", "musico",
  // rio, mar e sertão (fecha as 256)
  "jangadeiro", "barranco", "baixio", "remanso", "sertanejo", "caatingueiro", "vaquejada", "reisado",
];

export const BITS_POR_PALAVRA = Math.log2(PALAVRAS.length);
