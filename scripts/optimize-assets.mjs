/**
 * Otimiza os assets do projeto original (v1) para a web.
 * - Imagens -> WebP redimensionadas (sharp)
 * - Vídeos  -> MP4 H.264 leve, sem áudio, com faststart + poster WebP (ffmpeg-static)
 *
 * Uso:
 *   npm --prefix scripts install   (apenas uma vez)
 *   npm run optimize               (SRC padrão: ../ea-sports-fc-original/assets)
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, parse, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

let sharp;
let ffmpeg;
try {
  ({ default: sharp } = await import('sharp'));
  ({ default: ffmpeg } = await import('ffmpeg-static'));
} catch {
  console.error('Dependências de otimização não encontradas. Rode primeiro: npm --prefix scripts install');
  process.exit(1);
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(process.env.SRC ?? join(root, '..', 'ea-sports-fc-original', 'assets'));
const OUT = join(root, 'public', 'media');

const ensure = (p) => mkdirSync(dirname(p), { recursive: true });
const kb = (p) => `${(statSync(p).size / 1024).toFixed(0)} KB`;

/** [origem relativa a SRC, destino relativo a OUT, largura máx, qualidade] */
const images = [
  ['img/FC24-logo.png', 'brand/fc24-logo.webp', 600, 90],
  ['icon/logo-EA+FC.png', 'brand/ea-fc.webp', 600, 90],
  ['icon/logo-EA.png', 'brand/ea.webp', 400, 90],
  ['icon/icon-EA.png', 'brand/favicon.png', 64, 90],
  ['img/FC24-cover.jpg', 'brand/cover.webp', 700, 85],
  ['img/FC24cover.jpg', 'brand/cover-wide.webp', 1600, 80],
  ['img/fc24-features-ultimate-team-16x9-jpg-adapt-1920w-44542.jpg', 'scenes/ultimate-team.webp', 1920, 78],
  ['img/EA-merch.jpg', 'scenes/merch.webp', 1600, 78],
  ['img/background/background.jpg', 'scenes/bg-texture.webp', 1920, 75],
  ['img/background/stadium1.jpg', 'scenes/stadium-1.webp', 1920, 75],
  ['img/background/stadium2.jpg', 'scenes/stadium-2.webp', 1920, 75],
  ['img/background/stadium3.jpg', 'scenes/stadium-3.webp', 1920, 75],
  ['img/jogadores/haaland.jpg', 'players/haaland.webp', 1400, 80],
  ['img/jogadores/haaland-2.jpg', 'players/haaland-2.webp', 1400, 80],
  ['img/jogadores/haaland-3.jpg', 'players/haaland-3.webp', 1400, 80],
  ['img/jogadores/son.jpg', 'players/son.webp', 1400, 80],
  ['img/jogadores/vini.jpg', 'players/vini.webp', 1400, 80],
  ['img/jogadores/bellingham.jpg', 'players/bellingham.webp', 1400, 80],
  ['img/euro/EURO2024-banner.png', 'euro/banner.webp', 1920, 82],
  ['img/euro/EURO2024-destaque.png', 'euro/featured-cards.webp', 2000, 85],
  ['img/euro/EURO2024-jogadores.png', 'euro/key-art.webp', 1920, 80],
  ['img/euro/EURO2024-paises.jpg', 'euro/countries.webp', 1200, 80],
  ['img/euro/EURO2024.jpg', 'euro/euro-hero.webp', 1920, 80],
  ['img/euro/euro-2024-logo-side.png', 'euro/logo-side.webp', 900, 90],
];

async function optimizeImages() {
  for (const [src, dest, width, quality] of images) {
    const from = join(SRC, src);
    const to = join(OUT, dest);
    if (!existsSync(from)) { console.warn('⚠ ausente:', src); continue; }
    ensure(to);
    const pipeline = sharp(from).resize({ width, withoutEnlargement: true });
    if (to.endsWith('.png')) await pipeline.png().toFile(to);
    else await pipeline.webp({ quality, effort: 6 }).toFile(to);
    let extra = '';
    // Variante mobile (srcset) para imagens grandes
    if (width >= 1400) {
      const sm = to.replace(/\.webp$/, '-sm.webp');
      await sharp(from).resize({ width: 800, withoutEnlargement: true }).webp({ quality: quality - 4, effort: 6 }).toFile(sm);
      extra = `  (mobile ${kb(sm)})`;
    }
    console.log('🖼 ', dest.padEnd(34), kb(from).padStart(9), '→', kb(to), extra);
  }

  // Bandeiras/mapas das 24 seleções da EURO 2024
  const flagsDir = join(SRC, 'img/euro/paises');
  for (const file of readdirSync(flagsDir)) {
    const name = parse(file).name.replace('nertherlands', 'netherlands');
    const to = join(OUT, 'euro/countries', `${name}.webp`);
    ensure(to);
    await sharp(join(flagsDir, file)).webp({ quality: 85 }).toFile(to);
  }
  console.log('🏳  24 seleções → euro/countries/*.webp');
}

/** [origem, destino, largura, crf, segundos máx (opcional)] */
const videos = [
  ['video/background-haaland.mp4', 'video/hero-haaland.mp4', 1920, 26],
  ['video/background-haaland.mp4', 'video/hero-haaland-mobile.mp4', 960, 30],
  ['video/background-animado.mp4', 'video/ambient.mp4', 1280, 28],
  ['video/gameplay-inicial.mp4', 'video/gameplay-intro.mp4', 1600, 28],
  ['video/gameplay-inicial.mp4', 'video/gameplay-intro-mobile.mp4', 960, 31],
  ['video/gameplay-jogabilidade.mp4', 'video/gameplay.mp4', 1280, 31, 45],
];

function optimizeVideos() {
  for (const [src, dest, width, crf, maxSec] of videos) {
    const from = join(SRC, src);
    const to = join(OUT, dest);
    if (!existsSync(from)) { console.warn('⚠ ausente:', src); continue; }
    ensure(to);
    const args = ['-y', '-hide_banner', '-loglevel', 'error', '-i', from];
    if (maxSec) args.push('-t', String(maxSec));
    args.push(
      '-vf', `scale='min(${width},iw)':-2,fps=30`,
      '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf),
      '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-an', '-movflags', '+faststart', to,
    );
    execFileSync(ffmpeg, args, { stdio: 'inherit' });

    const poster = to.replace(/\.mp4$/, '-poster.jpg');
    execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', '1', '-i', to,
      '-frames:v', '1', '-q:v', '4', poster], { stdio: 'inherit' });
    console.log('🎬', dest.padEnd(34), kb(from).padStart(9), '→', kb(to));
  }
}

await optimizeImages();
optimizeVideos();
console.log('\n✅ Assets otimizados em public/media');
