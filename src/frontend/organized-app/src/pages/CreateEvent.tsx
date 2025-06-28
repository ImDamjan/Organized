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

const CreateEvent = () => {
  const [isSadrzajOpened, setIsSadrzajOpened] = useState(false);
  const [isUploadShown, setIsUploadShown] = useState(false);
  const [uploadedBlob, setUploadedBlob] = useState<Blob | null>(null);
  const [image, setImage] = useState<string | null>(null);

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
      {
        id: "2",
        nazivStand: "Piće Mix",
        dobavljac: "Drink Depot",
        stavke: [
          { naziv: "Voda", kolicina: "50 L" },
          { naziv: "Sok narandža", kolicina: "30 L" },
        ],
        marker: { lat: 51.507, lng: -0.088 },
      },
    ],
    Piće: [
      {
        id: "3",
        nazivStand: "Kafa Corner",
        dobavljac: "Coffee Lovers",
        stavke: [
          { naziv: "Espresso", kolicina: "20 L" },
          { naziv: "Kapučino", kolicina: "15 L" },
        ],
        marker: { lat: 51.508, lng: -0.091 },
      },
    ],
    Smeštaj: [
      {
        id: "4",
        nazivStand: "Hotel Sunset",
        dobavljac: "Comfort Stays",
        stavke: [
          { naziv: "Sobe", kolicina: "50" },
          { naziv: "Apartmani", kolicina: "10" },
        ],
        marker: { lat: 51.509, lng: -0.092 },
      },
    ],
  });

  // Create object URL when blob changes
  useEffect(() => {
    if (!uploadedBlob) {
      setImage(null);
      return;
    }
    const url = URL.createObjectURL(uploadedBlob);
    setImage(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [uploadedBlob]);

  return (
    <>
      {isSadrzajOpened && (
        <SadrzajPopup
          sadrzaj={sadrzaj}
          setSadrzaj={setSadrzaj}
          setIsSadrzajOpened={setIsSadrzajOpened}
        />
      )}
      <Navbar />
      <div className="createPageWrapper">
        <h1 id="eventPageHeading">Kreiraj događaj</h1>
        <div className="create-event-container">
          <div className="event-form">
            <EventForm />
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
            <SpisakKarata />
          </div>

          <div className="schedule">
            <Schedule />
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
