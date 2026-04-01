# Smart Campus Notice Board

A next-generation digital notice board system for college campuses. Built using React, Firebase, and Cloudinary. This platform solves the problem of information clutter by providing a categorized real-time feed, a dedicated searchable archive, and web push notifications for subscribed alert categories. 

This project implements standard roles for System Administrators and Students.

## Demo / Presentation
demo link-> https://notice-board-kappa.vercel.app/
<img width="1217" height="795" alt="image" src="https://github.com/user-attachments/assets/d51ab000-a511-4c58-a771-52cc567f0d5f" />

<img width="1120" height="818" alt="image" src="https://github.com/user-attachments/assets/a7e19ff1-9291-41a6-a0c9-dd11359949af" />


# add notice 
<img width="311" height="559" alt="image" src="https://github.com/user-attachments/assets/2e8d0f11-aeaa-4ecf-8648-b4c30a6d29ee" />


# user feed
<img width="1600" height="744" alt="image" src="https://github.com/user-attachments/assets/78d1dd97-c8f9-430e-b3ff-aaba476b6e4d" />





## Technology Stack
- **Frontend**: React (Vite)
- **Styling**: Vanilla CSS (Modern Dynamic UI)
- **Database & Auth**: Firebase Firestore & Firebase Auth
- **File Uploads**: Cloudinary Unsigned Upload API
- **Push Notifications**: Firebase Cloud Messaging (Web Push) + Service Workers

## Setup & Run Locally

1. **Clone & Install Dependencies**
```bash
git clone <your-repo-url>
cd NoticeBoard
npm install
```

2. **Configure Environment Variables**
Copy `.env.example` to `.env` in the root of the React project and provide your API keys:
```env
# Firebase Project Keys
VITE_FIREBASE_API_KEY="..."
VITE_FIREBASE_AUTH_DOMAIN="..."
VITE_FIREBASE_PROJECT_ID="..."
VITE_FIREBASE_STORAGE_BUCKET="..."
VITE_FIREBASE_MESSAGING_SENDER_ID="..."
VITE_FIREBASE_APP_ID="..."

# Firebase Web Push VAPID Key
VITE_FIREBASE_VAPID_KEY="..."

# Cloudinary Setup
VITE_CLOUDINARY_CLOUD_NAME="..."
VITE_CLOUDINARY_UPLOAD_PRESET="..."
```

3. **Start the Development Server**
```bash
npm run dev
```

## System Architecture

### 1. Two-Role System
- **Administrator Role** (`/admin/login`): Secured by Firebase Authentication. Can post notices with Categories, Urgency factors, Expiry Dates and File Attachments (via Cloudinary). Has the ability to globally 'pin' top priority notices and revoke existing notices.
- **Student Role** (`/`): Receives real-time streaming updates using Firestore listeners. Can search notices via keywords, sort by category or urgency, and subscribe to push notifications.

### 2. Push Notifications (FCM)
When a student subscribes to a category (e.g. "Academics"):
- The browser creates an FCM token and stores it in Firestore `subscribers` collection along with their preferences.
- When an admin posts a new notice, the Firebase Cloud Function (`functions/index.js`) listens for `onCreate` triggers. It calculates matching subscriber tokens, and utilizes the Firebase Admin SDK to push notifications through FCM directly to the student's browser.
- Offline students receive their notifications upon next network connection thanks to the `firebase-messaging-sw.js` Service Worker listener.

### 3. File Attachments (Cloudinary)
To keep the backend entirely serverless and reduce bandwidth load on Firebase:
- When an admin selects a file (Image/PDF <= 10MB), our React application hits the Cloudinary Unsigned Upload endpoint.
- Cloudinary accepts the file and returns a `secure_url`.
- This URL alone is stored as `attachmentUrl` in the Firestore Notice payload.

### Database Schema (Firestore)

**1. `notices`**
- `title` (String)
- `description` (String)
- `category` (String)
- `urgency` (String)
- `expiryDate` (Timestamp)
- `attachmentUrl` (String, Optional)
- `isPinned` (Boolean - Global Override Filter)
- `createdAt` (Timestamp)

**2. `subscribers`**
- `token`: (String - Primary Key ID)
- `subscribedCategories` (Array of Strings)
