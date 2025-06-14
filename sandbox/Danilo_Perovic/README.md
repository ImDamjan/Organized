
# Rest Assured - Demo projekat

Ova aplikacija se sastoji iz tri glavna dela:

- 🖥️ **Frontend** (React web aplikacija)
- 📱 **Mobilna aplikacija** (React Native)
- 🔧 **Backend API** (.NET Core sa MongoDB-om)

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

2. **Kopiraj `.env.example` u `.env`**:

3. **Podesi vrednosti u `.env`** fajlu:

```
VITE_WEB_APP_PORT=3000                   # Port za React aplikaciju
VITE_DOTNET_API_IP=192.168.0.xx          # IP backend servera (npr. 192.168.0.16)
VITE_DOTNET_API_PORT=5065                # Port backend API-ja (.NET)
```

> 📱 Ako koristiš fizički mobilni uređaj za testiranje, koristi `192.168.x.x` IP adresu (ne `localhost`), jer se uređaj ne nalazi na istom "localhostu" kao i računar.

---

## ▶️ Pokretanje aplikacija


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
npx expo start
```

