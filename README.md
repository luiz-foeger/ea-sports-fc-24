<h1 align="center">EA SPORTS FC™ 24 · Remake Imersivo</h1>

<p align="center">
  Remake da minha landing page do <a href="https://github.com/luiz-foeger/ea-sports-fc">EA SPORTS FC™ 24 (v1)</a>, agora com <strong>Three.js</strong>, <strong>motion graphics</strong> e elementos manipuláveis.
</p>

## ✨ Destaques

- **Hero 3D em Three.js:** bola de futebol procedural (shader de painéis Voronoi, sem modelos externos), refletores de estádio, partículas e bloom. Dá para arrastar e chutar.
- **Ultimate Team em 3D:** carrossel de cartas arrastável, com brilho holográfico e flip para ver os atributos.
- **Motion graphics:** texto cinético (GSAP SplitText), seções fixadas no scroll, revelação de vídeo e marquee que reage à velocidade da rolagem.
- **Estilos de Jogo:** grade interativa com filtro por categoria.
- **Página UEFA EURO 2024™:** 24 seleções orbitando um troféu 3D, grupos interativos, estádios e cartas especiais.
- **Áudio ambiente opcional:** torcida sintetizada com Web Audio API, sem arquivo de áudio.
- **Arquitetura orientada a conteúdo:** textos, jogadores e mídias da edição ficam em `src/content/`. Trocar de edição (FC 26, FC 27...) é trocar o arquivo de conteúdo.

## ⚡ Performance

| Mídia | Original (v1) | Remake |
|---|---|---|
| Vídeo de gameplay | 71 MB | 10 MB, carregado sob demanda |
| Vídeo do hero | 1,8 MB | 915 KB (140 KB no mobile) |
| Arte da EURO | 4,3 MB | 273 KB (55 KB no mobile) |

WebP com variantes mobile, vídeos com `preload` controlado, 3D 100% procedural, render pausado fora da tela e suporte a `prefers-reduced-motion`.

## 🛠 Stack

![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-0AE448?style=for-the-badge&logo=greensock&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

Vite · Three.js · GSAP (ScrollTrigger, SplitText) · Lenis · Web Audio API

## 🚀 Rodando localmente

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm run build      # build de produção em /dist
npm run optimize   # (opcional) regera as mídias a partir dos originais da v1
```

## 📁 Estrutura

```
src/
  content/   # dados da edição (fc24.js, euro24.js)
  core/      # scroll suave, cursor, preloader, áudio, transições
  three/     # cenas e materiais 3D
  home/      # seções da home
  euro/      # seções da página EURO 2024
  styles/    # CSS
public/media # mídias otimizadas
```

## ⚖️ Aviso

Projeto conceitual de portfólio, sem fins comerciais e sem afiliação com a Electronic Arts ou a UEFA. Marcas, imagens e vídeos pertencem aos seus respectivos donos.

## ☕ Autoria

**Luiz Felipe Föeger Santos** · [LinkedIn](https://www.linkedin.com/in/luiz-foeger) · [Instagram](https://www.instagram.com/luizfoeger/)
