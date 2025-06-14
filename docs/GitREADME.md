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

## Grane (Branches)

Grane omogućavaju paralelan rad bez uticaja na glavnu (najčešće `main` ili `master`) granu.

- Kreiranje nove grane:
  ```bash
  git checkout -b naziv-nove-grane
  ```

- Prelazak na postojeću granu:
  ```bash
  git checkout naziv-grane
  ```

- Brisanje lokalne grane:
  ```bash
  git branch -d naziv-grane
  ```

---

## Merge (Spajanje grana)

Nakon što završite rad u nekoj grani, možete je spojiti sa glavnom granom:

```bash
git checkout main
git merge naziv-grane
```

U GitLab-u se merge obično radi kroz **Merge Request (MR)**, što omogućava pregled pre spajanja.

---

## Remote i origin

- `origin` je podrazumevani naziv za udaljeni repozitorijum.
- Možete proveriti udaljene repozitorijume:
  ```bash
  git remote -v
  ```

---

## Resolving Conflicts (Rešavanje konflikata)

Konflikti nastaju kada dva korisnika izmeni isti deo fajla.

- Git označava konflikte u fajlovima:
  ```txt
  <<<<<<< HEAD
  Vaše promene
  =======
  Promene drugih
  >>>>>>> branch-name
  ```

- Nakon ručnog rešavanja konflikta:
  ```bash
  git add ime-fajla
  git commit
  ```

---

## .gitignore fajl

Omogućava izuzimanje fajlova iz praćenja (npr. `node_modules`, `.env`, `build/`, `*.log`):

```txt
node_modules/
.env
*.log
```

---

## Staging Area

`git add` dodaje fajl u **staging area**. Tek kada se izvrši `git commit`, izmene postaju deo istorije.

---

## Istorija izmena

- Prikaz istorije:
  ```bash
  git log
  ```

- Skraćeni prikaz:
  ```bash
  git log --oneline
  ```

---

## Undo komande

- Poništi fajlove koji nisu dodati:
  ```bash
  git checkout -- ime-fajla
  ```

- Resetovanje staged fajlova:
  ```bash
  git reset ime-fajla
  ```

- Resetovanje zadnjeg commit-a (lokalno):
  ```bash
  git reset --soft HEAD~1
  ```

---

## SSH pristup GitLab-u

- Generiši SSH ključ:
  ```bash
  ssh-keygen -t rsa -b 4096 -C "vas@email.com"
  ```

- Prikaži javni ključ:
  ```bash
  cat ~/.ssh/id_rsa.pub
  ```

- Dodaj ga u GitLab: **User > Preferences > SSH Keys**

---

## Best Practices

- Uvek `pull` pre nego što počneš da radiš.
- Piši jasne commit poruke:
  ```bash
  git commit -m "Dodaje validaciju forme u registraciji"
  ```

- Radi u granama — ne u `main`.
- Ne komituj nepotrebne fajlove — koristi `.gitignore`.
- Napravi **merge request** umesto da direktno pushuješ u glavnu granu.

---