import { useState, useEffect } from "react";
import "./CreateEvent.css";
import EventForm from "./editEventPage/EventForm";
import SpisakSadrzaja from "./editEventPage/spisakSadrzaja";
import Navbar from "./editEventPage/Navbar";
import SpisakKarata from "./editEventPage/spisakKarata";
import { AddImageIcon } from "../../public";
import Schedule from "./editEventPage/Schedule";
import SadrzajPopup from "./editEventPage/popups/SadrzajPopup";
import UploadImage from "./editEventPage/popups/UploadImage";
import KartaPopup from "./editEventPage/popups/KartaPopup";
import UploadGallery from "./editEventPage/popups/UploadGallery";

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

const CreateEvent = () => {
  const [isSadrzajOpened, setIsSadrzajOpened] = useState(false);
  const [isUploadShown, setIsUploadShown] = useState(false);
  const [uploadedBlob, setUploadedBlob] = useState<Blob | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [isGalleryShown, setIsGalleryShown] = useState(false);
  const [images, setImages] = useState<File[]>([]);

  const [selectedKarta, setSelectedKarta] = useState<Karta | null>(null);
  const [isKartaPopupOpen, setIsKartaPopupOpen] = useState(false);

  const [formData, setFormData] = useState<EventFormData>({
    naziv: "",
    organizator: "",
    brojPosetilaca: "",
    startDate: null,
    endDate: null,
    adresa: null,
    grad: "",
    kategorije: [],
    opis: "",
  });
  const [selectedAddressPosition, setSelectedAddressPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const updateFormField = (field: keyof EventFormData, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const [selectedSadrzajTab, setSelectedSadrzajTab] = useState<string | null>(
    null,
  );

  const [sadrzaj, setSadrzaj] = useState<Record<string, Sadrzaj[]>>({
    Hrana: [],
    Piće: [],
    Smeštaj: [],
  });

  const [listaKarata, setListaKarata] = useState<Karta[]>([
    {
      id: "1",
      nazivKarte: "Standardna Karta",
      cena: 1000,
      vremeVazenjaOd: "",
      vremeVazenjaDo: "",
      opis: "Opis standardne karte ...",
    },
    {
      id: "2",
      nazivKarte: "Porodična Karta",
      cena: 2500,
      vremeVazenjaOd: "",
      vremeVazenjaDo: "",
      opis: "Opis porodične karte ...",
    },
  ]);

  const handlePublish = async () => {
    const formDataToSend = new FormData();

    // Sadrzaj u formatu koji backend očekuje
    const sadrzajArray = Object.entries(sadrzaj).map(([tip, stands]) => ({
      tip,
      svg: "", // dodaj ako koristiš SVG za tipove
      stand: stands.map((s) => ({
        dobavljac: s.dobavljac,
        lokacija: s.nazivStand,
        stavke: s.stavke.map((stavka) => ({
          imeStavke: stavka.imeStavke,
          kolicinaStavke: stavka.kolicinaStavke,
        })),
      })),
    }));

    // Kategorije (niz stringova)
    const kategorije = formData.kategorije.map((k) => k.value);

    // Adresa kao niz sa jednim stringom
    const adresa = formData.adresa ? [formData.adresa.label] : [];

    // Trenutno prazan raspored (dodaj ako koristiš Schedule)
    const raspored: { vreme: string; aktivnost: string }[] = [];

    // JSON payload prema tvojoj specifikaciji
    const finalPayload = {
      Name: formData.naziv,
      maxPosetilaca: formData.brojPosetilaca || 0,
      adresa,
      opis: formData.opis,
      datumPocetka: formData.startDate?.toISOString() || "",
      datumZavrsetka: formData.endDate?.toISOString() || "",
      grad: formData.grad,
      drzava: "Srbija",
      kategorije,
      raspored,
      karte: listaKarata,
      sadrzaj: sadrzajArray,
    };

    // Dodaj JSON payload
    formDataToSend.append("EventData", JSON.stringify(finalPayload));

    // Naslovna slika
    if (uploadedBlob) {
      formDataToSend.append("image", uploadedBlob, "naslovna.jpg");
    }

    // Slike iz galerije kao image1, image2, image3...
    images.forEach((imgObj, index) => {
      formDataToSend.append(`image${index + 1}`, imgObj.file, imgObj.file.name);
    });

    try {
      const response = await fetch("http://localhost:5081/events", {
        method: "POST",
        body: formDataToSend,
      });

      if (!response.ok) {
        throw new Error("Slanje neuspešno");
      }

      const result = await response.json();
      console.log("Uspeh:", result);
    } catch (error) {
      console.error("Greška:", error);
    }
  };

  useEffect(() => {
    if (!uploadedBlob) {
      setImage(null);
      return;
    }
    const url = URL.createObjectURL(uploadedBlob);
    setImage(url);
    return () => URL.revokeObjectURL(url);
  }, [uploadedBlob]);

  const handleKartaClick = (karta: Karta) => {
    setSelectedKarta(karta);
    setIsKartaPopupOpen(true);
  };

  return (
    <>
      {isGalleryShown && (
        <UploadGallery
          images={images}
          setImages={setImages}
          setIsShown={setIsGalleryShown}
        />
      )}
      {isSadrzajOpened && (
        <SadrzajPopup
          sadrzaj={sadrzaj}
          setSadrzaj={setSadrzaj}
          setIsSadrzajOpened={setIsSadrzajOpened}
          selectedAddressPosition={selectedAddressPosition}
          selectedSadrzajTab={selectedSadrzajTab}
          setSelectedSadrzajTab={setSelectedSadrzajTab}
        />
      )}

      {isKartaPopupOpen && selectedKarta && (
        <KartaPopup
          listaKarata={listaKarata}
          karta={selectedKarta}
          eventStart={formData.startDate!}
          eventEnd={formData.endDate!}
          onSave={(updated) =>
            setListaKarata((prev) =>
              prev.map((k) => (k.id === updated.id ? updated : k)),
            )
          }
          onClose={() => setIsKartaPopupOpen(false)}
        />
      )}

      <Navbar />
      <div className="createPageWrapper">
        <div className="headingWrapper">
          <h1 id="eventPageHeading">Kreiraj događaj</h1>
          <button onClick={handlePublish}>Publish</button>
        </div>
        <div className="create-event-container">
          <div className="event-form">
            <EventForm
              onAddressSelect={(selectedOption: AdresaOption) =>
                setSelectedAddressPosition(selectedOption?.position)
              }
              formData={formData}
              updateFormField={updateFormField}
            />
          </div>

          <div className="uploadBoxWrapper">
            <div className="upload-box" onClick={() => setIsUploadShown(true)}>
              {image ? (
                <img src={image} alt="uploaded" className="uploaded-preview" />
              ) : (
                <>
                  <div className="upload-icon">
                    <img src={AddImageIcon} alt="addImageIcon" />
                  </div>
                  <div>Dodaj fotografiju</div>
                </>
              )}
            </div>
            <button
              className="gallery-button"
              onClick={() => setIsGalleryShown(true)}
            >
              Dodaj galeriju
            </button>
          </div>

          <div className="spisak-sadrzaja">
            <SpisakSadrzaja
              sadrzaj={sadrzaj}
              setSadrzaj={setSadrzaj}
              setIsSadrzajOpened={setIsSadrzajOpened}
              setSelectedSadrzajTab={setSelectedSadrzajTab}
            />
          </div>

          <div className="spisak-karata">
            <SpisakKarata
              listaKarata={listaKarata}
              setListaKarata={setListaKarata}
              onKartaClick={handleKartaClick}
            />
          </div>

          <div className="schedule">
            <Schedule
              startDate={formData.startDate}
              endDate={formData.endDate}
            />
          </div>
        </div>
      </div>

      <UploadImage
        isUploadShown={isUploadShown}
        setIsUploadShown={setIsUploadShown}
        setUploadedBlob={setUploadedBlob}
      />
    </>
  );
};

export default CreateEvent;
