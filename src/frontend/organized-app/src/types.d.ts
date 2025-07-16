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
  Id: string;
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
