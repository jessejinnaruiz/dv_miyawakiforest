# 🌿 Regenerative Forest — Plant. Grow. Offset.

An interactive data visualization game exploring how regenerative Miyawaki forests can offset global CO₂ emissions. Built with React, D3.js, and real carbon sequestration research data.

![Game Screenshot](https://img.shields.io/badge/status-in%20development-brightgreen)

## 🎮 Play the Game

```bash
npm install
npm run dev
```

Open http://localhost:3000 — click anywhere on the world map to plant forests and race against rising emissions.

## 🔬 How It Works

### Forest Growth Model (Miyawaki-Inspired)
```
C_sequestered(t) = C_max × (1 - e^(-k × t))
```
- **C_max**: Max carbon capacity (150–300 Mg C/ha, varies by biome)
- **k**: Growth rate constant (Miyawaki: 0.4–0.6 — 10× faster than conventional)
- **t**: Years since planting

### Emission Growth Model
```
E(t) = E_0 × (1 + r)^t
```
- **E_0**: Current global emissions (~37 Gt CO₂/yr)  
- **r**: Annual growth rate (default 1%)

### Win Condition
Reduce net emissions (global emissions minus forest offset) to zero before they reach 100 Gt CO₂/yr.

## 📁 Project Structure

```
src/
├── components/        # React UI (GameMap, HUD, Footer, etc.)
├── simulation/        # Growth & emission models
├── data/              # Biome suitability classifications
└── hooks/             # Game loop (requestAnimationFrame)

research/
├── top_10_research.md     # Latest findings (2025–2026)
├── white_papers.md        # 5 research proposals with rankings
├── publishing_guide.md    # How to publish for $0
└── references.md          # Full citations
```

## 📊 Research

This project is paired with academic research on regenerative forests. See the `research/` folder for:
- Top 10 recent findings from Miyawaki and regenerative forest studies
- 5 white paper proposals ranked by feasibility and impact
- A publishing guide for independent researchers (no university required)

## 🛠 Tech Stack

- **React 18** + **Vite 6**
- **D3.js** with Natural Earth projection
- **TopoJSON** world atlas data
- CSS with dark theme + glassmorphism

## 📝 License

MIT
