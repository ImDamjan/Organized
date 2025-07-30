
# Organized

Organized je aplikacija za kreiranje i upravljanje dogadjajima. Aplikacija se može koristiti u pretraživaču, a postoji i zasebna mobilna aplikacija.


## Tehnologije 

**Кlijentska strana :** React (Vite)

**Server strana :** ASP.NET Core (.NET 8)

**Baza podataka :** Mongo DB

**Mobilna aplikacija :** React-Native


## Zahtevi
Pre pokretanja aplikacije, neophodno je instalirati:

- [.NET SDK 8.0+](https://dotnet.microsoft.com/en-us/download)
- [Node.js (v18+)](https://nodejs.org/)
- [MongoDB](https://www.mongodb.com/try/download/community) (lokalna instanca ili [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))


## Struktura projekta

```
rest-assured/
├── docs/
├── sandbox/
└── src/
    ├── backend/
    ├── frontend/
    └── mobile/
├── README.md

```

## Pokretanje aplikacije

**Baza podataka**

U root folderu backend-a kreirati .env fajl koji ce imati sledece:
```
MONGO_CONNECTION_STRING="mongodb://localhost:{tvoj-port}"
MONGO_DATABASE_NAME="Ime tvoje baze"
MONGO_USERS_COLLECTION="Users"
MONGO_EVENTS_COLLECTION="Events"
MONGO_TICKETS_COLLECTION="Tickets"
MONGO_TICKETTYPE_COLLECTION="TicketTypes"
```
Kolekcije, kao i bazu, nije potrebno imati naprevljene, jer ce se same kreirati. Dovoljno je samo se konektovati na port.

**Backend**

```
cd backend\organizedBackend
dotnet build
dotnet run
```
**Frontend**

```
cd frontend\organized-app
npm install
npm run dev
```
**Mobile**

```
cd mobile\ReactNativeFrontend
npm install
npm install -g expo-cli
npx expo start -c
```


## Tim

```
- Danilo Perović
- Andrija Milovanović
- Đorđe Rajčić
- Damjan Pavlović
```

