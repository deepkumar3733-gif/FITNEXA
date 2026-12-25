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
[![React](https://img.shields.io/badge/React-19-61DAFB.svg?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Enabled-3178C6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Capacitor](https://img.shields.io/badge/Capacitor-9.2.1-119EFF.svg)](https://capacitorjs.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Integrated-FFCA28.svg?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![AI](https://img.shields.io/badge/AI-Google%20Gemini-8E75B2.svg)](https://ai.google.dev/)

<br/>

[![Download APK](https://img.shields.io/badge/Download-Android%20APK-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://github.com/deepkumar3733-gif/FITNEXA/releases/latest/download/app-release.apk)

### 📲 **[DOWNLOAD FITNEXA ANDROID APK](https://github.com/deepkumar3733-gif/FITNEXA/releases/latest/download/app-release.apk)**

[View All Releases](https://github.com/deepkumar3733-gif/FITNEXA/releases)

<br/>

**Available for Web & Android**

</div>

---

## What is FITNEXA?

Most fitness applications require users to switch between different tools for workouts, nutrition, hydration, progress tracking, and fitness guidance.

**FITNEXA** brings these essential features together in one modern, AI-powered fitness and wellness platform.

Built with **React 19, TypeScript, Firebase, Google Gemini AI, Node.js, Express.js, and Capacitor 9**, FITNEXA provides a unified experience across Web and Android.

From exploring workouts and creating personalized routines to tracking hydration, monitoring progress, and interacting with an AI fitness trainer, FITNEXA helps users manage their fitness journey in one place.

---

## Screenshots

<div align="center">

### 🏠 Home & Dashboard

| Home Screen | Dashboard |
|:---:|:---:|
| <img src="Screenshot/Home.png" width="260"/> | <img src="Screenshot/Dashboard.png" width="260"/> |
| Main application experience | Quick access and navigation |

<br/>

### 💪 Workouts & AI Coach

| Workouts | AI Fitness Coach |
|:---:|:---:|
| <img src="Screenshot/WorkOuts.png" width="260"/> | <img src="Screenshot/Coach.png" width="260"/> |
| Exercise library and workout planner | Gemini-powered AI assistance |

<br/>

### 🥗 Nutrition & Progress

| Nutrition | Progress |
|:---:|:---:|
| <img src="Screenshot/Nutrition.png" width="260"/> | <img src="Screenshot/Progress.png" width="260"/> |
| Hydration and meal ideas | Activity and workout tracking |

</div>

---

## Features

### 🤖 AI Fitness Trainer

An interactive AI assistant powered by the **Google Gemini API**.

- Ask fitness and wellness questions.
- Explore beginner-friendly exercises.
- Get general workout guidance.
- Learn about hydration and recovery.
- Explore balanced meal ideas.
- Receive responses using relevant saved profile information.

### 🔐 Authentication & Account Management

Secure user authentication through **Firebase Authentication**.

- Email and password registration.
- Email and password login.
- Google Sign-In.
- Forgot-password functionality.
- Persistent login sessions.

**Google Authentication supports both platforms:**

| Platform | Authentication Method |
|---|---|
| Web | Firebase Google Sign-In with redirect |
| Android | Native Google Sign-In using Capacitor Firebase Authentication |

### 🏋️ Workout Tracking & Planner

A dedicated workout section for exploring and managing exercise routines.

- Built-in exercise library.
- Exercise timers.
- Workout completion tracking.
- Workout duration tracking.
- Custom workout plan creation.
- Edit and delete saved workout plans.

### 🥗 Nutrition & Hydration

Simple tools to support everyday nutrition and hydration awareness.

- Daily water intake tracking.
- Add and remove water glasses.
- Meal ideas for Breakfast, Lunch, Dinner, and Snacks.
- General nutrition guidance.
- Practical wellness tips.

### 📊 Progress Dashboard

Track your activity and consistency through saved progress information.

- Completed workouts.
- Total workout minutes.
- Water intake tracking.
- Saved user progress.
- Cloud-based data storage.

### 👤 Personal Profile

Manage your personal fitness profile.

- Name and age.
- Height and weight.
- Fitness experience level.
- Workout location preference.
- Fitness interests.
- Daily activity level.
- Profile photo upload and management.

### 🌌 Modern User Interface

A modern, dark-themed interface designed for desktop and mobile screens.

- Dark UI with neon green accents.
- Interactive 3D-inspired navigation.
- Responsive layouts.
- Dedicated application sections.
- Smooth navigation experience.

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 19 | Component-based user interface |
| Language | TypeScript | Type safety and maintainability |
| Build Tool | Vite | Fast development and production builds |
| Styling | CSS3 | Responsive UI and visual design |
| Authentication | Firebase Authentication | User login and registration |
| Google Login | Firebase + Capacitor | Google authentication on Web and Android |
| Database | Cloud Firestore | User profiles and progress storage |
| AI | Google Gemini API | AI-powered fitness assistant |
| Backend | Node.js | Backend runtime |
| API Framework | Express.js | AI backend API |
| Mobile | Capacitor 9.2.1 | Android application integration |
| CI/CD | GitHub Actions | Automated build workflow |

---

## Architecture

FITNEXA combines a React frontend with Firebase services and a Node.js backend.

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
  |     +-- Personal Profile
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
        |
        v
  GitHub Releases
```

---

## 📦 Download & Install

Want to experience FITNEXA on your Android device?

### Download Android APK

<div align="center">

[![Download FITNEXA](https://img.shields.io/badge/CLICK%20HERE-Download%20FITNEXA%20APK-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://github.com/deepkumar3733-gif/FITNEXA/releases/latest/download/app-release.apk)

**[Browse All FITNEXA Releases](https://github.com/deepkumar3733-gif/FITNEXA/releases)**

</div>

### Installation Steps

1. Open the APK download link on your Android device.
2. Download the latest available APK.
3. Open the downloaded APK file.
4. If Android requests permission, allow installation from that source.
5. Tap **Install**.
6. Open FITNEXA and sign in.

> **Note:** The direct APK download link works when a release containing the file `app-release.apk` is available. Debug builds are intended for testing. A signed production release is a separate build.

---

## Getting Started

Follow these steps to run FITNEXA locally.

### Prerequisites

Make sure you have:

- Node.js 24 or newer.
- npm.
- Git.
- A Firebase project.
- A Google Gemini API key.

### 1. Clone the Repository

```bash
git clone https://github.com/deepkumar3733-gif/FITNEXA.git

cd FITNEXA
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Firebase

Create a Firebase project through the [Firebase Console](https://console.firebase.google.com/).

Enable the following services:

- Firebase Authentication.
- Email/Password sign-in provider.
- Google sign-in provider.
- Cloud Firestore.

Add your Firebase configuration to:

```text
src/firebase.ts
```

For Google Sign-In, configure the required OAuth settings and authorized domains in Firebase.

For Android, register your Android application in Firebase and configure the required SHA certificate fingerprints.

### 4. Configure Gemini AI

Get your Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
```

> Never upload your `.env` file or private API keys to GitHub.

### 5. Start the Backend

```bash
node server/server.js
```

The local backend runs at:

```text
http://localhost:3001
```

### 6. Start the Frontend

Open another terminal:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

---

## Building the Android APK

FITNEXA uses Capacitor to package its web application as an Android application.

### Step 1: Build the Frontend

```bash
npm run build
```

### Step 2: Synchronize Android Project

```bash
npx cap sync android
```

### Step 3: Build Debug APK

```bash
cd android

./gradlew assembleDebug
```

The generated APK will be available at:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Roadmap

- [x] React 19 frontend.
- [x] TypeScript integration.
- [x] Responsive dark-themed UI.
- [x] Firebase Authentication.
- [x] Email/password registration and login.
- [x] Google Sign-In for Web.
- [x] Google Sign-In for Android.
- [x] Cloud Firestore integration.
- [x] AI Trainer with Google Gemini.
- [x] Workout tracking.
- [x] Custom workout planner.
- [x] Nutrition and hydration tracker.
- [x] Progress dashboard.
- [x] Personal profile management.
- [x] Capacitor Android integration.
- [x] GitHub Actions workflow configuration.
- [ ] Final automated APK release verification.
- [ ] Signed production APK.
- [ ] Advanced progress analytics and charts.
- [ ] Google Play Store release.

---

## Project Structure at a Glance

```text
FITNEXA/
│
├── .github/
│   └── workflows/
│       └── build-apk.yml
│
├── android/
│   └── Capacitor Android project
│
├── Screenshot/
│   ├── Home.png
│   ├── Dashboard.png
│   ├── Coach.png
│   ├── Nutrition.png
│   ├── Progress.png
│   └── WorkOuts.png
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
│
├── capacitor.config.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## Contributing

Contributions, bug reports, and feature suggestions are welcome.

If you find a bug or have an idea to improve FITNEXA, feel free to open an issue in the GitHub repository.

---

## License

No open-source license has been selected for this repository yet.

---

<div align="center">

## Built with 💚 by Deepak

**FITNEXA — AI-Powered Fitness & Wellness Platform**

<br/>

BS Mathematics with AI · 2026

<br/>

*If you like this project, consider giving it a ⭐ on GitHub.*

<br/>

[GitHub Repository](https://github.com/deepkumar3733-gif/FITNEXA) · [Report an Issue](https://github.com/deepkumar3733-gif/FITNEXA/issues)

</div>
