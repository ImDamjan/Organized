# Uputstvo za korišćenje Git-a i Git Bash-a sa GitLab repozitorijumom

Ovaj dokument će vam pomoći da klonirate projekat sa GitLab-a, kao i da izvršite izmene i pošaljete ih nazad na repozitorijum koristeći **Git Bash**.

---

## Priprema

Pre nego što počnete:

- Instalirajte **Git**: [https://git-scm.com/downloads](https://git-scm.com/downloads)
- (Preporuka) Napravite nalog na **GitLab** i kreirajte/koristite postojeći repozitorijum.

---

## Kloniranje repozitorijuma

1. Otvorite **Git Bash**.
2. Pređite u direktorijum gde želite da smestite projekat:
   ```bash
   cd ~/Desktop
   ```
3. Klonirajte repozitorijum:
   ```bash
   git clone https://gitlab.example.com/korisnickoime/ime-repozitorijuma.git
   ```
4. Uđite u folder projekta:
   ```bash
   cd ime-repozitorijuma
   ```

---

## Ažuriranje lokalnog projekta (pull)

Ako želite da preuzmete najnovije izmene:

```bash
git pull
```

---

## Pravljenje izmena i slanje (push)

1. Proverite status:
   ```bash
   git status
   ```
2. Dodajte fajlove koje ste izmenili:
   ```bash
   git add .
   ```
3. Napravite commit:
   ```bash
   git commit -m "Kratak opis izmene"
   ```
4. Pošaljite izmene na GitLab:
   ```bash
   git push
   ```

---

## Saveti

- **Nemojte** zaboraviti `git pull` pre novih izmena.
- Ako kloniranje preko HTTPS ne radi, probajte SSH (mora se dodati SSH ključ u GitLab nalog).
- Koristite `.gitignore` fajl da izuzmete nepotrebne fajlove iz praćenja.

---

## Promena grana u okviru Git-a

   Kako biste promenili granu u kojoj se nalazite, iskoristite sledeću komandu:
   ```bash
   git checkout 
   ```

## Testiranje veze sa GitLab-om

Da proverite da li imate pristup:

```bash
git ls-remote https://gitlab.example.com/korisnickoime/ime-repozitorijuma.git
```

---

Sada ste spremni da koristite Git za timski rad na projektu! 

