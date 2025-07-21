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
  naziv: string;
  cena: number;
  vaziOd: string;
  vaziDo: string;
  opis: string;
};

type MyEvent = {
  eventId: string;
  eventName: string;
  endDate: string;
  isActive: boolean;
  registeredCount: number;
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

type KategorijaOption = {
  label: string;
  value: string;
};

type EventFormData = {
  naziv: string;
  organizator: string;
  brojPosetilaca: number | "";
  startDate: Date | null;
  endDate: Date | null;
  adresa: AdresaOption | null;
  grad: string;
  kategorije: KategorijaOption[];
  opis: string;
};

type StoredImage = {
  file: File;
  data_url: string;
};

type Dogadjaj = {
  name: string;
  maxPosetilaca: number;
  adresa: {
    label: string;
    koordinateAdrese: { lat: number; lng: number };
  }[];
  opis: string;
  datumPocetka: Date;
  datumZavrsetka: Date;
  grad: string;
  drzava: string;
  kategorije: string[];
  raspored: { vreme: string; aktivnost: string; datum: string }[];
  karte: Karta[];
  sadrzaj: {
    tip: string;
    color: string;
    stand: {
      nazivStanda: string;
      dobavljac: string;
      lokacija: { lat: number; lng: number };
      stavke: {
        imeStavke: string;
        kolicinaStavke: number;
      }[];
    }[];
  }[];
};

type IncomingDogadjaj = Dogadjaj & {
  brojPrijavljenih: number;
  owner: { name: string; profilna: string };
  eventImage: string;
  galerija: String[];
};
