/**
 * ─────────────────────────────────────────────────────────────
 *  CONTEÚDO DA EDIÇÃO — EA SPORTS FC™ 24
 *  Todo texto, número e mídia da home vive aqui.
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
  },
};

export const nav = [
  { label: 'O Jogo', href: '#jogo' },
  { label: 'Física 3D', href: '#fisica' },
  { label: 'Ídolos', href: '#idolos' },
  { label: 'Modos', href: '#modos' },
  { label: 'EURO 2024', href: '/euro.html', highlight: true },
];

export const hero = {
  eyebrow: 'EA SPORTS FC™ 24',
  titleLines: ['BEM-VINDO', 'AO CLUBE'],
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
    title: 'Estilos de Jogo',
    text: 'Dados reais definem assinaturas únicas para cada atleta — do chute colocado à arrancada explosiva.',
  },
  {
    n: '03',
    title: 'Frostbite™ Engine',
    text: 'Nova iluminação, gramados e torcidas ainda mais vivos. Cada estádio com sua própria atmosfera.',
  },
];

/** Seção unificada: Física em Campo + melhores elementos dos Estilos de Jogo + Bola 3D. */
export const physics = {
  kicker: 'Jogue com estilo',
  title: ['SINTA A', 'FÍSICA'],
  text:
    'Cada assinatura transforma o peso, a curva e o efeito da bola em tempo real. Escolha um estilo, teste o nível + em ouro ou clique direto na bola.',
  presets: [
    {
      id: 'PS',
      label: 'Power Shot',
      cat: 'Finalização',
      color: '#07f468',
      desc: 'Impacto seco de alta potência e velocidade explosiva em linha reta.',
      spin: [2, 24, 0], jump: 2.25, curveX: 0, squash: [1.4, 0.62, 1.4], bloom: 1.55, glow: 3.6,
    },
    {
      id: 'FS',
      label: 'Finesse Shot',
      cat: 'Finalização',
      color: '#38bdf8',
      desc: 'Chute colocado com curva aberta buscando o ângulo com precisão.',
      spin: [4, 22, -14], jump: 1.85, curveX: 1.2, squash: [1.24, 0.76, 1.24], bloom: 1.3, glow: 3.2,
    },
    {
      id: 'TV',
      label: 'Trivela',
      cat: 'Físico',
      color: '#fb923c',
      desc: 'Batida de três dedos com efeito invertido que foge do goleiro.',
      spin: [-7, -24, 15], jump: 1.95, curveX: -1.25, squash: [1.3, 0.7, 1.3], bloom: 1.4, glow: 3.4,
    },
    {
      id: 'CS',
      label: 'Chip Shot',
      cat: 'Finalização',
      color: '#2dd4bf',
      desc: 'Cavadinha alta com rotação reversa para encobrir o goleiro.',
      spin: [-18, 4, 0], jump: 2.5, curveX: 0, squash: [1.18, 0.82, 1.18], bloom: 1.2, glow: 2.9,
    },
    {
      id: 'DB',
      label: 'Dead Ball',
      cat: 'Bola parada',
      color: '#a3e635',
      desc: 'Cobranças com efeito acentuado e queda brusca perto da linha.',
      spin: [6, 20, 14], jump: 1.9, curveX: -0.95, squash: [1.28, 0.72, 1.28], bloom: 1.35, glow: 3.3,
    },
    {
      id: 'TR',
      label: 'Trickster',
      cat: 'Controle',
      color: '#c084fc',
      desc: 'Toque de habilidade com giro rápido e elástico em múltiplos eixos.',
      spin: [14, 22, 16], jump: 1.7, curveX: 0.65, squash: [1.2, 0.8, 1.2], bloom: 1.35, glow: 3.3,
    },
  ],
};

/** 6 craques únicos com notas base oficiais de lançamento do EA SPORTS FC™ 24 e artworks reais do jogo. */
export const idols = {
  kicker: 'Ultimate Team',
  title: ['SEUS ÍDOLOS', 'ESTÃO AQUI'],
  text: 'Arraste para girar · Clique na carta em destaque para virar',
  players: [
    {
      name: 'Erling Haaland', short: 'HAALAND', pos: 'ATA', rating: 91,
      club: 'Manchester City', nation: 'Noruega',
      img: `${M}/players/haaland-celeb.webp`, focus: '46% 24%',
      stats: { RIT: 89, FIN: 93, PAS: 66, DRI: 80, DEF: 45, FIS: 88 },
      plus: [{ id: 'AC', name: 'Acrobatic+' }, { id: 'PS', name: 'Power Shot' }],
    },
    {
      name: 'Sam Kerr', short: 'KERR', pos: 'ATA', rating: 90,
      club: 'Chelsea', nation: 'Austrália',
      img: `${M}/players/kerr.webp`, focus: '58% 22%',
      stats: { RIT: 85, FIN: 88, PAS: 74, DRI: 90, DEF: 42, FIS: 85 },
      plus: [{ id: 'PH', name: 'Power Header+' }, { id: 'FS', name: 'Finesse Shot' }],
    },
    {
      name: 'Vinicius Júnior', short: 'VINI JR.', pos: 'PE', rating: 89,
      club: 'Real Madrid', nation: 'Brasil',
      img: `${M}/players/vini-action.webp`, focus: '58% 28%',
      stats: { RIT: 95, FIN: 82, PAS: 78, DRI: 90, DEF: 29, FIS: 68 },
      plus: [{ id: 'QS', name: 'Quick Step' }, { id: 'TR', name: 'Trickster' }],
    },
    {
      name: 'Son Heung-min', short: 'SON', pos: 'PE', rating: 87,
      club: 'Tottenham', nation: 'Coreia do Sul',
      img: `${M}/players/son.webp`, focus: '40% 24%',
      stats: { RIT: 87, FIN: 88, PAS: 80, DRI: 84, DEF: 42, FIS: 70 },
      plus: [{ id: 'FS', name: 'Finesse Shot+' }, { id: 'RP', name: 'Rapid' }],
    },
    {
      name: 'Jude Bellingham', short: 'BELLINGHAM', pos: 'MEI', rating: 86,
      club: 'Real Madrid', nation: 'Inglaterra',
      img: `${M}/players/bellingham.webp`, focus: '48% 25%',
      stats: { RIT: 76, FIN: 75, PAS: 79, DRI: 85, DEF: 78, FIS: 82 },
      plus: [{ id: 'RL', name: 'Relentless' }, { id: 'IN', name: 'Intercept' }],
    },
    {
      name: 'Federico Chiesa', short: 'CHIESA', pos: 'ME', rating: 84,
      club: 'Juventus', nation: 'Itália',
      img: `${M}/players/chiesa.webp`, focus: '66% 24%',
      stats: { RIT: 91, FIN: 82, PAS: 76, DRI: 86, DEF: 53, FIS: 75 },
      plus: [{ id: 'RP', name: 'Rapid+' }, { id: 'FS', name: 'Finesse Shot' }],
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
      img: `${M}/scenes/mode-career.webp`,
      focus: '42% 28%',
    },
    {
      title: 'Clubs',
      tag: 'Crossplay',
      text: 'Crie seu Pro, junte-se a amigos e dispute divisões com crossplay entre plataformas da mesma geração.',
      img: `${M}/scenes/mode-clubs.webp`,
      focus: '52% 26%',
    },
    {
      title: 'VOLTA',
      tag: 'Futebol de rua',
      text: 'Estilo, habilidade e quadras pelo mundo. O futebol de rua do jeito que ele é: rápido, criativo e sem regras rígidas.',
      img: `${M}/scenes/mode-volta.webp`,
      focus: '46% 35%',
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
  covers: {
    standard: `${M}/brand/cover-standard.webp`,
    ultimate: `${M}/brand/cover-ultimate.webp`,
    back: `${M}/brand/cover-back.webp`,
  },
  logo: `${M}/brand/fc24-logo.webp`,
  editions: [
    {
      id: 'standard',
      name: 'Edição Padrão',
      tagline: 'Capa Erling Haaland',
      items: [
        'Jogo base EA SPORTS FC™ 24',
        'Modos Carreira, Clubs, VOLTA e Ultimate Team',
        'Atualização gratuita UEFA EURO 2024™',
        'Crossplay na mesma geração',
      ],
    },
    {
      id: 'ultimate',
      name: 'Edição Ultimate',
      tagline: 'Capa especial com 31 craques',
      items: [
        'Tudo da Edição Padrão',
        '4.600 FC Points para o Ultimate Team',
        'Item de Herói do Ultimate Team',
        'Item de jogador da capa no Ultimate Team',
        'Acesso à campanha de Evoluções exclusiva',
      ],
    },
  ],
  platforms: [
    {
      id: 'ps5', label: 'PlayStation 5', short: 'PS5', color: '#0070d1',
      icons: [{ src: `${M}/platforms/ps5.svg`, alt: 'PlayStation 5' }],
      stores: [{ label: 'Comprar na PlayStation Store', url: 'https://store.playstation.com/pt-br/concept/10007503' }],
    },
    {
      id: 'ps4', label: 'PlayStation 4', short: 'PS4', color: '#003791',
      icons: [{ src: `${M}/platforms/ps4.svg`, alt: 'PlayStation 4' }],
      stores: [{ label: 'Comprar na PlayStation Store', url: 'https://store.playstation.com/pt-br/concept/10007503' }],
    },
    {
      id: 'xsx', label: 'Xbox Series X|S', short: 'XBOX SERIES X|S', color: '#107c10',
      icons: [{ src: `${M}/platforms/xbox-series.svg`, alt: 'Xbox Series X|S' }],
      stores: [{ label: 'Ver na Xbox Store', url: 'https://www.xbox.com/pt-BR/search/results?q=EA+SPORTS+FC' }],
    },
    {
      id: 'xone', label: 'Xbox One', short: 'XBOX ONE', color: '#0e6b0e',
      icons: [{ src: `${M}/platforms/xbox-one.svg`, alt: 'Xbox One' }],
      stores: [{ label: 'Ver na Xbox Store', url: 'https://www.xbox.com/pt-BR/search/results?q=EA+SPORTS+FC' }],
    },
    {
      id: 'switch', label: 'Nintendo Switch', short: 'NINTENDO SWITCH', color: '#e60012',
      icons: [{ src: `${M}/platforms/switch.svg`, alt: 'Nintendo Switch', cls: 'is-square' }],
      stores: [{ label: 'Ver na Nintendo eShop', url: 'https://www.nintendo.com/pt-br/search/#q=EA+SPORTS+FC' }],
    },
    {
      id: 'pc', label: 'PC · Steam / Epic', short: 'PC', color: '#2a475e',
      icons: [
        { src: `${M}/platforms/steam.svg`, alt: 'Steam', cls: 'is-square' },
        { src: `${M}/platforms/epic.svg`, alt: 'Epic Games', cls: 'is-square' },
      ],
      stores: [
        { label: 'Ver na Steam', url: 'https://store.steampowered.com/app/2195250/EA_SPORTS_FC_24/' },
        { label: 'Ver na Epic Games', url: 'https://store.epicgames.com/pt-BR/browse?q=EA%20SPORTS%20FC', secondary: true },
      ],
    },
  ],
};

export const media = {
  heroPoster: `${M}/video/hero-haaland-poster.jpg`,
  heroVideo: `${M}/video/hero-haaland.mp4`,
  heroPlate: `${M}/scenes/haaland-plate.webp`,
  heroPlateMobile: `${M}/scenes/haaland-plate-sm.webp`,
  heroCutout: `${M}/scenes/haaland-cutout.webp`,
  heroCutoutMobile: `${M}/scenes/haaland-cutout-sm.webp`,
  trailer: `${M}/video/gameplay-loop.mp4`,
  trailerPoster: `${M}/video/gameplay-loop-poster.jpg`,
  ambient: `${M}/video/ambient.mp4`,
};
