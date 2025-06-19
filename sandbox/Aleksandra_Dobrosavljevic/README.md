
# Fullstack CRUD Demo Aplikacija (Web + Mobilna)

Ova aplikacija je demo CRUD sistem za upravljanje zaposlenima, razvijen kao fullstack rešenje koje uključuje:

- **Backend**: ASP.NET Core Web API (C#)
- **Web frontend**: React.js
- **Mobilna aplikacija**: React Native

Aplikacija omogućava kreiranje, čitanje, izmenu i brisanje zapisa zaposlenih putem REST API-ja.

---

## Struktura projekta

```
/project-root
│
├── backend/              # ASP.NET Core Web API (.NET 9)
├── web-frontend/         # React aplikacija
└── mobile-app/           # React Native aplikacija
```

---

## Funkcionalnosti

- Dodavanje, prikaz, izmena i brisanje zaposlenih
- Validacija podataka
- Prikaz u tabeli (web)
- Adekvatan korisnički interfejs na mobilnim uređajima (React Native)
- REST API konekcija za obe aplikacije

---

## Tehnologije

- **Backend**: C#, ASP.NET Core, Entity Framework Core
- **Frontend**: React, TypeScript, Axios
- **Mobile**: React Native, Expo, Axios
- **Baza**: SQL Server

---

## Instalacija i pokretanje

### 1. Backend (.NET Core)

```bash
cd backend
dotnet restore
dotnet build
dotnet run
```

Podrazumevano se pokreće na: `https://localhost:5001` ili `http://localhost:5000`.

> Podesite `appsettings.json` za konekciju sa vašom lokalnom bazom.

---

### 2. Web frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Aplikacija će biti dostupna na `http://localhost:3000`.

> Proverite fajl frontend/vite.config.js u funkciji defineConfig i podesiti proxy da usmerava /api zahteve na odgovarajuću adresu backend servera (npr. '/api': 'http://localhost:5000').

---

### 3. Mobilna aplikacija (React Native)

#### Ako koristite **Expo**:

```bash
cd mobile-app
npm install
npx expo start
```
Instalirajte aplikaciju Expo Go na telefonu (Android/iOS) i skenirajte QR kod koji će se generisati u terminalu nakon pokretanja mobilne aplikacje.

>  Pri korišćenju pravog uređaja, proverite da su backend i mobilna aplikacija na istoj mreži i koristi lokalnu IP adresu umesto `localhost`.

---

## Napomene

- Podesite  CORS na backendu da dozvoli zahteve sa frontenda i mobilne aplikacije.
- Uverite se da je SQL Server pokrenut i dostupan za aplikaciju.

---

## Testiranje

- Web interfejs ima forme za CRUD operacije
- Mobilna aplikacija ima listu zaposlenih sa opcijama za izmenu i brisanje
- Proverite da li se sve promene sinhronizuju između frontenda i backend-a

---

