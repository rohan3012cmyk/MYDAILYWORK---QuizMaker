# 🎯 QuizMaker – Online Quiz Maker

A beginner-friendly, fully functional Online Quiz Maker built with plain **HTML**, **CSS**, and **JavaScript** — no frameworks, no libraries, no backend needed!

---

## 📁 Project Structure

```
quiz-maker/
│
├── index.html      → Main HTML file (all pages/sections)
├── style.css       → All styles and animations
└── script.js       → All logic (auth, quiz creation, taking, results)
```

---
---

## ✨ Features

### 🏠 Home Page
- Welcome message with animated hero section
- Live counters showing total quizzes and registered users
- Feature highlights section
- Buttons to quickly create or browse quizzes

### 🔐 User Authentication
- **Register** a new account with name, username, and password
- **Login** with existing credentials
- Session is saved in the browser (persists on refresh)
- Logout option available from the navbar

> 🔒 User data is stored in `localStorage` — no real backend or server needed.

### ➕ Quiz Creation
- Only logged-in users can create quizzes
- Add a title, description, and category
- Add as many questions as you want
- Each question supports **4 multiple-choice options**
- Mark the correct answer using the radio button
- Remove individual questions easily
- Quiz is saved and instantly visible in the listing

### 📋 Quiz Listing / Browse
- Displays all available quizzes as cards
- **Search** quizzes by title or description
- **Filter** by category (General, Science, Math, History, Sports, Technology, Entertainment)
- 3 sample quizzes are pre-loaded when you first open the app

### ❓ Quiz Taking
- Questions displayed **one at a time**
- Navigate forward and backward between questions
- **Live timer** tracks how long you take
- **Progress bar** shows how far along you are
- Your selected answers are remembered as you navigate

### 🏆 Quiz Results
- Animated **score circle** reveals your result
- Emoji and message based on your performance
- Full **answer review** — see which ones you got right or wrong
- Option to **retake** the quiz or browse more

---

## 🎨 Animations Used

| Animation | Where |
|---|---|
| Fade + slide up | Page transitions |
| Pop in (scale) | Cards, hero elements |
| Wobble | "Quizzes" text in hero |
| Bounce pulse | "Create a Quiz" button |
| Bounce in | Result emoji |
| SVG draw | Score circle on results page |
| Slide right | Option buttons on hover |
| Progress fill | Quiz progress bar |
| Toast pop | Notification messages |
| Counter count-up | Stats on home page |

---

## 🗂️ Categories Available

- 📚 General Knowledge
- 🔬 Science
- ➕ Math
- 🏛️ History
- ⚽ Sports
- 💻 Technology
- 🎬 Entertainment

---

## 💾 Data Storage

This app uses the browser's **`localStorage`** to store all data:

| Key | What it stores |
|---|---|
| `qm_quizzes` | All quizzes (questions, options, answers) |
| `qm_users` | Registered user accounts |
| `qm_currentUser` | Currently logged-in user session |

> Data stays saved even after closing the browser tab. Clearing browser storage will reset the app.

---

## 📱 Responsive Design

The app works on:
- 🖥️ Desktop
- 💻 Laptop
- 📱 Mobile phones
- 📟 Tablets

Layout adjusts automatically using CSS Flexbox, Grid, and media queries.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Page structure and all sections |
| CSS3 | Styling, layout, animations |
| Vanilla JavaScript | Logic, DOM manipulation, localStorage |


---
