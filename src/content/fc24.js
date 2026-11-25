/**
 * ─────────────────────────────────────────────────────────────
 *  CONTEÚDO DA EDIÇÃO — EA SPORTS FC™ 24
 *  Todo texto, número e mídia da home vive aqui.
 *  Para lançar outra edição (FC 26, FC 27...), duplique este
 *  arquivo, troque os dados/mídias e aponte o import em
 *  src/content/index.js. Nenhuma animação precisa mudar.
 * ─────────────────────────────────────────────────────────────
 */
const M = '/media';

export const site = {
  edition: 'FC 24',
  name: 'EA SPORTS FC™ 24',
  shortName: 'FC 24',
  logo: `${M}/brand/fc24-logo.webp`,
  logoEA: `${M}/brand/ea-fc.webp`,
  supportUrl: 'https://help.ea.com/br/help-top-issues/?product=fc-24',
  storeUrl: 'https://www.ea.com/pt-br/games/ea-sports-fc',
  author: {
    name: 'Luiz Felipe Föeger Santos',
    linkedin: 'https://www.linkedin.com/in/luiz-foeger',
    instagram: 'https://www.instagram.com/luizfoeger/',
    github: 'https://github.com/luiz-foeger/ea-sports-fc',
  },
};

export const nav = [
  { label: 'O Jogo', href: '#jogo' },
  { label: 'Estilos', href: '#estilos' },
  { label: 'Ídolos', href: '#idolos' },
  { label: 'Modos', href: '#modos' },
  { label: 'EURO 2024', href: '/euro.html', highlight: true },
];

export const hero = {
  eyebrow: 'Já disponível',
  titleLines: ['O JOGO', 'DO MUNDO'],
  description:
    'Vivencie uma autenticidade inigualável com mais de 19.000 atletas licenciados, 700 times, 100 estádios e 30 ligas.',
  primary: { label: 'Comprar edições', href: '#comprar' },
  secondary: { label: 'Assistir gameplay' },
  hint: 'Arraste a bola · Clique para chutar',
  platforms: 'PS5 · PS4 · Xbox Series X|S · Xbox One · Nintendo Switch · PC',
};

export const stats = [
  { value: 19000, suffix: '+', label: 'Atletas licenciados' },
  { value: 700, suffix: '+', label: 'Times' },
  { value: 100, suffix: '+', label: 'Estádios' },
  { value: 30, suffix: '+', label: 'Ligas' },
];

export const reveal = {
  kicker: 'Tecnologia',
  title: 'HYPERMOTIONV',
  text:
    'Dados volumétricos capturados em mais de 180 partidas de alto nível transformados em movimentos reais. Cada drible, arrancada e disputa tem a assinatura de quem joga de verdade.',
  video: `${M}/video/gameplay-intro.mp4`,
  poster: `${M}/video/gameplay-intro-poster.jpg`,
};

export const tech = [
  {
    n: '01',
    title: 'HyperMotionV',
    text: 'Movimentação capturada de partidas reais com tecnologia volumétrica. Animações que reagem ao contexto do jogo, não a roteiros.',
  },
  {
    n: '02',
    title: 'PlayStyles by Opta',
    text: 'Dados da Opta definem habilidades únicas para cada atleta. Jogadores muito além de suas notas gerais.',
  },
  {
    n: '03',
    title: 'Frostbite™ Engine',
    text: 'Nova iluminação, gramados e torcidas ainda mais vivos. Cada estádio com sua própria atmosfera.',
  },
];

export const playstyles = {
  kicker: 'Jogue com estilo',
  title: ['ESTILOS', 'DE JOGO'],
  text:
    'Com a tecnologia Estilos de Jogo, otimizada pela Opta, os jogadores ganham comportamentos realistas e habilidades autênticas. Os Estilos de Jogo+ representam o nível de elite.',
  categories: ['Todos', 'Finalização', 'Passe', 'Defesa', 'Controle', 'Físico', 'Goleiro'],
  items: [
    { id: 'FS', name: 'Finesse Shot', cat: 'Finalização', desc: 'Chutes colocados mais rápidos, com curva e precisão extras.' },
    { id: 'PS', name: 'Power Shot', cat: 'Finalização', desc: 'Chutes potentes mais velozes e precisos.' },
    { id: 'CS', name: 'Chip Shot', cat: 'Finalização', desc: 'Cavadinhas mais precisas e difíceis de defender.' },
    { id: 'DB', name: 'Dead Ball', cat: 'Finalização', desc: 'Bolas paradas com mais curva, efeito e precisão.' },
    { id: 'PH', name: 'Power Header', cat: 'Finalização', desc: 'Cabeçadas com mais força e precisão.' },
    { id: 'IP', name: 'Incisive Pass', cat: 'Passe', desc: 'Passes em profundidade precisos e com efeito.' },
    { id: 'PP', name: 'Pinged Pass', cat: 'Passe', desc: 'Passes rasteiros mais rápidos e firmes.' },
    { id: 'LB', name: 'Long Ball Pass', cat: 'Passe', desc: 'Lançamentos longos mais precisos.' },
    { id: 'TT', name: 'Tiki Taka', cat: 'Passe', desc: 'Toques de primeira precisos, rápidos e sem parar a bola.' },
    { id: 'WP', name: 'Whipped Pass', cat: 'Passe', desc: 'Cruzamentos com curva acentuada e mais velocidade.' },
    { id: 'JK', name: 'Jockey', cat: 'Defesa', desc: 'Marcação lateral mais rápida e firme.' },
    { id: 'BL', name: 'Block', cat: 'Defesa', desc: 'Alcance maior para bloquear chutes e passes.' },
    { id: 'IN', name: 'Intercept', cat: 'Defesa', desc: 'Interceptações com mais alcance e controle.' },
    { id: 'AN', name: 'Anticipate', cat: 'Defesa', desc: 'Desarmes em pé que recuperam a posse com mais frequência.' },
    { id: 'ST', name: 'Slide Tackle', cat: 'Defesa', desc: 'Carrinhos mais eficazes que mantêm a posse.' },
    { id: 'BR', name: 'Bruiser', cat: 'Defesa', desc: 'Mais força nas disputas físicas.' },
    { id: 'TC', name: 'Technical', cat: 'Controle', desc: 'Condução em curvas mais fechadas e rápidas.' },
    { id: 'RP', name: 'Rapid', cat: 'Controle', desc: 'Arrancadas em velocidade com controle de bola.' },
    { id: 'FL', name: 'Flair', cat: 'Controle', desc: 'Passes e chutes de efeito com mais precisão.' },
    { id: 'FT', name: 'First Touch', cat: 'Controle', desc: 'Domínio rápido e preciso no primeiro toque.' },
    { id: 'TR', name: 'Trickster', cat: 'Controle', desc: 'Dribles exclusivos e mais eficazes.' },
    { id: 'PR', name: 'Press Proven', cat: 'Controle', desc: 'Proteção de bola sob pressão.' },
    { id: 'QS', name: 'Quick Step', cat: 'Físico', desc: 'Aceleração explosiva nos primeiros passos.' },
    { id: 'RL', name: 'Relentless', cat: 'Físico', desc: 'Menos cansaço e recuperação mais rápida.' },
    { id: 'TV', name: 'Trivela', cat: 'Físico', desc: 'Passes e chutes de trivela com mais precisão.' },
    { id: 'AC', name: 'Acrobatic', cat: 'Físico', desc: 'Voleios e bicicletas mais precisos.' },
    { id: 'LT', name: 'Long Throw', cat: 'Físico', desc: 'Arremessos laterais mais longos.' },
    { id: 'AE', name: 'Aerial', cat: 'Físico', desc: 'Impulsão e domínio do jogo aéreo.' },
    { id: 'FR', name: 'Far Throw', cat: 'Goleiro', desc: 'Reposições com as mãos mais longas e precisas.' },
    { id: 'FW', name: 'Footwork', cat: 'Goleiro', desc: 'Defesas com os pés mais eficazes.' },
    { id: 'CC', name: 'Cross Claimer', cat: 'Goleiro', desc: 'Saídas em cruzamentos mais seguras.' },
    { id: 'RO', name: 'Rush Out', cat: 'Goleiro', desc: 'Saídas rápidas para fechar o ângulo.' },
    { id: 'FA', name: 'Far Reach', cat: 'Goleiro', desc: 'Mais alcance nas defesas difíceis.' },
    { id: 'QR', name: 'Quick Reflexes', cat: 'Goleiro', desc: 'Reflexos rápidos em chutes de perto.' },
  ],
};

/** Notas aproximadas das cartas base do FC 24. Ajuste livremente. */
export const idols = {
  kicker: 'Ultimate Team',
  title: ['SEUS ÍDOLOS', 'ESTÃO AQUI'],
  text: 'Arraste para girar · Clique na carta em destaque para virar',
  players: [
    {
      name: 'Erling Haaland', short: 'HAALAND', pos: 'ATA', rating: 91,
      club: 'Manchester City', nation: 'Noruega', img: `${M}/players/haaland.webp`, focus: '44% 32%',
      stats: { RIT: 89, FIN: 93, PAS: 66, DRI: 80, DEF: 45, FIS: 88 },
      plus: ['Power Shot', 'Acrobatic'],
    },
    {
      name: 'Vinicius Júnior', short: 'VINI JR.', pos: 'PE', rating: 89,
      club: 'Real Madrid', nation: 'Brasil', img: `${M}/players/vini.webp`, focus: '47% 30%',
      stats: { RIT: 95, FIN: 82, PAS: 78, DRI: 90, DEF: 29, FIS: 68 },
      plus: ['Rapid', 'Trickster'],
    },
    {
      name: 'Jude Bellingham', short: 'BELLINGHAM', pos: 'MEI', rating: 86,
      club: 'Real Madrid', nation: 'Inglaterra', img: `${M}/players/bellingham.webp`, focus: '48% 25%',
      stats: { RIT: 80, FIN: 79, PAS: 83, DRI: 87, DEF: 78, FIS: 83 },
      plus: ['Relentless', 'Intercept'],
    },
    {
      name: 'Son Heung-min', short: 'SON', pos: 'PE', rating: 87,
      club: 'Tottenham', nation: 'Coreia do Sul', img: `${M}/players/son.webp`, focus: '42% 25%',
      stats: { RIT: 87, FIN: 88, PAS: 80, DRI: 84, DEF: 42, FIS: 69 },
      plus: ['Finesse Shot', 'Quick Step'],
    },
    {
      name: 'Erling Haaland', short: 'HAALAND', pos: 'ATA', rating: 97, special: 'TOTY',
      club: 'Manchester City', nation: 'Noruega', img: `${M}/players/haaland-3.webp`, focus: '68% 22%',
      stats: { RIT: 96, FIN: 98, PAS: 80, DRI: 90, DEF: 58, FIS: 95 },
      plus: ['Power Shot', 'Power Header'],
    },
    {
      name: 'Erling Haaland', short: 'HAALAND', pos: 'ATA', rating: 94, special: 'EVO',
      club: 'Manchester City', nation: 'Noruega', img: `${M}/players/haaland-2.webp`, focus: '50% 34%',
      stats: { RIT: 92, FIN: 95, PAS: 72, DRI: 85, DEF: 50, FIS: 92 },
      plus: ['Aerial', 'Bruiser'],
    },
  ],
};

export const marquee = ['ULTIMATE TEAM', 'EVOLUÇÕES', 'MODO CARREIRA', 'CLUBS', 'VOLTA FOOTBALL', 'CROSSPLAY', 'UEFA EURO 2024™'];

export const modes = {
  kicker: 'Modos de jogo',
  title: ['ESCOLHA', 'SEU CAMPO'],
  items: [
    {
      title: 'Ultimate Team',
      tag: 'Evoluções',
      text: 'Monte o time dos sonhos com lendas e estrelas do futebol masculino e feminino jogando juntos. Com as Evoluções, suas cartas favoritas crescem com você.',
      img: `${M}/scenes/ultimate-team.webp`,
      focus: '50% 40%',
    },
    {
      title: 'Carreira',
      tag: 'Visão tática',
      text: 'Conduza seu clube como técnico com a nova Visão Tática, ou viva a trajetória de um jogador rumo ao estrelato.',
      img: `${M}/players/bellingham.webp`,
      focus: '45% 25%',
    },
    {
      title: 'Clubs',
      tag: 'Crossplay',
      text: 'Crie seu Pro, junte-se a amigos e dispute divisões com crossplay entre plataformas da mesma geração.',
      img: `${M}/players/son.webp`,
      focus: '40% 30%',
    },
    {
      title: 'VOLTA',
      tag: 'Futebol de rua',
      text: 'Estilo, habilidade e quadras pelo mundo. O futebol de rua do jeito que ele é: rápido, criativo e sem regras rígidas.',
      img: `${M}/players/vini.webp`,
      focus: '50% 40%',
    },
    {
      title: 'EURO 2024',
      tag: 'Atualização gratuita',
      text: 'As 24 seleções, os 10 estádios oficiais e a jornada até Berlim. Leve seu país à glória europeia.',
      img: `${M}/euro/key-art.webp`,
      focus: '50% 40%',
      href: '/euro.html',
    },
  ],
};

export const euroTeaser = {
  kicker: 'Atualização gratuita',
  title: ['UEFA', 'EURO 2024™'],
  text: 'Ganhe a EURO do seu jeito. 24 seleções, 10 estádios oficiais e um torneio inteiro para escrever sua história.',
  cta: { label: 'Explorar a EURO 2024', href: '/euro.html' },
  logo: `${M}/euro/logo-side.webp`,
};

export const buy = {
  kicker: 'Compre já',
  title: ['GARANTA', 'O SEU'],
  cover: `${M}/brand/cover.webp`,
  editions: [
    {
      id: 'standard',
      name: 'Edição Padrão',
      tagline: 'O jogo completo',
      items: ['Jogo base EA SPORTS FC™ 24', 'Modos Carreira, Clubs, VOLTA e Ultimate Team', 'Atualização gratuita UEFA EURO 2024™', 'Crossplay na mesma geração'],
    },
    {
      id: 'ultimate',
      name: 'Edição Ultimate',
      tagline: 'Comece na frente',
      items: ['Tudo da Edição Padrão', 'Até 7 dias de acesso antecipado', '4.600 FC Points', 'Item de Herói do Ultimate Team', 'Item de jogador da capa no Ultimate Team'],
    },
  ],
  platforms: [
    { id: 'ps5', label: 'PlayStation 5', short: 'PS5', icon: `${M}/platforms/ps5.svg`, color: '#0070d1' },
    { id: 'ps4', label: 'PlayStation 4', short: 'PS4', icon: `${M}/platforms/ps4.svg`, color: '#003791' },
    { id: 'xsx', label: 'Xbox Series X|S', short: 'XBOX SERIES X|S', icon: `${M}/platforms/xbox-series.svg`, color: '#107c10' },
    { id: 'xone', label: 'Xbox One', short: 'XBOX ONE', icon: `${M}/platforms/xbox-one.svg`, color: '#0e6b0e' },
    { id: 'switch', label: 'Nintendo Switch', short: 'NINTENDO SWITCH', icon: null, color: '#e60012' },
    { id: 'pc', label: 'PC', short: 'PC', icon: `${M}/platforms/pc.svg`, color: '#1b1f23' },
  ],
  cta: 'Comprar na loja oficial',
};

export const media = {
  heroPoster: `${M}/video/hero-haaland-poster.jpg`,
  heroVideo: `${M}/video/hero-haaland.mp4`,
  trailer: `${M}/video/gameplay.mp4`,
  trailerPoster: `${M}/video/gameplay-poster.jpg`,
  ambient: `${M}/video/ambient.mp4`,
};
