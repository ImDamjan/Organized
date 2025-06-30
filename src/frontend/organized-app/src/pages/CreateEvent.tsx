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

const CreateEvent = () => {
  const [isSadrzajOpened, setIsSadrzajOpened] = useState(false);
  const [isUploadShown, setIsUploadShown] = useState(false);
  const [uploadedBlob, setUploadedBlob] = useState<Blob | null>(null);
  const [image, setImage] = useState<string | null>(null);

  const [selectedKarta, setSelectedKarta] = useState<Karta | null>(null);
  const [isKartaPopupOpen, setIsKartaPopupOpen] = useState(false);

  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const [sadrzaj, setSadrzaj] = useState<Record<string, Sadrzaj[]>>({
    Hrana: [
      {
        id: "1",
        nazivStand: "Grill House",
        dobavljac: "Meat Masters Ltd.",
        stavke: [
          { naziv: "Ćevapi", kolicina: "15 kg" },
          { naziv: "Pljeskavice", kolicina: "12 kg" },
        ],
        marker: { lat: 51.505, lng: -0.09 },
      },
    ],
  });

  const [listaKarata, setListaKarata] = useState<Karta[]>([
    {
      id: "1",
      nazivKarte: "Standardna Karta",
      cena: "1000 $",
      vremeVazenjaOd: "10:00",
      vremeVazenjaDo: "18:00",
      opis: "aasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvsjlkdjalskdjklsakdvaasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvsjlkdjalskdjklsakdv",
    },
    {
      id: "2",
      nazivKarte: "Porodična Karta",
      cena: "2500 $",
      vremeVazenjaOd: "10:00",
      vremeVazenjaDo: "18:00",
      opis: "aasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvasjlkdjalskdjklsakdvsjlkdjalskdjklsakdv",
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
      {isSadrzajOpened && (
        <SadrzajPopup
          sadrzaj={sadrzaj}
          setSadrzaj={setSadrzaj}
          setIsSadrzajOpened={setIsSadrzajOpened}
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
              startDate={startDate}
              endDate={endDate}
              setStartDate={setStartDate}
              setEndDate={setEndDate}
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
            <button className="gallery-button">Dodaj galeriju</button>
          </div>

          <div className="spisak-sadrzaja">
            <SpisakSadrzaja
              sadrzaj={sadrzaj}
              setSadrzaj={setSadrzaj}
              setIsSadrzajOpened={setIsSadrzajOpened}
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
            <Schedule startDate={startDate} endDate={endDate} />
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
