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
      cena: "1000 $",
      vremeVazenjaOd: "10:00",
      vremeVazenjaDo: "18:00",
      opis: "Opis standardne karte ...",
    },
    {
      id: "2",
      nazivKarte: "Porodična Karta",
      cena: "2500 $",
      vremeVazenjaOd: "10:00",
      vremeVazenjaDo: "18:00",
      opis: "Opis porodične karte ...",
    },
  ]);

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
        <h1 id="eventPageHeading">Kreiraj događaj</h1>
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
