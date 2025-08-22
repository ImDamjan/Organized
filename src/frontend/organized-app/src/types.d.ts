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
  vaziOd: Date;
  vaziDo: Date;
  opis: string;
  maxKolicina: number;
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
  koordinateAdrese: {
    lat: number;
    lng: number;
  };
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
  owner: { name: string; profilePicture: string };
  eventImage: string;
  galerija: String[];
};

type SadrzajPayloadItem = {
  tip: string;
  color: string;
  stand: {
    dobavljac: string;
    lokacija: { lat: number; lng: number };
    nazivStanda: string;
    stavke: {
      imeStavke: string;
      kolicinaStavke: number;
    }[];
  }[];
};

type AdresaPayloadItem = {
  label: string;
  koordinateAdrese: {
    lat: number;
    lng: number;
  };
};

type FinalPayload = {
  form: {
    name: string;
    organizator: string;
    maxPosetilaca: number;
    adresa: AdresaPayloadItem[];
    opis: string;
    datumPocetka: Date;
    datumZavrsetka: Date;
    grad: string;
    drzava: string;
    kategorije: (string | { value: string })[];
    raspored: { vreme: string; aktivnost: string; datum: string }[];
    karte: any[];
    sadrzaj: SadrzajPayloadItem[];
  };
  images: {
    eventImage: Blob;
    gallery: File[];
  };
};

//profile schema
type ProfileForm = {
  formData: {
    ime: string;
  };
  profileImage: File;
};
