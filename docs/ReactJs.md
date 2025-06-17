# Neophodni alati i paketi za pokretanje aplikacije u React.js

Ovaj projekat koristi **React.js** zajedno sa **Vite** kao razvojnim okruženjem za brzo pokretanje aplikacije i moderni frontend razvoj.

---

## 1. Instalacija Node.js

Da biste koristili React, neophodno je da na vašem sistemu bude instaliran **Node.js**, koji uključuje i **npm** (Node Package Manager).

Proverite verziju Node.js-a komandom:
```bash
node --version
```

Proverite verziju npm-a:
```bash
npm --version
```

Ako Node.js nije instaliran, možete ga preuzeti sa zvanične stranice:  
[https://nodejs.org/en/download](https://nodejs.org/en/download)

> ✅ Preporučene verzije: **Node 18.x** ili **LTS verzija**

---

## 2. Kreiranje React aplikacije pomoću Vite-a

Za brzo i moderno pokretanje aplikacije koristi se alat **Vite**.

Preporučeni način (bez globalne instalacije):

```bash
npm create vite@latest naziv-aplikacije -- --template react
```

Zamenite `naziv-aplikacije` željenim imenom projekta.  
Pratite korake koje Vite automatski nudi (odabir template-a, jezik, itd).

---

## 3. Editor i ekstenzije

**Preporuka:** [Visual Studio Code](https://code.visualstudio.com/)

### Preporučene ekstenzije za React razvoj:

- **ES7+ React/Redux/React-Native snippets** (Brže pisanje React koda preko kratkih komandi)
- **Prettier – Code formatter**              (Automatsko formatiranje koda)                   
- **Simple React Snippets**                  (Korisne prečice i šabloni za React kod)                    
- **Error Lens**                             (Prikaz grešaka direktno unutar koda)                

Instalirajte ih putem VS Code panela (`Ctrl+Shift+X`).

---

## 4. Pokretanje aplikacije

U terminalu uđite u folder projekta:
```bash
cd naziv-aplikacije
```

Instalirajte sve pakete neophodne za rad aplikacije:
```bash
npm install
```

Pokrenite aplikaciju:
```bash
npm run dev
```

Nakon toga se aplikacija otvara u podrazumevanom pretraživaču (npr. `http://localhost:5173`).

---

## 5. Neki od osnovnih koncepata React-a

### JSX

JSX izgleda kao HTML unutar JavaScript-a, ali nije regularan HTML. Na primer:

```jsx
const App = () => <h1>Zdravo, React!</h1>;
```

---

### Komponente

React aplikacija se sastoji od **komponenti**. Postoje dve vrste:
- **Funkcionalne komponente** (preporučene)
- **Komponente tipa klasa** (tradicionalni pristup; i dalje podržane, ali se ređe koriste u novom kodu)

- Primer funkcionalne komponente:
```jsx
function Pozdrav({ ime }) {
  return <h2>Zdravo, {ime}!</h2>;
}
```

---

### React Router

Za navigaciju između stranica koristi se biblioteka [React Router](https://reactrouter.com/).

Instalacija:
```bash
npm install react-router-dom
```

Primer rute:
```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';

<BrowserRouter>
  <Routes>
    <Route path="/" element={<Pocetna />} />
    <Route path="/o-nama" element={<ONama />} />
  </Routes>
</BrowserRouter>
```

---

## 6. Deployment aplikacije

Nakon razvoja i testiranja, React aplikaciju je potrebno postaviti online kako bi bila dostupna korisnicima putem interneta. Ovaj proces se naziva deployment.

Za React projekte, deployment je najčešće vrlo jednostavan, zahvaljujući platformama koje omogućavaju brzo i besplatno objavljivanje aplikacija. Neki od najčešće korišćenih servisa su:

- **Vercel** (https://vercel.com/)
- **Netlify** (https://www.netlify.com/)
- **GitHub Pages** – putem `gh-pages` paketa

---

# Preporučene biblioteke

| Biblioteka               | Namena                           |
|--------------------------|----------------------------------|
| **axios**                | HTTP zahtevi                     |
| **react-router-dom**     | Navigacija između stranica       |
| **react-icons**          | Ikonice                          |
| **tailwindcss**          | Utility-first CSS framework      |
| **react-hook-form**      | Jednostavno upravljanje formama  |

---

#  Resursi

-  [React zvanična dokumentacija](https://react.dev/)
-  [Vite dokumentacija](https://vitejs.dev/guide/)
-  [React Router dokumentacija](https://reactrouter.com/)
-  [JavaScript Info](https://javascript.info/)
-  [MDN Web Docs](https://developer.mozilla.org/)

---




