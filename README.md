# 🎵 Auraluxe Music

> **Experience music like never before.** > A premium, full-stack music streaming platform featuring immersive 3D visuals, multi-source audio aggregation, and a sleek modern interface.

![Auraluxe Banner](/public/placeholder-logo.png)

## ✨ Overview

**Auraluxe** is a modern web application built to deliver a high-fidelity listening experience. Unlike standard players, it combines robust playlist management with atmospheric 3D background elements powered by Three.js. It aggregates music metadata from multiple sources (Deezer, iTunes, YouTube, Last.fm) to provide a vast library of tracks.

## 🚀 Key Features

* **🎧 Immersive UI:** Sleek, dark-themed interface with real-time **3D background particles** (React Three Fiber).
* **🔍 Universal Search:** Aggregates search results from **Deezer, iTunes, YouTube, and Last.fm** into a single unified list.
* **Mz Audio Player:** Full-featured player with Shuffle, Repeat, Volume, and Progress control.
* **ww Playlist Management:** Create, edit, and share playlists. Support for public and private collections.
* **❤️ User Library:** Save "Liked Songs" and track "Recently Played" history automatically.
* **🛡️ Admin Dashboard:** Dedicated admin panel for user management, role assignment, and platform analytics.
* **🔐 Secure Authentication:** JWT-based authentication with role-based access control (User, Moderator, Admin).
* **📱 Responsive Design:** Fully responsive layout with a collapsible sidebar for mobile and desktop.

## 🛠️ Tech Stack

### Frontend
* **Framework:** [Next.js 15](https://nextjs.org/) (App Router)
* **Language:** TypeScript
* **Styling:** [Tailwind CSS](https://tailwindcss.com/) & [Shadcn UI](https://ui.shadcn.com/)
* **Visuals:** [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) (Three.js)
* **State Management:** React Context API (Auth & Audio)

### Backend
* **Runtime:** Node.js & Express.js
* **Database:** MongoDB (Mongoose ODM)
* **Authentication:** JSON Web Tokens (JWT) & Bcrypt

## ⚙️ Getting Started

Follow these steps to set up the project locally.

### Prerequisites
* Node.js (v18+ recommended)
* MongoDB (Local or Atlas connection string)

### 1. Clone the Repository
```bash
git clone [https://github.com/harsh00198/auraluxe-music.git](https://github.com/harsh00198/auraluxe-music.git)
cd auraluxe-music
