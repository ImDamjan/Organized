# Rest Assured — Full Stack Project

This project is a full-stack application built with:

- ✅ React (frontend)
- ✅ React Native (mobile app)
- ✅ .NET Core Web API (backend)
- ✅ MongoDB (database)

---

## 🗂 Project Structure

```
root/
├── .env                            # Shared env file (2 folders up from apps)
├── backend/                        # .NET Core API
│   └── CardApi/
├── mobileApp/                      # React Native app
├── frontend/                       # React web app (Vite)
```

---

## ⚙️ Environment Variables

Environment variables are stored in the `.env` file **2 folders above** the app folders. This way, the same settings can be shared across all components.

> 📝 **Default values are only comments — you must fill in real values.**

```env
# Port for the React web frontend (default: 3000)
VITE_WEB_APP_PORT=port_for_frontend

# IP address of the backend for the mobile app (e.g., 192.168.x.x or localhost)
# ⚠️ For React Native, you must use your local network IP (192.168...) instead of 'localhost'
VITE_DOTNET_API_IP=ip_of_backend

# Port for the .NET Core backend (default: 5065)
VITE_DOTNET_API_PORT=port_for_backend
```

If any of the above variables are missing, default values will be used by the apps.

---

## 🚀 Running the Project

Make sure MongoDB is running, and `.env` file is set up correctly.

### 1. Backend (.NET Core API)

```bash
cd backend/CardApi
dotnet run
```

### 2. Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

### 3. Mobile App (React Native)

```bash
cd mobileApp
npm install
npm start
```

> 📱 For mobile to connect to the backend, the backend IP in `.env` **must be accessible from your mobile device** (e.g., 192.168.0.X).

---

## 🧪 Testing

- Visit `http://localhost:3000` for the web app.
- Use Expo Go or emulator to test the mobile app.
- API endpoints can be tested at `http://<backend-ip>:<backend-port>/api/cards`.

---

## 📄 License

MIT — feel free to use and modify.