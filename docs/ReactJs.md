# Neophodni alati i paketi za pokretanje aplikacije u React.js

## 1. Instalacija Node.js

Da biste koristili React, neophodno je da na vašem sistemu bude instaliran Node.js, koji podrazumevano uključuje npm (Node Package Manager).
Proverite verziju Node.js-a komandom iz terminala:
```
 node --version 
```
Ako nije instaliran, Node.js možete preuzeti i instalirati sa zvaničnog sajta https://nodejs.org/en/download.
Proverite i verziju npm-a komandom: 
```
npm --version
```

## 2. Kreiranje React aplikacije pomoću Vite-a

Kada ste instalirali node.js i npm, sledeći korak je instalacija React okruženja. Za to koristimo alat Vite, koji omogućava brzo i moderno pokretanje React aplikacija.
Prethodno navedeni alat se može instalirati i globalno komandom:
```
 npm install -g create-vite.
```
Međutim, preporučeni način je da se koristi lokalno prilikom kreiranja projekta, pomoću sledeće komande, koja automatski preuzima najnoviju verziju alata bez potrebe za globalnom instalacijom:
```
 npm create vite@latest naziv-aplikacije -- --template react
```
Zamenite naziv-aplikacije željenim imenom projekta.

## 3. Editor za rad na projektu

Preporučuje se korišćenje Visual Studio Code (VS Code) kao editora za razvoj React aplikacije.
Možete ga preuzeti sa zvaničnog sajta https://code.visualstudio.com/.

Radi unapređenja rada u Visual Studio Code-u pri razvoju React aplikacija, korisno je instalirati ekstenzije koje olakšavaju pisanje i formatiranje koda, uz dodatnu podršku za React sintaksu.
Neke od preporučenih ekstenzija su:
    - ES7+ React/Redux/React-Native snippets 
    - Prettier – Code formatter
    - Simple React Snippets
Ekstenzije se mogu instalirati jednostavnim unosom njihovog naziva u pretragu u panelu ekstenzija unutar Visual Studio Code editora.

## 4. Pokretanje frontenda
Otvori se terminal na računaru ili u preporučenom editoru i pozicionirajte se u folder gde se nalazi vaša React aplikacija: 
```
cd naziv-aplikacije
```
Zatim instalirati sve pakete neophodne za rad aplikacije pomoću komande: 
```
npm install
```
Za pokretanje aplikacije u razvojnom režimu koristite komandu:
```
 npm run dev
``` 
Nakon nekoliko trenutaka, aplikacija će biti automatski otvorena u podrazumevanom browseru.




