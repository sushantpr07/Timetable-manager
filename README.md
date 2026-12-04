<div align="center">

# 🌿 Dayleaf — Personal Timetable & Focus Planner

### A lightweight, zero-backend daily timetable app with a clean landing page, local storage persistence, and dark/light themes.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://timetablemanager-five.vercel.app)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#tech-stack)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](#tech-stack)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#tech-stack)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge)](LICENSE)

[**🚀 Open Live App**](https://timetablemanager-five.vercel.app)

</div>

---

## ✨ Overview

**Dayleaf** is a fast, distraction-free personal timetable and task planner that runs completely in your browser. It requires **no account, no backend, no API keys, and no installation**—your schedule and theme preferences stay private on your device via `localStorage`.

## 📋 Features

- **Multiple Views:** Switch seamlessly between **Day**, **Week**, and **Month** views.
- **Full Task Management:** Add, edit, complete, and delete tasks with date, time, duration, category, and optional notes.
- **Search & Filtering:** Quickly search tasks or filter your day by category.
- **Progress & Focus:** Weekly completion summaries, gentle streak tracking, and a dedicated focus view.
- **Themes & Responsive Design:** Polished **Dark** and **Light** themes tailored for both desktop and mobile screens.
- **First-Visit Sample Plans:** Preloaded sample schedule on first visit with one-click clear/restore in Settings.

## 🚀 Run Locally

No build tools or package managers required:

```bash
# 1. Clone the repository
git clone https://github.com/sushantpr07/Timetable-manager.git
cd Timetable-manager
```

Open `index.html` directly in any modern browser to view the landing page, then click **Open planner** to launch `app.html`.

## 🛠️ Tech Stack

- **Frontend:** Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Storage:** Browser `localStorage`
- **Hosting:** Vercel (`vercel.json`)

## 📁 Project Structure

```text
Timetable-manager/
├── index.html       # Public landing page
├── landing.css      # Landing page styles
├── landing.js       # Landing page interactions
├── app.html         # Main timetable planner interface
├── styles.css       # Planner styles & dark/light themes
├── app.js           # Planner state, views, search, streaks & localStorage
├── DESIGN.md        # Design notes
├── PLAN.md          # Implementation plan
└── vercel.json      # Vercel static deployment config
```

## 📄 License

This project is licensed under the [MIT License](LICENSE).
