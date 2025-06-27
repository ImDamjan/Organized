import { useState } from "react";
import "./CreateEvent.css";
import EventForm from "./editEventPage/EventForm";
import SpisakSadrzaja from "./editEventPage/spisakSadrzaja";
import Navbar from "./editEventPage/Navbar";
import SpisakKarata from "./editEventPage/spisakKarata";
import { AddImageIcon } from "../../public";
import Schedule from "./editEventPage/Schedule";

const CreateEvent = () => {
  const [listaSadrzaja, setListaSadrzaja] = useState<Sadrzaj[]>([
    { id: "abc", name: "Hrana" },
    { id: "def", name: "Piće" },
    { id: "xyz", name: "Smeštaj" },
  ]);
  return (
    <>
      <Navbar />
      <div className="createPageWrapper">
        <h1 id="eventPageHeading">Kreiraj događaj</h1>
        <div className="create-event-container">
          <div className="event-form">
            <EventForm />
          </div>

          <div className="uploadBoxWrapper">
            <div className="upload-box">
              <div className="upload-icon">
                <img src={AddImageIcon} alt="addImageIcon" />
              </div>
              <div>Dodaj fotografiju</div>
            </div>
            <button className="gallery-button">Dodaj galeriju</button>
          </div>

          <div className="spisak-sadrzaja">
            <SpisakSadrzaja
              listaSadrzaja={listaSadrzaja}
              setListaSadrzaja={setListaSadrzaja}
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
    </>
  );
};

export default CreateEvent;
