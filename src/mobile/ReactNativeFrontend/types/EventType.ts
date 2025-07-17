export type AddressCoordinates = {
  lat: number;
  lng: number;
};

export type EventAddress = {
  label: string;
  koordinateAdrese: AddressCoordinates;
};

export type EventSchedule = {
  vreme: string;
  aktivnost: string;
  datum: string;
};

export type Stavka = {
  imeStavke: string;
  kolicinaStavke: string;
};

export type Stand = {
  dobavljac: string;
  lokacija: AddressCoordinates;
  stavke: Stavka[];
};

export type Sadrzaj = {
  tip: string;
  color: string;
  stand: Stand[];
};

export type Event = {
  id: string;
  ownerId: string;
  name: string;
  image: string;
  galerija: string[];
  maxPosetilaca: number;
  adresa: EventAddress[];
  opis: string;
  datumPocetka: string;  // ISO date string
  datumZavrsetka: string; // ISO date string
  grad: string;
  drzava: string;
  kategorije: string[];
  raspored: EventSchedule[];
  sadrzaj: Sadrzaj[];
  brojPrijavljenih: number;
};