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

type EventFormData = {
  naziv: string;
  organizator: string;
  brojPosetilaca: number | "";
  startDate: Date | null;
  endDate: Date | null;
  adresa: { label: string; value: string; city?: string } | null;
  grad: string;
  kategorije: { label: string; value: string }[];
  opis: string;
};

type AdresaOption = {
  label: string;
  value: string;
  city: string;
  position: { lat: number; lng: number };
};
