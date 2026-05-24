# 🚀 Space Shooter — Overlord Rising

A browser-based space shooter game built with **Phaser 3**. Survive endless waves of enemies, defeat powerful bosses, collect power-ups, and climb the leaderboard.

**Play it now on itch.io:** [https://saffron-studio.itch.io/spase-shoter](https://saffron-studio.itch.io/spase-shoter)

---

## 🎮 Gameplay

- Pilot your spaceship through increasingly difficult waves of enemies
- Face 3 unique bosses with special attack patterns (vertical lasers, horizontal lasers, bombs)
- Collect power-ups: **Rapid Fire**, **Shield**, and **Health**
- Beat your best score — saved locally in your browser
- Dynamic rhythm-synced background music

## 🕹️ Controls

| Key | Action |
|-----|--------|
| `←` `→` `↑` `↓` | Move spaceship |
| `Space` | Shoot / Start / Restart |

## ✨ Features

- **Multiple enemy types** — Kamikaze, Tank, Sniper, Stealth, Shielder, Splitter, Miner
- **3 Boss fights** — each with unique laser and bomb mechanics
- **Power-up system** — Rapid Fire, Shield, Health pickups
- **Screen shake** — dynamic feedback on hits
- **Best score tracking** — persisted via `localStorage`
- **Responsive scaling** — fits any screen size via Phaser Scale Manager
- **Animated intro & menu** with floating enemies and spaceships

## 🛠️ Tech Stack

- [Phaser 3](https://phaser.io/) — HTML5 game framework
- Vanilla JavaScript (ES Modules)
- HTML5 / CSS3

## 📁 Project Structure

```
├── index.html
├── phaser.js
├── assets/
│   ├── spaceship.png
│   ├── enemy.png
│   ├── boss1.png / boss2.png / boss3.png
│   ├── bullet.png / enemybullet.png / rapidbullet.png
│   ├── powerup.png / shield.png / health.png
│   ├── explosion.png / bigexplosion.png
│   ├── space.png / b1.png / b2.png / b3.png
│   ├── rhythm_music.mp3
│   └── Logo.png
└── src/
    ├── main.js
    └── scenes/
        ├── Intro.js
        ├── Menu.js
        ├── Start.js
        └── GameOver.js
```

## 🚀 Running Locally

Since the game uses ES Modules, you need a local HTTP server (opening `index.html` directly won't work).

**Using VS Code Live Server:**
1. Install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension
2. Right-click `index.html` → **Open with Live Server**

**Using Python:**
```bash
# Python 3
python -m http.server 8000
```
Then open [http://localhost:8000](http://localhost:8000)

**Using Node.js:**
```bash
npx serve .
```

## 👤 Author

**alinorzadnuix-hub** — [GitHub](https://github.com/alinorzadnuix-hub)

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
