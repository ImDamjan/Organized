# Instalacija MySQL-a

## Provera postojeće instalacije

Otvorite terminal ili komandnu liniju i unesite sledeću komandu:

```
mysql --version
```

Ako se prikaže verzija MySQL-a, to znači da je MySQL već instaliran i možete ga koristiti ukoliko zadovoljava potrebe projekta.

## Instalacija MySQL-a

Ukoliko MySQL nije instaliran, možete ga preuzeti sa zvaničnog sajta:

[https://dev.mysql.com/downloads/](https://dev.mysql.com/downloads/)

Izaberite verziju za vaš operativni sistem i pratite uputstva za instalaciju.

Tokom instalacije:

- Izaberite opciju da se instalira i MySQL Server i MySQL Workbench (opciono).
- Zapišite korisničko ime i lozinku koje podesite za root korisnika — to će vam biti potrebno za pristup bazi.

## Pristup MySQL konzoli

Nakon uspešne instalacije, otvorite terminal i unesite sledeću komandu:

```
mysql -u root -p
```

Zatim unesite lozinku koju ste postavili prilikom instalacije.

## Preporučeni alati

Za rad sa bazama preporučujemo korišćenje vizuelnog alata **MySQL Workbench** koji omogućava:

- Kreiranje baza i tabela kroz grafički interfejs
- Izvršavanje SQL upita
- Upravljanje korisnicima i dozvolama

## Zaključak

Nakon ovih koraka, vaš MySQL server je spreman za korišćenje u okviru projekta. Možete kreirati baze, dodavati tabele i raditi sa podacima kroz komandnu liniju ili Workbench.
