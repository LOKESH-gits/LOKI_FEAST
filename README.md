<img src="icons/icon.svg" width="100" alt="LOKI_FEAST logo">

# LOKI_FEAST 🍽️

**Plan Better. Cook Smarter. Enjoy Every Bite.**

A family recipe and meal-planning app that makes everyday cooking simple and organized.

🌐 **[Live Demo](https://loki-feast.netlify.app/)**

![Vegetable biryani](assets/dishes/veg-biryani.webp)

---

## ✨ Project Overview

LOKI_FEAST brings your kitchen into one place. 🏠 Discover dishes, save family recipes, plan the week's meals, check your pantry, build shopping lists and cook step by step.

💡 **From "What should we cook?" to "Dinner is ready!"**

---

## 🚀 Feature Showcase

| Feature | What you can do |
|---|---|
| 🍲 **Recipe Collection** | Explore dishes with food photos |
| 👨‍👩‍👧 **Family Recipes** | Create, edit and manage your own recipes |
| 📅 **Meal Planner** | Plan meals for the week |
| 🥕 **Smart Pantry** | Match ingredients with recipes |
| 🛒 **Shopping List** | Create lists from recipes |
| 👨‍🍳 **Cooking Mode** | Follow instructions step by step |
| ⏱️ **Cooking Timers** | Keep track of cooking times |
| ❤️ **Favourites & Collections** | Save and organize recipes you love |
| 📱 **Responsive Design** | Use it on mobile or desktop |
| 📦 **Installable PWA** | Install it with offline support |
| 💾 **Local Storage** | Keep your data in your browser |
| 🔄 **Data Backup** | Back up and restore your app data |

---

## 📸 Food Gallery

| 🥞 Masala Dosa | 🧀 Paneer Butter Masala | 🍗 Chicken Tikka |
|:---:|:---:|:---:|
| ![Masala dosa](assets/dishes/masala-dosa.webp) | ![Paneer butter masala](assets/dishes/paneer-butter-masala.webp) | ![Chicken tikka](assets/dishes/chicken-tikka.webp) |

| 🫓 Aloo Paratha | 🥣 Idli Sambar | 🍫 Chocolate Cake |
|:---:|:---:|:---:|
| ![Aloo paratha](assets/dishes/aloo-paratha.webp) | ![Idli sambar](assets/dishes/idli-sambar.webp) | ![Chocolate cake](assets/dishes/chocolate-cake.webp) |

---

## 🛠️ Technology Stack

🧱 HTML5  •  🎨 CSS3  •  ⚡ JavaScript

💾 Local Storage  •  ⚙️ Service Workers  •  📱 PWA

🐍 Python build tooling  •  🧪 Node.js testing

---

## 💻 Run Locally

```bash
git clone https://github.com/LOKESH-gits/LOKI_FEAST.git
cd LOKI_FEAST
python3 -m http.server 8080
```

🌐 Open `http://localhost:8080` in your browser.

---

## 🧪 Testing

> ℹ️ The PWA and end-to-end tests need Playwright and Chromium on a supported computer.

```bash
npm run test:logic
npm run test:e2e
node tests/pwa.test.js
```

📄 See [TESTING.md](TESTING.md) for test results and coverage details.

---

## 👨‍💻 Creator

**Created with ❤️ by LOKESH B**  `<LB/>`

⭐ **If you like LOKI_FEAST, give this repository a star!**

---

## 🎨 Creator Studio

**[Open LOKI_FEAST Creator Studio](https://loki-feast.netlify.app/creator/)**

Creator Studio connects LOKI_FEAST with the LOKI_AUTH backend.

Authorized creators can:
- Sign in and verify Creator access.
- Save recipes as drafts.
- Publish recipes to the public Feast API.
- Manage published recipes and collections.
- Publish creator profile information.

### Public recipe synchronization

Published recipes are retrieved from LOKI_AUTH and merged into the main LOKI_FEAST recipe catalogue.

- Built-in and locally created recipes are preserved.
- Existing recipe IDs are checked to avoid duplicates.
- Published recipe details, ingredients, steps and HTTPS photo URLs are synchronized.
- Remote recipes are refreshed from the public API.

### Photo requirements

Local Base64/device photos remain available to the local application. Remote publishing requires an HTTPS image URL accepted by LOKI_AUTH.

### Authentication architecture

The Netlify same-origin proxy forwards:

`/auth-api/*`

to:

`https://loki-auth.onrender.com/api/:splat`

The LOKI_AUTH Render deployment must include `https://loki-feast.netlify.app` in `TRUSTED_ORIGINS`, while preserving other required origins.

---

## 📁 Creator Integration Files

| File | Purpose |
|---|---|
| `creator/index.html` | Creator Studio interface |
| `src/integration.js` | LOKI_AUTH authentication and publishing integration |
| `netlify.toml` | Static hosting and same-origin API proxy |
| `CREATOR_INTEGRATION_NOTES.md` | Integration and deployment documentation |

Rebuild after changing source files:

```bash
python3 build.py pwa
