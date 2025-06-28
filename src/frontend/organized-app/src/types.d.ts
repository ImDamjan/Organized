type Sadrzaj =
  | {
      id: string;
      name: string;
    }
  | { id: string; isNew: boolean };

type Stavka = { naziv: string; kolicina: string };

type Stand = {
  id: string;
  nazivStand: string;
  dobavljac: string;
  stavke: Stavka[];
  marker: { lat: number; lng: number };
  isNew?: boolean;
  newStavkaNaziv?: string;
  newStavkaKolicina?: string;
};
