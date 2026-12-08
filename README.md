# Deva Roopa — 3D Spatial Portfolio

An immersive, interactive portfolio that turns profile, projects, certifications, and contact information into a navigable 3D world.

[![Live Demo](https://img.shields.io/badge/Live-Demo-0EA5E9?style=for-the-badge&logo=vercel&logoColor=white)](https://deva-portfolio-tht6-three.vercel.app)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=0b1f33)](https://react.dev)
[![Three.js](https://img.shields.io/badge/Three.js-0.186-black?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)

## 🌐 Live Portfolio

**[Visit the portfolio](https://deva-portfolio-tht6-three.vercel.app)**

## ✨ Highlights

- 🌍 Interactive 3D Earth globe with animated camera movement
- 🧭 Landmark-based navigation for profile, projects, certificates, and contact pages
- 👤 Profile showcase with portfolio data and project highlights
- 🏠 Interactive 3D certificate gallery with individual certificate rooms
- 🤖 Floating AI chatbot for portfolio navigation and assistance
- 🎵 Optional sound effects with in-app mute controls
- 🖱️ Zoom, auto-rotate, anti-gravity, reset-view, and camera controls
- 🔗 Deep-linkable routes that stay synchronized with browser navigation
- 📱 Responsive experience built with React and Tailwind CSS

## 🗺️ Explore the Experience

| Destination | URL | Description |
|---|---|---|
| Home | `/` | Animated introduction and interactive Earth scene |
| Profile | `/profile` | About section, career story, projects, and certificates |
| Projects | `/projects` | Featured projects and portfolio work |
| Certificates | `/certificates` | Interactive 3D certificate hallway |
| Contact | `/contact` | Contact and satellite transmission experience |

## 🧰 Technology Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS
- **3D Rendering:** Three.js
- **Build Tool:** Vite 8
- **Backend:** Express
- **Runtime:** Node.js with `tsx`
- **Animation:** Motion
- **Icons:** Lucide React
- **AI Integration:** Google Gemini API
- **Package Management:** npm / Bun lockfile support

## 🏗️ Project Structure

```text
.
├── public/                 # Static assets and 3D portfolio media
├── server/
│   ├── index.ts            # Express API application
│   └── routes/             # Portfolio API routes
├── src/
│   ├── components/
│   │   ├── canvas/         # Three.js globe and certificate scenes
│   │   └── ui/             # Modals, overlays, HUD, and chatbot
│   ├── config/             # Frontend configuration
│   ├── services/           # API and data-fetching services
│   ├── types/              # Shared TypeScript types
│   └── utils/              # Audio and helper utilities
├── server.ts               # Express + Vite development server
├── vite.config.ts          # Vite and Tailwind configuration
└── package.json            # Scripts and dependencies
```

## 🚀 Getting Started

### Prerequisites

- Node.js 20 or newer
- npm

### Installation

```bash
git clone https://github.com/roopadeva48-tech/deva_portfolio.git
cd deva_portfolio
npm install
```

### Environment Variables

Create a `.env` file from the example:

```bash
cp .env.example .env
```

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | For AI features | Allows the portfolio chatbot to call the Gemini API |
| `APP_URL` | Optional | Public URL used for self-referencing features |
| `PORT` | Optional | Local server port; defaults to `3000` |

Never commit real API keys or secrets to the repository.

### Run Locally

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### Production Build

```bash
npm run build
npm start
```

The production server serves the compiled `dist` directory and supports client-side routes.

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Express server with Vite middleware |
| `npm run build` | Create the optimized production build |
| `npm start` | Run the production server |
| `npm run preview` | Preview the built Vite application |
| `npm run lint` | Run TypeScript type checking |
| `npm run clean` | Remove generated build and server output |

## 🧭 Navigation Behavior

The portfolio supports direct URLs and browser history navigation. For example, visiting `/certificates/award-name` opens the 3D gallery on that certificate, while `/profile` can open the profile showcase directly.

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Open a pull request

## 👩‍💻 Author

**Deva Roopa**

- Portfolio: [deva-portfolio-tht6-three.vercel.app](https://deva-portfolio-tht6-three.vercel.app)
- GitHub: [@roopadeva48-tech](https://github.com/roopadeva48-tech)

## 📄 License

This project does not currently include a license file. All rights are reserved unless a license is added in the future.
