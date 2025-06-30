type Stavka = { naziv: string; kolicina: string };

type Sadrzaj = {
  id: string;
  nazivStand: string;
  dobavljac: string;
  stavke: Stavka[];
  marker: { lat: number; lng: number };
  isNew?: boolean;
  newStavkaNaziv?: string;
  newStavkaKolicina?: string;
};

type Karta = {
  id: string;
  nazivKarte: string;
  cena: string;
  vremeVazenjaOd: string;
  vremeVazenjaDo: string;
  opis: string;
};
