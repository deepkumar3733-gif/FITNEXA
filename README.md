<div align="center">

<img src="https://img.shields.io/badge/Platform-Android%20%7C%20Web-3DDC84?style=for-the-badge&logo=android&logoColor=white"/>
<img src="https://img.shields.io/badge/Frontend-React%2019-61DAFB?style=for-the-badge&logo=react&logoColor=black"/>
<img src="https://img.shields.io/badge/Language-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white"/>
<img src="https://img.shields.io/badge/AI-Google%20Gemini-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white"/>
<img src="https://img.shields.io/badge/Backend-Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white"/>
<img src="https://img.shields.io/badge/Database-Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black"/>

<br/><br/>

# 🟢 FITNEXA

### AI-Powered Fitness & Wellness Platform

**Train Smarter. Stay Consistent. Live Better.**

A modern fitness and wellness application combining AI assistance, workout tracking, nutrition guidance, and personal progress monitoring in one place.

<br/>

[![Status](https://img.shields.io/badge/Status-Active%20Development-brightgreen?style=flat-square)]()
[![Capacitor](https://img.shields.io/badge/Capacitor-9.2.1-119EFF?style=flat-square&logo=capacitor)](https://capacitorjs.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Integrated-FFCA28?style=flat-square&logo=firebase)](https://firebase.google.com/)
[![AI](https://img.shields.io/badge/AI-Gemini-8E75B2?style=flat-square)](https://ai.google.dev/)

<br/>

### 📲 Android APK

**Download:** Open the repository's GitHub Actions tab and download the latest `FITNEXA-debug-apk` artifact.

[![Build Android APK](https://img.shields.io/badge/Build-Android%20APK-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://github.com/deepkumar3733-gif/FITNEXA/actions)

<br/>

</div>

---

## 🚀 About FITNEXA

FITNEXA is an AI-powered fitness and wellness application designed to make fitness guidance, workout planning, and personal progress tracking accessible through a modern interface.

Instead of using multiple applications for different fitness activities, FITNEXA brings important tools together in one platform.

The application combines a modern React interface, Firebase cloud services, and Google's Gemini AI to provide an interactive experience.

Built with a dark interface, modern visual elements, and a distinctive 3D navigation experience, FITNEXA aims to make fitness tracking simple and engaging.

---

## ✨ Features

### 🤖 AI Fitness Trainer

- AI-powered fitness and wellness conversations.
- Personalized suggestions based on available profile information.
- Interactive AI chat interface.
- Powered by Google Gemini API.
- Beginner-friendly fitness guidance.

### 🏋️ Workout Tracking

- Workout exercise library.
- Exercise timers.
- Workout completion tracking.
- Workout duration tracking.
- Workout planner.
- Create, edit, and delete workout plans.
- Save completed workout sessions.

### 🥗 Nutrition & Wellness

- Nutrition guidance.
- Water intake tracker.
- Daily hydration progress.
- Wellness recommendations.
- Simple nutrition-related assistance.

### 📊 Progress Dashboard

- Track completed workouts.
- Monitor workout minutes.
- View personal activity progress.
- Track water intake.
- Store progress information using Firebase Firestore.

### 👤 Personal Profile

- Create an account and sign in.
- Edit profile information.
- Profile picture upload and removal.
- Personal fitness preferences.
- Save profile information in Firestore.
- Secure account authentication through Firebase Authentication.

### 🔐 Authentication

- Email and password registration.
- Login system.
- Forgot password functionality.
- Firebase Authentication integration.

### 🌌 Modern 3D Navigation

- Interactive 3D-inspired navigation.
- Five main application destinations.
- Smooth navigation experience.
- Modern dark UI.
- Responsive application layout.

---

## 🖼️ Screenshots

<div align="center">

| Home Dashboard | Workout Section | AI Trainer |
|:---:|:---:|:---:|
| Add screenshot | <img src="./screenshots/workouts.png" alt="Workouts Screen" width="260"/> | <img src="./screenshots/ai-trainer.png" alt="AI Trainer Screen" width="260"/> |

| Nutrition | Progress | Profile |
|:---:|:---:|:---:|
| <img src="./screenshots/nutrition.png" alt="Nutrition Screen" width="260"/> | <img src="./screenshots/progress.png" alt="Progress Screen" width="260"/> | <img src="./screenshots/profile.png" alt="Profile Screen" width="260"/> |

</div>

| Home Dashboard | Workout Section | AI Trainer |
|:---:|:---:|:---:|
| Add screenshot | Add screenshot | Add screenshot |

| Nutrition | Progress | Profile |
|:---:|:---:|:---:|
| Add screenshot | Add screenshot | Add screenshot |

</div>

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 19 | User interface |
| Language | TypeScript | Type-safe development |
| Build Tool | Vite | Fast development and production builds |
| Styling | CSS3 | Application design |
| Authentication | Firebase Auth | User authentication |
| Database | Cloud Firestore | Cloud data storage |
| AI | Google Gemini API | AI-powered assistant |
| Backend | Node.js | Server runtime |
| API Framework | Express.js | AI API endpoints |
| Mobile Framework | Capacitor 9 | Android application |
| Version Control | Git & GitHub | Source code management |
| CI/CD | GitHub Actions | Automated Android APK builds |

---

## 🏗️ Architecture

FITNEXA uses a React-based frontend connected to Firebase services and a separate Express backend for AI communication.

**Application flow:**

```text
                 FITNEXA
                    |
                    |
              React Frontend
                    |
        +-----------+-----------+
        |           |           |
     Firebase    AI Trainer   Navigation
        |           |
        |        Express API
        |           |
        |       Google Gemini
        |
   +----+----------------+
   |                     |
Firebase Auth       Firestore
   |                     |
Login / Signup      User Data
                    Workouts
                    Progress
                    Water Data
```

### Android Application

```text
React + TypeScript
        |
        v
      Vite
        |
        v
    Production Build
        |
        v
    Capacitor 9
        |
        v
    Android Project
        |
        v
      APK
```

---

## 📂 Project Structure

```text
FITNEXA/
│
├── .github/
│   └── workflows/
│       └── build-apk.yml
│
├── android/
│   └── Android application project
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
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── .gitignore
├── index.html
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

- Node.js 24 or newer
- npm
- Git
- A Firebase project
- Google Gemini API key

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

Create a Firebase project:

https://console.firebase.google.com/

Configure Firebase Authentication and Cloud Firestore.

Add your Firebase configuration to the frontend Firebase configuration file.

### 4. Configure Gemini AI

Create a Gemini API key:

https://aistudio.google.com/apikey

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
```

**Important:** Never upload your `.env` file or private API keys to GitHub.

### 5. Start the Backend

Open a terminal:

```bash
node server/server.js
```

Backend runs on:

```text
http://localhost:3001
```

### 6. Start the Frontend

Open another terminal:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

---

## 📱 Building the Android APK

FITNEXA uses Capacitor to convert the web application into an Android application.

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

The APK will be generated at:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

### ☁️ Automated APK Build with GitHub Actions

FITNEXA includes a GitHub Actions workflow.

Every push to the `main` branch can trigger an automated Android build.

The workflow:

1. Checks out the repository.
2. Installs Node.js.
3. Configures Java.
4. Installs npm dependencies.
5. Builds the React application.
6. Synchronizes Capacitor.
7. Generates the Android debug APK.
8. Uploads the APK as a GitHub Actions artifact.

**Download your APK:**

https://github.com/deepkumar3733-gif/FITNEXA/actions

---

## 🔒 Security

FITNEXA follows basic development security practices:

- Environment variables for backend API keys.
- `.env` excluded from Git.
- Firebase Authentication.
- Separate backend API for Gemini requests.
- GitHub Actions for automated builds.

**Note:** Firebase security rules and backend deployment configuration should be reviewed before production release.

---

## 🗺️ Roadmap

- [x] React frontend
- [x] Firebase Authentication
- [x] Cloud Firestore integration
- [x] AI Trainer integration
- [x] Workout tracking
- [x] Nutrition section
- [x] Water tracker
- [x] Progress dashboard
- [x] Personal profile
- [x] Workout planner
- [x] Capacitor Android integration
- [x] GitHub Actions APK workflow
- [ ] Online AI backend deployment
- [ ] Signed production APK
- [ ] Additional wellness features
- [ ] More detailed progress analytics
- [ ] Google Play Store release

---

## ⚠️ Important Notes

- FITNEXA is currently under active development.
- The Android APK generated through the current workflow is a debug build.
- The AI backend must be deployed to an accessible server for AI functionality in an installed Android application.
- Firebase and Gemini usage may have quotas or charges depending on the selected plan and usage.
- Features and interfaces may change as development continues.

---

## 🤝 Contributing

Contributions, suggestions, and feedback are welcome.

If you discover a bug or have an idea for a new feature, open an issue in the repository.

Pull requests are also welcome.

---

## 📄 License

No open-source license has been selected for this repository yet.

---

<div align="center">

## FITNEXA

**Train Smarter. Stay Consistent. Live Better.**

Built with 💚 and technology.

[GitHub Repository](https://github.com/deepkumar3733-gif/FITNEXA) · [Report an Issue](https://github.com/deepkumar3733-gif/FITNEXA/issues)

</div>
