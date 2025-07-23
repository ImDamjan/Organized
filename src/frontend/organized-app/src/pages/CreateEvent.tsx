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
import ErrorBoundary from "./components/ErrorBoundary";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const sadrzajItemSchema = z.object({
  name: z.string().min(1, "Naziv sadržaja je obavezan"),
  color: z.string(),
  lista: z.array(z.any()).min(1, "Mora postojati bar jedan stand u sadržaju"),
});

export const dogadjajSchema = z.object({
  naziv: z
    .string()
    .min(3, { error: "Naziv mora imati bar 3 karaktera" })
    .max(100, { error: "Naziv može imati najviše 100 karaktera" }),

  organizator: z
    .string()
    .min(3, { error: "Organizator mora imati bar 3 karaktera" })
    .max(100, { error: "Organizator može imati najviše 100 karaktera" })
    .optional(),

  brojPosetilaca: z.preprocess((val) => {
    const num = Number(val);
    return isNaN(num) ? -1 : num;
  }, z.number().optional()),

  startDate: z.date({
    error: (issue) =>
      issue.input === undefined ? "Datum je obavezan" : "Nevažeći datum",
  }),

  endDate: z.date({
    error: (issue) =>
      issue.input === undefined ? "Datum je obavezan" : "Nevažeći datum",
  }),

  adresa: z
    .object({
      label: z.string(),
      value: z.string(),
      city: z.string().optional(),
      position: z.object({
        lat: z.number(),
        lng: z.number(),
      }),
    })
    .nullable()
    .refine((val) => val !== null, { message: "Adresa je obavezna" }),

  grad: z
    .string()
    .min(2, { error: "Grad mora imati bar 2 karaktera" })
    .max(50, { error: "Grad može imati najviše 50 karaktera" }),

  kategorije: z.array(z.any()).optional(),

  opis: z
    .string()
    .min(10, { error: "Opis mora imati bar 10 karaktera" })
    .max(1000, { error: "Opis može imati najviše 1000 karaktera" }),

  sadrzaj: z
    .array(sadrzajItemSchema)
    .optional()
    .default([])
    .refine(
      (arr) => arr.length === 0 || arr.every((item) => item.lista.length > 0),
      {
        message: "Ako postoji sadržaj, mora imati bar jedan stand",
      },
    ),

  karte: z
    .array(z.any())
    .min(1, { error: "Mora da postoji makar jedna karta!" }),

  eventImage: z
    .instanceof(Blob, { message: "Slika je obavezna" })
    .nullable()
    .refine((val) => val instanceof Blob, {
      message: "Slika je obavezna",
    }),
});

const defaultSadrzaj = [
  { name: "Hrana", color: "#FFB74D", lista: [] },
  { name: "Piće", color: "#4FC3F7", lista: [] },
  { name: "Smeštaj", color: "#81C784", lista: [] },
];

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

  const methods = useForm<Dogadjaj>({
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
      sadrzaj: defaultSadrzaj,
      karte: [],
      eventImage: null,
      raspored: [],
    },
    resolver: zodResolver(dogadjajSchema),
  });

  console.log(methods.formState.errors);

  const [selectedAddressPosition, setSelectedAddressPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const [selectedSadrzajTab, setSelectedSadrzajTab] = useState<string | null>(
    null,
  );

  const handlePublish = async () => {
    const formData = methods.getValues();

    // Transform sadrzaj from form to the API shape
    const sadrzajArray: SadrzajPayloadItem[] = formData.sadrzaj.map(
      (category) => ({
        tip: category.name,
        color: category.color,
        stand: category.lista.map((stand) => ({
          dobavljac: stand.dobavljac,
          lokacija: stand.marker,
          nazivStanda: stand.nazivStand,
          stavke: stand.stavke.map((stavka) => ({
            imeStavke: stavka.naziv,
            kolicinaStavke: stavka.kolicina,
          })),
        })),
      }),
    );

    // Map kategorije to array of string values (assuming .value exists)
    const kategorije = (formData.kategorije || []).map(
      (k: any) => k.value || k,
    );

    // Prepare adresa array as expected by backend
    const adresa = formData.adresa
      ? [
          {
            label: formData.adresa.label,
            koordinateAdrese: formData.adresa.position,
          },
        ]
      : [];

    // Build final payload with all required fields mapped correctly
    const finalPayload = {
      name: formData.naziv,
      organizator: formData.organizator || "",
      maxPosetilaca:
        typeof formData.brojPosetilaca === "number" &&
        !isNaN(formData.brojPosetilaca)
          ? formData.brojPosetilaca
          : undefined,
      adresa,
      opis: formData.opis,
      datumPocetka: formData.startDate?.toISOString() || "",
      datumZavrsetka: formData.endDate?.toISOString() || "",
      grad: formData.grad,
      drzava: "Srbija", // hardcoded?
      kategorije,
      raspored,
      karte: formData.karte,
      sadrzaj: sadrzajArray,
    };

    // Prepare FormData for submission (including images)
    const formDataToSend = new FormData();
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

  const {
    formState: { errors },
  } = methods;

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
        <ErrorBoundary>
          <SadrzajPopup
            setIsSadrzajOpened={setIsSadrzajOpened}
            selectedAddressPosition={selectedAddressPosition}
            selectedSadrzajTab={selectedSadrzajTab}
            setSelectedSadrzajTab={setSelectedSadrzajTab}
          />
        </ErrorBoundary>
      )}

      {isKartaPopupOpen && selectedKarta && (
        <KartaPopup
          selectedKartaId={selectedKarta.Id}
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
              />
            </div>

            <div className="uploadBoxWrapper">
              <div style={{ maxWidth: "300px", width: "100%" }}>
                <div
                  className={`upload-box ${errors.eventImage ? "upload-box-error" : ""}`}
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
                <div className="error-message">
                  {errors.eventImage ? (
                    errors.eventImage.message?.toString()
                  ) : (
                    <>&nbsp;</>
                  )}
                </div>{" "}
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
                setIsSadrzajOpened={setIsSadrzajOpened}
                setSelectedSadrzajTab={setSelectedSadrzajTab}
                isAdresaSet={!!methods.watch("adresa")}
              />
            </div>

            <div className="spisak-karata">
              <SpisakKarata
                onKartaClick={handleKartaClick}
                isDateSet={
                  !!methods.watch("startDate") && !!methods.watch("endDate")
                }
              />
            </div>

            <div className="schedule">
              <Schedule
                startDate={methods.watch("startDate")}
                endDate={methods.watch("endDate")}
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
