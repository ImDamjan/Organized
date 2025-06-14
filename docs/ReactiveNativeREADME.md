# Projekat tima **REST Assured**

Ovaj projekat je napravljen koristeći **React Native** i **Expo**, koji omogućavaju lako pokretanje i jednostavno povezivanje.

---

## Neophodni resursi

Pre nego što počnete, neophodno je da imate instalirane sledeće komponente:

- ✔️ [Node.js](https://nodejs.org/en/download) (preporučena verzija **16.x** ili **18.x**)
- ✔️ [npm](https://www.npmjs.com/) (dolazi uz Node.js)
- ✔️ [Expo Go aplikacija](https://expo.dev/client) na mobilnom uređaju (Android ili iOS)
- *(Opcionalno)* Visual Studio Code ili bilo koji drugi editor po izboru

---

## Pokretanje aplikacije na računaru

### 1. Kloniranje repozitorijuma

1. Otvorite **GitLab** stranicu projekta.
2. Kliknite na dugme **Clone** i kopirajte URL repozitorijuma.
3. Otvorite **Command Prompt** na svom računaru (preko Start menija).
4. Pokrenite sledeću komandu:
   ```bash
   git clone <URL_koji_ste_kopirali>
   ```

---

### 2. Pokretanje projekta

1. Uđite u folder projekta:

   ```bash
   cd putanja/do/kloniranog/projekta
   ```

2. Pokrenite projekat:

   ```bash
   npx expo start
   ```

3. U terminalu će se pojaviti **QR kod**.

4. Otvorite **Expo Go** aplikaciju na svom telefonu i skenirajte QR kod.

   ✔️ Nakon skeniranja, projekat će se učitati na vašem mobilnom uređaju i možete ga testirati uživo!

---

 *Napomena:* Uverite se da su vaš telefon i računar na **istoj Wi-Fi mreži** kako bi se povezivanje uspešno realizovalo.

---



# Uput o osnovnim konceptima React Native-a

## Preduslovi

Pre nego što pređeš na React Native, poželjno je da već poznaješ sledeće:
- JavaScript (ES6+)
- Osnovni React (komponente, props, state, hook-ovi)
- Osnove HTML-a i CSS-a (zbog stilizovanja)

---

## Osnovni Koncepti

### 1. Komponente
React Native aplikacije su građene od **komponenti**. Postoje dve vrste:
- **Funkcionalne komponente**
- **Komponente sa klasom** (ređe u modernim aplikacijama)

Primer:
```js
import React from 'react';
import { Text, View } from 'react-native';

const Pozdrav = () => (
  <View>
    <Text>Zdravo iz React Native-a!</Text>
  </View>
);
```

---

### 2. JSX
React Native koristi **JSX**, sintaksu koja izgleda kao HTML u JavaScriptu, ali koristi React Native komponente (`<View>`, `<Text>` itd.).

---

### 3. Stilizovanje
React Native koristi stilizaciju sličnu CSS-u, ali u obliku JavaScript objekata.

```js
const styles = StyleSheet.create({
  naslov: {
    fontSize: 24,
    color: 'blue',
    marginTop: 10,
  },
});
```

---

### 4. Props i State
- **Props** – podaci koji se prosleđuju komponentama.
- **State** – podaci koji se menjaju unutar komponente.

```js
const Pozdrav = ({ ime }) => <Text>Zdravo, {ime}!</Text>;
```

---

### 5. Hook-ovi (useState, useEffect)
Omogućavaju rad sa stanjem i efektima u funkcionalnim komponentama.

```js
const Brojac = () => {
  const [broj, setBroj] = useState(0);
  return (
    <Button title="Povećaj" onPress={() => setBroj(broj + 1)} />
  );
};
```

---

### 6. Navigacija
Za navigaciju između ekrana koristi se biblioteka:
- **React Navigation** (najpopularnija)
  - Stack Navigator
  - Tab Navigator
  - Drawer Navigator

---

### 7. Rukovanje događajima (Event Handling)
Koristi se `onPress`, `onChangeText`, `onSubmitEditing` itd.

```js
<Button title="Klikni me" onPress={() => alert("Kliknuto!")} />
```

---

### 8. Rad sa API-jem
Podaci se mogu dohvatati pomoću `fetch`, `axios`, ili `async/await`.

```js
useEffect(() => {
  fetch("https://api.example.com/podaci")
    .then(res => res.json())
    .then(data => setPodaci(data));
}, []);
```

---

### 9. AsyncStorage
Lokalno čuvanje podataka (kao `localStorage` u web-u).

---

### 10. Platforme i prilagođavanje
Možeš koristiti `Platform.OS` da razlikuješ između iOS i Android specifičnih podešavanja.

---

## Popularne biblioteke

- **axios** – HTTP zahtevi
- **react-navigation** – navigacija
- **formik + yup** – forme i validacija
- **react-native-paper** – UI komponente

---

## Preporučeni resursi

- [React Native zvanična dokumentacija](https://reactnative.dev/)
- [React Navigation dokumentacija](https://reactnavigation.org/)
- [Expo dokumentacija](https://docs.expo.dev/)