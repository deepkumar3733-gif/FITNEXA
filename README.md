<div align="center">

<img src="https://img.shields.io/badge/Platform-Android%20%7C%20Web-3DDC84?style=for-the-badge&logo=android&logoColor=white"/>
<img src="https://img.shields.io/badge/Frontend-React%2019-61DAFB?style=for-the-badge&logo=react&logoColor=black"/>
<img src="https://img.shields.io/badge/Language-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white"/>
<img src="https://img.shields.io/badge/AI-Google%20Gemini-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white"/>
<img src="https://img.shields.io/badge/Backend-Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white"/>
<img src="https://img.shields.io/badge/Database-Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black"/>

<br/><br/>

# FITNEXA
### **AI-Powered Fitness & Wellness Platform**
*Train Smarter. Stay Consistent. Live Better.*

<br/>

[![Status](https://img.shields.io/badge/Status-Active%20Development-brightgreen.svg)]()
[![Capacitor](https://img.shields.io/badge/Capacitor-9.2.1-119EFF.svg)](https://capacitorjs.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Integrated-FFCA28.svg)](https://firebase.google.com/)
[![AI](https://img.shields.io/badge/AI-Google%20Gemini-8E75B2.svg)](https://ai.google.dev/)

[![Download APK](https://img.shields.io/badge/Download-Android%20APK-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://github.com/deepkumar3733-gif/FITNEXA/releases/latest/download/app-release.apk)

### 📲 **[DOWNLOAD FITNEXA ANDROID APK](https://github.com/deepkumar3733-gif/FITNEXA/releases/latest/download/app-release.apk)**

[View All Releases](https://github.com/deepkumar3733-gif/FITNEXA/releases)

</div>

---

## What is FITNEXA?

Most fitness apps scatter everything across separate tools — one app for workouts, another for tracking water, and a generic chatbot somewhere else for advice. **FITNEXA** brings it all together in one clean, dark-themed experience.

Built with **React 19**, **TypeScript**, **Firebase**, and **Google Gemini AI**, FITNEXA acts as a personal fitness companion that works across both **Web** and **Android** (via Capacitor 9). Whether you're following a beginner-friendly movement routine, planning your own workouts, logging daily hydration, or chatting with an AI trainer, everything stays synced in real time.

---

## Screenshots

<div align="center">

| Home Dashboard | Workout Section | AI Trainer |
|---|---|---|
| <img src="Screenshot/home-dashboard.jpg" width="240"/> | <img src="Screenshot/workouts.png" width="240"/> | <img src="Screenshot/ai-trainer.png" width="240"/> |
| 3D destination hub & quick navigation | Exercise library, timers & planner | Gemini-powered fitness chat |

<br>

| Nutrition | Progress | Profile |
|---|---|---|
| <img src="Screenshot/nutrition.png" width="240"/> | <img src="Screenshot/progress.png" width="240"/> | <img src="Screenshot/profile.png" width="240"/> |
| Hydration tracker & meal ideas | Completed workouts, minutes & water | Stats, preferences & photo upload |

</div>

---

## 📦 Download & Install

Want to try FITNEXA on your Android device without building it yourself?

### Download

👉 **[CLICK HERE TO DOWNLOAD FITNEXA APK](https://github.com/deepkumar3733-gif/FITNEXA/releases/latest/download/app-release.apk)**

You can also browse all available versions:

**[FITNEXA GitHub Releases](https://github.com/deepkumar3733-gif/FITNEXA/releases)**

### Installation

1. Open the download link on your Android device.
2. Download the latest `app-release.apk`.
3. Open the downloaded APK file.
4. If prompted, allow installation from this source in Android settings.
5. Tap **Install**.
6. Open FITNEXA.

> **Note:** This is a debug APK. The AI Trainer requires the online Express backend to be deployed and configured correctly to work in the standalone Android app.

---

## Features

### 🤖 AI Fitness Trainer

Interactive fitness and wellness conversations powered by the **Google Gemini API**. Ask questions about beginner-friendly exercises, hydration, recovery, or balanced meal ideas — backed by your saved profile context for more relevant guidance.

### 🏋️ Workout Tracking & Planner

Browse the built-in exercise library (e.g., *Full Body Movement*), run live exercise timers, track session duration, and mark workouts complete. Want your own routine? Create, edit, and delete custom workout plans right inside the Workout Planner.

### 🥗 Nutrition & Hydration

Track your daily water intake glass by glass with one tap (`+ Add Glass` / `− Remove`), explore simple meal ideas organized by Breakfast, Lunch, Dinner, and Snacks, and get practical wellness tips without restrictive diet rules.

### 📊 Progress Dashboard

Keep your consistency metrics in one place — completed workouts, total workout minutes, and water glasses logged — all stored and synced via **Firebase Firestore**.

### 👤 Personal Profile & Auth

Full email/password registration, login, and forgot-password flow powered by **Firebase Authentication**. Manage your name, age, height, weight, experience level, workout location, fitness interest, daily activity, and upload or remove a profile photo.

### 🌌 Modern 3D Destination Navigation

Dark UI with neon green accents and an interactive 3D-inspired destination hub connecting all five core sections smoothly across desktop and mobile screens.

---

## Tech Stack

| Layer | Technology | Why we chose it |
|-------|-----------|-----------------|
| Frontend | React 19 | Modern component-based UI and smooth state handling |
| Language | TypeScript | Type safety and cleaner maintainability |
| Build Tool | Vite | Fast dev server and optimized production bundles |
| Styling | CSS3 | Custom dark theme with neon green accents & 3D nav |
| Auth | Firebase Authentication | Secure email/password auth & password reset |
| Database | Cloud Firestore | Real-time cloud sync for user data & logs |
| AI | Google Gemini API | Intelligent fitness & wellness assistant |
| Backend | Node.js + Express.js | Keeps Gemini API keys safely off the frontend |
| Mobile | Capacitor 9.2.1 | Packages the React web app as an Android APK |
| CI/CD | GitHub Actions | Automated Android debug APK builds and releases |

---

## Architecture

FITNEXA pairs a React + TypeScript frontend with Firebase for auth/data and a lightweight Express backend to handle Google Gemini API calls securely.

```text
FITNEXA
  |
  +-- React Frontend (src/App.tsx)
  |     |
  |     +-- Firebase Auth (Login / Signup / Reset)
  |     +-- Cloud Firestore (Users, Workouts, Progress, Water)
  |     +-- 3D Navigation Hub
  |
  +-- Express API (server/server.js)
        |
        +-- Google Gemini API
```

**Android Build Pipeline:**

React + TypeScript → Vite Build → Capacitor 9 → Android Project → GitHub Actions → APK → GitHub Releases

---

## Getting Started

### Prerequisites

- Node.js 24 or newer
- npm & Git
- A Firebase project ([Firebase Console](https://console.firebase.google.com/))
- A Google Gemini API key ([Google AI Studio](https://aistudio.google.com/apikey))

### Setup

**1. Clone the repository**

```bash
git clone https://github.com/deepkumar3733-gif/FITNEXA.git
cd FITNEXA
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure Firebase**

- Enable **Firebase Authentication** (Email/Password) and **Cloud Firestore** in your Firebase project.
- Add your Firebase configuration to `src/firebase.ts`.

**4. Configure Gemini AI**

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
```

> ⚠️ Never commit your `.env` file or private API keys to GitHub.

**5. Start the Backend**

```bash
node server/server.js
```

Runs on `http://localhost:3001`.

**6. Start the Frontend**

In a second terminal:

```bash
npm run dev
```

Open `http://localhost:5173`.

---

## Building the Android APK Manually

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

The generated APK will be located at:

```text
android/app/build/outputs/apk/release/app-release.apk
```

---

## Roadmap

- [x] React 19 + TypeScript frontend
- [x] Firebase Authentication & Cloud Firestore integration
- [x] AI Trainer integration (Google Gemini)
- [x] Workout tracking & custom workout planner
- [x] Nutrition meal ideas & hydration tracker
- [x] Progress dashboard & personal profile
- [x] Capacitor 9 Android integration
- [x] GitHub Actions automated APK workflow
- [x] GitHub Releases download link
- [ ] Online AI backend deployment and Android integration verification
- [ ] Signed production APK release
- [ ] More detailed progress analytics & charts
- [ ] Google Play Store release

---

## Project Structure at a Glance

```text
FITNEXA/
├── .github/
│   └── workflows/
│       └── build-apk.yml       # Automated APK CI/CD workflow
├── android/                    # Capacitor Android project
├── Screenshot/                 # App screenshots for README
├── server/
│   └── server.js               # Express backend for Gemini AI
├── src/
│   ├── App.tsx                 # Main application & views
│   ├── App.css                 # Dark theme & 3D navigation styles
│   └── firebase.ts             # Firebase initialization
├── public/
├── capacitor.config.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## Contributing

Pull requests, bug reports, and feature suggestions are welcome. If you spot an issue or have an idea to improve FITNEXA, open an issue first so we can discuss it.

---

## License

No open-source license has been selected for this repository yet.

---

<div align="center">

Built with 💚 by **Deepak**

<br/>

BS Mathematics with AI · 2026

<br/>

*If you like this project, a ⭐ on the repo means a lot.*

<br/>

[GitHub Repository](https://github.com/deepkumar3733-gif/FITNEXA) · [Report an Issue](https://github.com/deepkumar3733-gif/FITNEXA/issues)

</div>
