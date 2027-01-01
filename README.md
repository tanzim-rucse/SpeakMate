# SpeakMate

**Practice English Speaking with Real People** — a peer-to-peer English speaking & IELTS practice mobile app built with React Native (Expo), PHP REST API, MySQL (TiDB Cloud), and Agora Voice SDK.

---
**Download APK:**
https://expo.dev/artifacts/eas/n4HIM58-5dwyeRJxYHuPH_0Up8daVaasDFxKKGcE8wY.apk



## Problem Statement

Many students and IELTS candidates can read and write English comfortably, yet struggle to speak fluently due to:
- Lack of a consistent speaking partner at home or on campus
- Hesitation and fear of judgment in front of peers
- High cost of coaching centers and unrealistic solo AI text chats

**SpeakMate** connects learners of the same proficiency level in private, in-app audio calls—without sharing phone numbers—paired with IELTS Cue Cards, safety filters, Solo Practice recording, and offline vocabulary tools.

---

## Key Features

- **Level & Safety-First Matchmaking:** Match with peers by proficiency level (`Beginner`, `Intermediate`, `IELTS`) and **Gender Filter** (`Anyone`, `Male Only`, `Female Only`).
- **Live P2P Voice Calls:** Real-time audio calls powered by **Agora Voice SDK** with server-generated RTC tokens (`RtcTokenBuilder2`), mute/speaker controls, live timer, and random **IELTS Cue Cards**.
- **Solo Practice Mode:** Practice independently when offline or solo—2-minute IELTS Part 2 timer, local voice recording, and instant playback (`expo-audio`).
- **Offline Vocabulary & TTS:** Review IELTS vocabulary offline, bookmark hard words (`AsyncStorage`), and listen to pronunciation via Text-to-Speech (`expo-speech`).
- **Profile & Reminders:** Upload a profile picture (displayed on the live call screen) and toggle daily 8:00 PM practice reminders (`expo-notifications`).
- **Post-Call Rating & Moderation:** Rate partners (1–5 stars + tags), block users (`blocks` table prevents future re-matching), and report abuse with automatic account suspension after repeated flags.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Mobile App** | React Native, Expo (SDK 58, Expo Router, Dev/Preview Build) |
| **Voice Calling** | Agora Voice SDK (`react-native-agora`) + PHP `RtcTokenBuilder2` |
| **Mobile APIs** | `expo-audio`, `expo-speech`, `expo-image-picker`, `expo-notifications`, `AsyncStorage` |
| **Backend** | PHP 8.3 REST API (PDO) containerized with Docker on **Render** |
| **Database** | MySQL-compatible **TiDB Cloud** (6 tables: `users`, `match_queue`, `calls`, `blocks`, `reports`, `ratings`) |

---

## Architecture

```
Mobile App (React Native / Expo)
   ├── REST (JSON) ──────────► PHP 8.3 API (Render Docker) ──────► MySQL / TiDB Cloud
   └── Real-Time Audio ──────► Agora Voice Cloud (Tokenized Channels)
```

---

## Project Structure

```text
SpeakMate/
├── app.json                  # Expo config, icons, splash & permissions
├── assets/                   # App icon, adaptive icon & splash screen
├── src/
│   ├── config.ts             # API_BASE, Agora App ID, Cue Cards & Vocabulary data
│   ├── ui.tsx                # Shared theme, buttons, pills, badges & bottom navigation
│   └── app/
│       ├── _layout.tsx       # Stack navigation & notification channel setup
│       ├── index.tsx         # Login & Sign Up screen
│       ├── home.tsx          # Dashboard & matchmaking queue polling
│       ├── call.tsx          # Live Agora voice call + IELTS Cue Card
│       ├── rating.tsx        # Post-call star rating & feedback
│       ├── solo.tsx          # Solo practice timer & local voice recording
│       ├── vocab.tsx         # Offline vocabulary, bookmarks & TTS
│       └── profile.tsx       # Avatar upload, preferences & daily reminder
└── backend/
    ├── Dockerfile            # PHP 8.3 CLI container for Render
    ├── db.php                # PDO connection (local & cloud env vars) + Agora token builder
    ├── register.php          # User registration
    ├── login.php             # Authentication & suspension check
    ├── find_match.php        # Level + gender + block-aware matchmaking
    ├── check_match.php       # Queue polling endpoint
    ├── end_call.php          # Call completion & queue cleanup
    ├── rate_call.php         # Save post-call ratings
    ├── report_block.php      # Block & abuse flagging
    ├── upload_avatar.php     # Base64 profile image upload
    └── agora/                # Official Agora AccessToken2 & RtcTokenBuilder2
```

---

## Screenshots

| Login & Home | Live Call & Cue Card | Solo & Vocabulary |

![alt text](<Screenshot from 2027-01-01 22-46-31.png>) ![alt text](<Screenshot from 2027-01-01 22-46-42.png>) ![alt text](<Screenshot from 2027-01-01 22-46-55.png>) ![alt text](<Screenshot from 2027-01-01 22-49-58.png>) ![alt text](<Screenshot from 2027-01-01 22-50-05.png>) ![alt text](<Screenshot from 2027-01-01 22-50-10.png>)
![alt text](<Screenshot from 2027-01-01 22-49-50.png>)

