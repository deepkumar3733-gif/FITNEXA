\<div align="center">

\<img src="[https://img.shields.io/badge/Platform-Android%20%7C%20Web-3DDC84?style=for-the-badge&logo=android&logoColor=white](https://img.shields.io/badge/Platform-Android%20%7C%20Web-3DDC84?style=for-the-badge\&logo=android\&logoColor=white)"/>
\<img src="[https://img.shields.io/badge/Frontend-React%2019-61DAFB?style=for-the-badge&logo=react&logoColor=black](https://img.shields.io/badge/Frontend-React%2019-61DAFB?style=for-the-badge\&logo=react\&logoColor=black)"/>
\<img src="[https://img.shields.io/badge/Language-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white](https://img.shields.io/badge/Language-TypeScript-3178C6?style=for-the-badge\&logo=typescript\&logoColor=white)"/>
\<img src="[https://img.shields.io/badge/AI-Google%20Gemini-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white](https://img.shields.io/badge/AI-Google%20Gemini-8E75B2?style=for-the-badge\&logo=googlegemini\&logoColor=white)"/>
\<img src="[https://img.shields.io/badge/Backend-Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white](https://img.shields.io/badge/Backend-Node.js-339933?style=for-the-badge\&logo=nodedotjs\&logoColor=white)"/>
\<img src="[https://img.shields.io/badge/Database-Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black](https://img.shields.io/badge/Database-Firebase-FFCA28?style=for-the-badge\&logo=firebase\&logoColor=black)"/>

\<br/>\<br/>

# FITNEXA

### **AI-Powered Fitness & Wellness Platform**

*Train Smarter. Stay Consistent. Live Better.*

\<br/>



\




### 📲 [**DOWNLOAD FITNEXA ANDROID APK**](https://github.com/deepkumar3733-gif/FITNEXA/releases/latest/download/app-release.apk)

[View All Releases](https://github.com/deepkumar3733-gif/FITNEXA/releases)

\</div>

---

## What is FITNEXA?

FITNEXA is an AI-powered fitness and wellness platform designed to bring workout tracking, nutrition guidance, hydration tracking, personal progress, and AI assistance together in one application.

Built using **React 19, TypeScript, Firebase, Google Gemini AI, and Capacitor 9**, FITNEXA supports both Web and Android platforms.

Whether you want to explore workouts, create your own routines, track hydration, monitor your progress, or interact with an AI fitness trainer, FITNEXA provides everything in one modern experience.

---

## Screenshots

\<div align="center">

| Home Dashboard                                          | Workout Section                                   | AI Trainer                                          |
| ------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------- |
| \<img src="Screenshot/home-dashboard.jpg" width="240"/> | \<img src="Screenshot/workouts.png" width="240"/> | \<img src="Screenshot/ai-trainer.png" width="240"/> |
| Navigation hub and quick access                         | Exercise library and workout planner              | Gemini-powered AI assistance                        |

\<br/>

| Nutrition                                          | Progress                                          | Profile                                          |
| -------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------ |
| \<img src="Screenshot/nutrition.png" width="240"/> | \<img src="Screenshot/progress.png" width="240"/> | \<img src="Screenshot/profile.png" width="240"/> |
| Hydration and meal ideas                           | Workout and activity tracking                     | Personal information and preferences             |

\</div>

---

## Features

### 🤖 AI Fitness Trainer

Interactive fitness and wellness conversations powered by the **Google Gemini API**.

- Ask questions about workouts and exercises.
- Get beginner-friendly fitness guidance.
- Explore hydration and recovery advice.
- Get balanced meal ideas.
- Receive guidance using saved profile context.

### 🔐 Authentication & Account Management

Secure authentication powered by **Firebase Authentication**.

- Email and password registration.
- Email and password login.
- Google Sign-In.
- Forgot-password functionality.
- Persistent authentication sessions.

**Google Sign-In supports both platforms:**

- **Web:** Firebase Google Authentication using redirect-based sign-in.
- **Android:** Native Google Sign-In using Capacitor Firebase Authentication.

### 🏋️ Workout Tracking & Planner

- Explore the built-in exercise library.
- Run exercise timers.
- Track completed workout sessions.
- Monitor workout duration.
- Create custom workout plans.
- Edit and delete saved routines.

### 🥗 Nutrition & Hydration

- Track daily water intake.
- Add or remove water glasses.
- Explore meal ideas.
- Browse Breakfast, Lunch, Dinner, and Snacks.
- Get practical wellness tips.

### 📊 Progress Dashboard

Monitor your activity and consistency through:

- Completed workouts.
- Total workout minutes.
- Daily water intake.
- Saved progress data.

User information and progress are stored using **Cloud Firestore**.

### 👤 Personal Profile

Manage your personal fitness information:

- Name and age.
- Height and weight.
- Experience level.
- Workout location.
- Fitness interests.
- Daily activity level.
- Profile photo.

### 🌌 Modern Navigation & UI

- Dark-themed interface.
- Neon green accents.
- Interactive 3D-inspired navigation.
- Responsive desktop and mobile layouts.
- Dedicated sections for workouts, nutrition, AI, progress, and profile.

---

## Tech Stack

| Layer                 | Technology                                   |
| --------------------- | -------------------------------------------- |
| Frontend              | React 19                                     |
| Language              | TypeScript                                   |
| Build Tool            | Vite                                         |
| Styling               | CSS3                                         |
| Authentication        | Firebase Authentication                      |
| Google Authentication | Firebase + Capacitor Firebase Authentication |
| Database              | Cloud Firestore                              |
| AI                    | Google Gemini API                            |
| Backend               | Node.js + Express.js                         |
| Mobile Framework      | Capacitor 9.2.1                              |
| Android               | Android Native Project                       |
| CI/CD                 | GitHub Actions                               |

---

## Architecture

FITNEXA combines a React frontend, Firebase services, and an Express backend for AI functionality.

```text
FITNEXA
  |
  +-- React Frontend
  |     |
  |     +-- Authentication
  |     |     +-- Email / Password
  |     |     +-- Google Sign-In
  |     |
  |     +-- Cloud Firestore
  |     |     +-- User Profiles
  |     |     +-- Workout Progress
  |     |     +-- Hydration Data
  |     |
  |     +-- Workout Planner
  |     +-- Nutrition
  |     +-- AI Trainer
  |     +-- Progress Dashboard
  |
  +-- Express Backend
  |     |
  |     +-- Google Gemini API
  |
  +-- Capacitor Android
        |
        +-- Native Google Authentication
        +-- Android Application
```

### Android Build Pipeline

```text
React + TypeScript
        |
        v
    Vite Build
        |
        v
   Capacitor Sync
        |
        v
  Android Project
        |
        v
  GitHub Actions
        |
        v
     APK Build
```

---

## Download & Install

Want to try FITNEXA on Android?

### Download

[**Download FITNEXA Android APK**](https://github.com/deepkumar3733-gif/FITNEXA/releases/latest/download/app-release.apk)

Browse all available versions:

[**FITNEXA GitHub Releases**](https://github.com/deepkumar3733-gif/FITNEXA/releases)

### Installation

1. Open the APK download link on your Android device.
2. Download the APK file.
3. Open the downloaded file.
4. If Android asks, allow installation from that source.
5. Tap Install.
6. Open FITNEXA.

> **Note:** Download links become available when a corresponding APK has been uploaded to GitHub Releases. The debug APK is intended for testing, not as a signed production release.

---

## Getting Started

### Prerequisites

- Node.js 24 or newer.
- npm.
- Git.
- Firebase project.
- Google Gemini API key.

### 1. Clone Repository

```bash
git clone https://github.com/deepkumar3733-gif/FITNEXA.git

cd FITNEXA
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Firebase

Create a Firebase project using the [Firebase Console](https://console.firebase.google.com/).

Enable:

- Firebase Authentication.
- Email/Password provider.
- Google provider.
- Cloud Firestore.

Configure your Firebase credentials in:

```text
src/firebase.ts
```

For Google Sign-In, configure the required OAuth settings and authorized domains in Firebase.

For Android, configure the Android app in Firebase and ensure its package name and SHA certificate fingerprints are correctly registered.

### 4. Configure Gemini AI

Create a `.env` file in the project root.

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
```

Get your API key from [Google AI Studio](https://aistudio.google.com/apikey).

> Never commit `.env` files or private API keys to GitHub.

### 5. Start Backend

```bash
node server/server.js
```

The local backend runs on:

```text
http://localhost:3001
```

### 6. Start Frontend

Open a second terminal:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

---

## Building the Android APK

### Build Web Application

```bash
npm run build
```

### Sync Capacitor

```bash
npx cap sync android
```

### Build Debug APK

```bash
cd android

./gradlew assembleDebug
```

The generated debug APK is located at:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Roadmap

- [x] React 19 + TypeScript frontend.
- [x] Firebase Authentication.
- [x] Email/password registration and login.
- [x] Google Sign-In on Web.
- [x] Google Sign-In on Android.
- [x] Cloud Firestore integration.
- [x] AI Trainer integration with Google Gemini.
- [x] Workout tracking.
- [x] Custom workout planner.
- [x] Nutrition and hydration tracker.
- [x] Progress dashboard.
- [x] Personal profile management.
- [x] Capacitor Android integration.
- [x] GitHub Actions APK workflow configuration.
- [ ] Final automated APK release verification.
- [ ] Signed production APK.
- [ ] More detailed progress analytics.
- [ ] Google Play Store release.

---

## Project Structure

```text
FITNEXA/
├── .github/
│   └── workflows/
│       └── build-apk.yml
│
├── android/
│   └── Capacitor Android project
│
├── Screenshot/
│   └── Application screenshots
│
├── server/
│   └── server.js
│
├── src/
│   ├── App.tsx
│   ├── App.css
│   └── firebase.ts
│
├── public/
├── capacitor.config.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## Contributing

Contributions, bug reports, and feature suggestions are welcome.

If you discover an issue or have an idea to improve FITNEXA, open a GitHub issue to discuss it.

---

## License

No open-source license has been selected for this repository yet.

---

\<div align="center">

Built with 💚 by **Deepak**

\<br/>

BS Mathematics with AI · 2026

\<br/>

*If you like this project, consider giving it a ⭐ on GitHub.*

\<br/>

[GitHub Repository](https://github.com/deepkumar3733-gif/FITNEXA) · [Report an Issue](https://github.com/deepkumar3733-gif/FITNEXA/issues)

\</div>
