<h1 align="center">EA SPORTS FC™ 24 · Landing Page Interativa</h1>

<p align="center">
  Experiência web conceitual do <strong>EA SPORTS FC™ 24</strong> com <strong>Three.js</strong>, <strong>motion graphics 2.5D</strong>, <strong>Ultimate Team em 3D</strong> e página dedicada à <strong>UEFA EURO 2024™</strong>.
</p>

## ✨ Destaques

- **Hero Cinematográfica com Motion 2.5D:** abertura em camadas com chegada do Erling Haaland, rastros holográficos, onda de choque no gramado e emenda no loop do estádio com atmosfera WebGL.
- **Física em Campo 3D (Three.js):** bola procedural com 32 painéis em shader Voronoi (sem modelos externos), refletores de estádio, partículas, bloom, 6 assinaturas icônicas com alternador **Nível +** em ouro e som de chute sintetizado via Web Audio API.
- **Ultimate Team em 3D:** carrossel 3D em anel com 6 craques oficiais (notas base reais e artworks do jogo), brilho holográfico seguindo o cursor e giro 180° para ver os atributos.
- **Estojo Físico 3D de Compra:** mídia física arredondada com capas oficiais (**Padrão**, **Ultimate** e **contracapa brasileira**), lombada oficial, filme plástico protetor brilhante, seletor de plataformas com logos vetoriais (PlayStation, Xbox, Nintendo Switch, Steam e Epic Games) e links diretos para as lojas.
- **Página UEFA EURO 2024™:** troféu Henri Delaunay 3D rodeado por duas coroas com as 24 seleções clicáveis, grupos interativos, 10 estádios alemães com fotos reais, cartas especiais com brilho holográfico recortado no escudo e celebração da campeã.

## 🛠 Stack

![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-0AE448?style=for-the-badge&logo=greensock&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

Vite · Three.js · GSAP (ScrollTrigger) · Lenis · Web Audio API

## 🚀 Rodando localmente

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm run build      # build de produção em /dist
```

## 📁 Estrutura

```
src/
  content/   # dados e mídias (fc24.js, euro24.js)
  core/      # scroll suave, cursor, preloader, áudio, transições
  three/     # cenas e materiais 3D (bola, estojo, atmosfera, troféu EURO)
  home/      # seções da home e motion 2.5D da hero
  euro/      # seções da página EURO 2024
  styles/    # CSS
public/media # imagens WebP e vídeos otimizados
```

## ⚖️ Aviso

Projeto conceitual de portfólio, sem fins comerciais e sem afiliação com a Electronic Arts ou a UEFA. Marcas, imagens e vídeos pertencem aos seus respectivos donos.

## ☕ Autoria

**Luiz Felipe Föeger Santos** · [LinkedIn](https://www.linkedin.com/in/luiz-foeger) · [Instagram](https://www.instagram.com/luizfoeger/)
