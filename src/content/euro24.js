/**
 * CONTEÚDO — UEFA EURO 2024™ no EA SPORTS FC™ 24
 */
const M = '/media';
const flag = (id) => `${M}/euro/countries/${id}.webp`;

export const teams = {
  albania: { name: 'Albânia', code: 'ALB', color: '#e41e20' },
  austria: { name: 'Áustria', code: 'AUT', color: '#ed2939' },
  belgium: { name: 'Bélgica', code: 'BEL', color: '#fdda24' },
  croatia: { name: 'Croácia', code: 'CRO', color: '#ff0000' },
  czechia: { name: 'Tchéquia', code: 'CZE', color: '#11457e' },
  denmark: { name: 'Dinamarca', code: 'DEN', color: '#c8102e' },
  england: { name: 'Inglaterra', code: 'ENG', color: '#ffffff' },
  france: { name: 'França', code: 'FRA', color: '#0055a4' },
  georgia: { name: 'Geórgia', code: 'GEO', color: '#ff0000' },
  germany: { name: 'Alemanha', code: 'GER', color: '#ffce00' },
  hungary: { name: 'Hungria', code: 'HUN', color: '#477050' },
  italy: { name: 'Itália', code: 'ITA', color: '#008c45' },
  netherlands: { name: 'Holanda', code: 'NED', color: '#ff7f00' },
  poland: { name: 'Polônia', code: 'POL', color: '#dc143c' },
  portugal: { name: 'Portugal', code: 'POR', color: '#006600' },
  romania: { name: 'Romênia', code: 'ROU', color: '#fcd116' },
  scotland: { name: 'Escócia', code: 'SCO', color: '#005eb8' },
  serbia: { name: 'Sérvia', code: 'SRB', color: '#c6363c' },
  slovakia: { name: 'Eslováquia', code: 'SVK', color: '#0b4ea2' },
  slovenia: { name: 'Eslovênia', code: 'SVN', color: '#005da4' },
  spain: { name: 'Espanha', code: 'ESP', color: '#c60b1e' },
  switzerland: { name: 'Suíça', code: 'SUI', color: '#ff0000' },
  turkiye: { name: 'Türkiye', code: 'TUR', color: '#e30a17' },
  ukraine: { name: 'Ucrânia', code: 'UKR', color: '#ffd500' },
};
for (const [id, t] of Object.entries(teams)) { t.id = id; t.img = flag(id); }

export const groups = [
  { id: 'A', teams: ['germany', 'scotland', 'hungary', 'switzerland'] },
  { id: 'B', teams: ['spain', 'croatia', 'italy', 'albania'] },
  { id: 'C', teams: ['slovenia', 'denmark', 'serbia', 'england'] },
  { id: 'D', teams: ['poland', 'netherlands', 'austria', 'france'] },
  { id: 'E', teams: ['belgium', 'slovakia', 'romania', 'ukraine'] },
  { id: 'F', teams: ['turkiye', 'georgia', 'portugal', 'czechia'] },
];
for (const g of groups) for (const id of g.teams) teams[id].group = g.id;

export const euroPalette = ['#e8202a', '#ffd400', '#00a650', '#111214', '#ffffff', '#2552a8', '#f47b20', '#18a0fb'];

export const euroHero = {
  eyebrow: 'Atualização gratuita · EA SPORTS FC™ 24',
  titleLines: ['UEFA', 'EURO 2024™'],
  text: 'Ganhe a UEFA EURO 2024™ do seu jeito. Entre em campo e lidere seu país como uma estrela do futebol ou crie seu próprio jogador.',
  hint: 'Arraste para girar as seleções',
  banner: `${M}/euro/banner.webp`,
  logo: `${M}/euro/logo-side.webp`,
};

export const euroIntro = {
  kicker: 'Experiencie a EURO 2024',
  quote: 'Do apito inicial em Munique à grande final em Berlim, cada partida tem o peso de um continente inteiro.',
  keyArt: `${M}/euro/key-art.webp`,
};

export const euroModes = [
  { n: '01', title: 'Torneio', text: 'Dispute a EURO completa, da fase de grupos à final em Berlim, no modo Torneio individual.' },
  { n: '02', title: 'Seja a Estrela', text: 'Lidere seu país como uma estrela real ou crie seu próprio jogador personalizado.' },
  { n: '03', title: 'Jogo Rápido', text: 'Escolha qualquer uma das 24 seleções e entre em campo em segundos.' },
  { n: '04', title: '1 Contra 1 Online', text: 'Desafie amigos online e prove qual seleção manda no continente.' },
];

export const stadiums = [
  { city: 'Berlim', name: 'Olympiastadion Berlin', cap: 71000, note: 'Palco da final', img: `${M}/euro/stadiums/berlin.webp` },
  { city: 'Munique', name: 'Munich Football Arena', cap: 66000, note: 'Jogo de abertura', img: `${M}/euro/stadiums/munich.webp` },
  { city: 'Dortmund', name: 'BVB Stadion Dortmund', cap: 62000, note: 'Semifinal', img: `${M}/euro/stadiums/dortmund.webp` },
  { city: 'Stuttgart', name: 'Stuttgart Arena', cap: 51000, img: `${M}/euro/stadiums/stuttgart.webp` },
  { city: 'Gelsenkirchen', name: 'Arena AufSchalke', cap: 50000, img: `${M}/euro/stadiums/gelsenkirchen.webp` },
  { city: 'Hamburgo', name: 'Volksparkstadion', cap: 50000, img: `${M}/euro/stadiums/hamburg.webp` },
  { city: 'Frankfurt', name: 'Frankfurt Arena', cap: 48000, img: `${M}/euro/stadiums/frankfurt.webp` },
  { city: 'Düsseldorf', name: 'Düsseldorf Arena', cap: 47000, img: `${M}/euro/stadiums/dusseldorf.webp` },
  { city: 'Colônia', name: 'Cologne Stadium', cap: 47000, img: `${M}/euro/stadiums/cologne.webp` },
  { city: 'Leipzig', name: 'Leipzig Stadium', cap: 42000, img: `${M}/euro/stadiums/leipzig.webp` },
];

export const featured = {
  kicker: 'Jogadores especiais da EURO',
  title: ['CARTAS', 'DE TORNEIO'],
  sprite: `${M}/euro/featured-cards.webp`,
  players: ['Chiesa', 'Dembélé', 'Grealish', 'Morata', 'van Dijk', 'Wirtz'],
};

export const champion = {
  kicker: '14 de julho de 2024 · Berlim',
  title: 'ESPANHA',
  sub: 'Campeã da UEFA EURO 2024™',
  score: { home: 'ESP', away: 'ENG', h: 2, a: 1 },
  text: 'Agora é a sua vez. Reescreva a história com qualquer uma das 24 seleções.',
};
