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
