# Integration: Code 404 — Easy Reader

A beautiful, mobile-friendly web reader for **Integration: Code 404**, a LitRPG novel.

## 📖 Arc 1: The Tutorial (Chapters 1-6)

> *"When the sky cracked open, the Tutorial began."*

Monica Galloway was a stay-at-home mom with two kids and a husband stuck in traffic when reality shattered. Now she's a PRFKEA—whatever that means—fighting to keep her family alive in a world that's been turned into someone else's video game.

**~29,000 words** | **6 Chapters** | **Arc 1 Complete**

## ✨ Features

- 🌙 **Dark/Light Theme** — Toggle between reading modes
- 📱 **Mobile Responsive** — Read on any device
- 🔤 **Adjustable Font Size** — A+/A- controls for comfortable reading
- 📑 **Chapter Navigation** — Sidebar + swipe gestures on mobile
- 💾 **Reading Progress** — Automatically saves your place
- ⌨️ **Keyboard Navigation** — Arrow keys to navigate chapters
- 🎮 **Styled System Notifications** — The blue boxes look just right

## 🚀 Live Demo

**Read online:** [Your GitHub Pages URL here]

## 🛠️ Local Development

1. Clone this repository
2. Serve the files with any static server:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx serve .
   
   # Using PHP
   php -S localhost:8000
   ```
3. Open `http://localhost:8000` in your browser

## 📁 File Structure

```
_reader/
├── index.html      # Main HTML file
├── styles.css      # All styling
├── book.js         # Reader logic
├── content.md      # Book content (Chapters 1-6)
└── README.md       # This file
```

## 📱 GitHub Pages Deployment

1. Create a new GitHub repository
2. Push this folder to the repository
3. Go to **Settings** → **Pages**
4. Set source to **Deploy from a branch** → **main** → **/ (root)**
5. Wait ~2 minutes for deployment
6. Your reader will be live at `https://[username].github.io/[repo-name]/`

## 📄 License

Content © [Author]. Reader code is free to use.
