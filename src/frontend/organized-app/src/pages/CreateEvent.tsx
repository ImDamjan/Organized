import { useState, useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import "./CreateEvent.css";
import EventForm from "./editEventPage/EventForm";
import SpisakSadrzaja from "./editEventPage/spisakSadrzaja";
import Navbar from "./editEventPage/Navbar";
import SpisakKarata from "./editEventPage/spisakKarata";
import { AddImageIcon } from "../assets/images";
import Schedule from "./editEventPage/Schedule";
import SadrzajPopup from "./editEventPage/popups/SadrzajPopup";
import UploadImage from "./editEventPage/popups/UploadImage";
import KartaPopup from "./editEventPage/popups/KartaPopup";
import UploadGallery from "./editEventPage/popups/UploadGallery";
import { handleEventPublish } from "../services/api";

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
  const [raspored, setRaspored] = useState<
    { vreme: string; aktivnost: string; datum: string }[]
  >([]);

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

  const methods = useForm<EventFormData>({
    defaultValues: {
      naziv: "",
      organizator: "",
      brojPosetilaca: "",
      startDate: null,
      endDate: null,
      adresa: null,
      grad: "",
      kategorije: [],
      opis: "",
    },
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

  const [sadrzaj, setSadrzaj] = useState<
    Record<string, { color: string; lista: Sadrzaj[] }>
  >({
    Hrana: { color: "#FFB74D", lista: [] },
    Piće: { color: "#4FC3F7", lista: [] },
    Smeštaj: { color: "#81C784", lista: [] },
  });

  const [listaKarata, setListaKarata] = useState<Karta[]>([]);

  const handlePublish = async () => {
    const formValues = methods.getValues();
    console.log(formValues);
    return;

    const formDataToSend = new FormData();

    const sadrzajArray: Sadrzaj[] = Object.entries(sadrzaj).map(
      ([tip, entry]) => ({
        tip,
        color: entry.color,
        stand: entry.lista.map((s) => ({
          dobavljac: s.dobavljac,
          lokacija: s.marker,
          nazivStanda: s.nazivStand,
          stavke: s.stavke.map((stavka) => ({
            imeStavke: stavka.naziv,
            kolicinaStavke: stavka.kolicina,
          })),
        })),
      }),
    );

    const kategorije = formData.kategorije.map((k) => k.value);

    const adresa = formData.adresa
      ? [
          {
            label: formData.adresa.label,
            koordinateAdrese: formData.adresa.position,
          },
        ]
      : [];

    const finalPayload: Dogadjaj = {
      name: formData.naziv,
      organizator: formData.organizator,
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

    formDataToSend.append("EventData", JSON.stringify(finalPayload));

    if (uploadedBlob) {
      formDataToSend.append("image", uploadedBlob, "naslovna.jpg");
    }

    images.forEach((imgObj, index) => {
      formDataToSend.append(`image${index + 1}`, imgObj.file, imgObj.file.name);
    });

    try {
      const response = await handleEventPublish(formDataToSend);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Slanje neuspešno: ${errorText}`);
      }

      const result = await response.json();
      console.log("Uspešno kreiran događaj:", result);
    } catch (error) {
      console.error("Greška prilikom slanja događaja:", error);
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
    <FormProvider {...methods}>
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
              prev.map((k) => (k.Id === updated.Id ? updated : k)),
            )
          }
          onClose={() => setIsKartaPopupOpen(false)}
        />
      )}

      <Navbar />
      <div className="createPageWrapper">
        <form onSubmit={methods.handleSubmit(handlePublish)}>
          <div className="headingWrapper">
            <h1 id="eventPageHeading">Kreiraj događaj</h1>
            <button type="submit">Publish</button>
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
              <div
                className="upload-box"
                onClick={() => setIsUploadShown(true)}
              >
                {image ? (
                  <img
                    src={image}
                    alt="uploaded"
                    className="uploaded-preview"
                  />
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
                isAdresaSet={!!methods.watch("adresa")}
              />
            </div>

            <div className="spisak-karata">
              <SpisakKarata
                listaKarata={listaKarata}
                setListaKarata={setListaKarata}
                onKartaClick={handleKartaClick}
                isDateSet={
                  formData.startDate != undefined &&
                  formData.endDate != undefined
                }
                datumPocetka={formData.startDate}
                datumZavrsetka={formData.endDate}
              />
            </div>

            <div className="schedule">
              <Schedule
                startDate={formData.startDate}
                endDate={formData.endDate}
                raspored={raspored}
                setRaspored={setRaspored}
              />
            </div>
          </div>
        </form>
      </div>

      <UploadImage
        isUploadShown={isUploadShown}
        setIsUploadShown={setIsUploadShown}
        setUploadedBlob={setUploadedBlob}
      />
    </FormProvider>
  );
};

export default CreateEvent;
