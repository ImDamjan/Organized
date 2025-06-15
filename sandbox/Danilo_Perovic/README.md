# Rest Assured - Demo projekat

Ova aplikacija se sastoji iz tri glavna dela:

- 🖥️ **Frontend** (React web aplikacija)
- 📱 **Mobilna aplikacija** (React Native)
- 🔧 **Backend API** (.NET Core sa MongoDB-om)

---

## 📅 Prerequisites

Za uspešno pokretanje svih aplikacija, potrebno je da imate sledeće instalirano:

### Za sve delove projekta

- **Git** ([https://git-scm.com/](https://git-scm.com/))

### Backend (.NET Core API)

- **.NET SDK 8.0+** ([https://dotnet.microsoft.com/en-us/download](https://dotnet.microsoft.com/en-us/download))
- **MongoDB** (lokalno ili cloud: [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community))

### Frontend (React web aplikacija)

- **Node.js 18+** ([https://nodejs.org/](https://nodejs.org/))
- **npm** (dolazi sa Node.js)

### Mobilna aplikacija (React Native)

- **Node.js 18+** ([https://nodejs.org/](https://nodejs.org/))
- **npm**
- **Expo CLI** (globalno instalirati: `npm install -g expo-cli`)
- **Android Studio** (za Android emulator) ili Xcode (za iOS emulator)
- Fizički mobilni uređaj ili emulator

---

## 📦 Struktura foldera

```
rest-assured/
├── frontend/              # React web aplikacija
├── mobileApp/             # React Native mobilna aplikacija
├── backend/               # .NET Core backend (CardApi)
├── .env.example           # Primer .env fajla
```

---

## ⚙️ Podešavanje

1. **Kloniraj repozitorijum**:

```bash
git clone https://gitlab.pmf.kg.ac.rs/si2025/rest-assured.git
cd rest-assured\sandbox\Danilo_Perovic
```

2. \*\*Kopiraj \*\*`** u **`:

```bash
cp .env.example .env
```

3. **Podesi vrednosti u ****\`\`**** fajlu:**

```
# Port na kom će React web aplikacija (frontend) da se pokreće
VITE_WEB_APP_PORT=WEB_PORT

# IP adresa backend API-ja za .NET Core aplikaciju
VITE_DOTNET_API_IP=192.168.x.x

# Port na kom .NET Core backend (API) sluša zahteve
VITE_DOTNET_API_PORT=BACKEND_PORT

# === MONGODB KONFIGURACIJA ===
MONGO_CONNECTION_STRING=mongodb://localhost:27017
MONGO_DATABASE_NAME=CardDB
MONGO_COLLECTION_NAME=Cards
```

> 📱 Ako koristiš fizički mobilni uređaj za testiranje, koristi `192.168.x.x` IP adresu (ne `localhost`), jer se uređaj ne nalazi na istom "localhostu" kao i računar.

---

## 🔧 Pokretanje aplikacija

> Svaka aplikacija koristi vrednosti iz `.env`. Ako neka vrednost nedostaje, koristiće se podrazumevane vrednosti definisane u .env.example fajlu.

### 1. Backend (.NET Core)

```bash
cd backend\backend
dotnet run
```

### 2. Frontend (React)

```bash
cd webApp
npm install
npm run dev
```

### 3. Mobilna aplikacija (React Native)

```bash
cd mobileApp
npm install
npx expo start -c
```

---

## 🔬 Baza podataka (MongoDB)

Backend koristi MongoDB za čuvanje podataka o karticama.

- **Connection string**: definisan u `MONGO_CONNECTION_STRING`
- **Baza**: `CardDB`
- **Kolekcija**: `Cards`

> 🔖 **Preporuka:** Radi lakšeg podešavanja i izbegavanja konfuzije sa `.env` fajlom, preporučuje se da se baza i kolekcija kreiraju sa istim imenima (`CardDB` i `Cards`). Ukoliko koristite druga imena, obavezno ih prilagodite u `.env` fajlu.

Primer lokalnog MongoDB connection string-a:

```
MONGO_CONNECTION_STRING=mongodb://localhost:27017
```

Uverite se da MongoDB instanca radi pre pokretanja backenda.

---

## 📄 Struktura podataka u kolekciji `Cards`

Svaki dokument u kolekciji `Cards` ima sledeću strukturu:

| Polje     | Tip             | Opis                              |
| --------- | --------------- | --------------------------------- |
| `_id`     | `string` (UUID) | Jedinstveni identifikator kartice |
| `title`   | `string`        | Naslov kartice                    |
| `content` | `string`        | Sadržaj kartice                   |

Primer dokumenta:

```json
{
  "_id": "a7e5f9a7-cd92-4d30-874e-2624885b6141",
  "title": "2",
  "content": "2dsadasd"
}
```

