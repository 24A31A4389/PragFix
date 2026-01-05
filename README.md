# PragFix – Smart Campus Issue Reporting

PragFix is a smart campus maintenance platform that lets students and staff report issues, automatically categorize them with AI, and track resolution status in real time. It is built with Vite, React, TypeScript, Firebase, and Google Gemini.

---

## Project Info

- **Live site:** https://pragfix-572bc.web.app
- **Repository:** https://github.com/MeghanaSahithi-Kandala/campusfix-smart-campus-fixes
- **Author:** Meghana Sahithi Kandala

PragFix is currently deployed on Firebase Hosting at the URL above.

---

## Features

- **Fast issue reporting**
  - Submit issues with location, description, and optional photo.
  - Support for anonymous reports when students don’t want to reveal identity.
- **AI‑powered triage**
  - Gemini predicts issue **severity** (`low` → `critical`).
  - Classifies each report by **category** (electrical, plumbing, housekeeping, security, other).
  - Detects **type** (breakdown, leak, safety, maintenance, other) with an explanation.
- **Student portal**
  - “My Reports” view filtered by the logged‑in user.
  - Status tracking for each issue (submitted, assigned, in progress, fixed).
  - Estimated completion time (ETA) cards for issues with deadlines.
- **Staff & admin portal**
  - Role‑based access for staff (electrician, plumber, housekeeping, carpenter, security).
  - Department‑wise views and analytics.
- **Analytics**
  - Open issues by status, severity, type, location, and department.
  - Basic savings estimation (power/money) for fixed issues.
- **Notifications**
  - Firebase Cloud Messaging integration prepared for push notifications.

---

## Tech Stack

- **Frontend**
  - Vite
  - React + TypeScript
  - shadcn/ui
  - Tailwind CSS
- **Backend & Infra**
  - Firebase Authentication
  - Cloud Firestore
  - Firebase Cloud Messaging (FCM)
  - Firebase Hosting
- **AI**
  - Google Gemini API (`gemini-2.5-flash`) via `@google/generative-ai` JS SDK

---

## Local Development

### Prerequisites

- Node.js (LTS) and npm  
- A Firebase project with a Web App  
- A Gemini API key from Google AI Studio

### 1. Clone and install

```bash
git clone https://github.com/MeghanaSahithi-Kandala/campusfix-smart-campus-fixes.git
cd campusfix-smart-campus-fixes
npm install

