import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FormProvider, useForm } from "react-hook-form";
import { getEventById } from "../services/api";
import "./CreateEvent.css";
import EventForm from "./editEventPage/EventForm";
import SpisakSadrzaja from "./editEventPage/spisakSadrzaja";
import Navbar from "./editEventPage/Navbar";
import SpisakKarata from "./editEventPage/spisakKarata";
import { AddImageIcon, KorpaSvg } from "../assets/images";
import Schedule from "./editEventPage/Schedule";
import SadrzajPopup from "./editEventPage/popups/SadrzajPopup";
import UploadImage from "./editEventPage/popups/UploadImage";
import KartaPopup from "./editEventPage/popups/KartaPopup";
import UploadGallery from "./editEventPage/popups/UploadGallery";
import { handleEventPublish, updateEvent, deleteEvent } from "../services/api";
import ErrorBoundary from "./components/ErrorBoundary";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import LoadingWrapper from "./components/LoadingWrapper";

const url = import.meta.env.VITE_API_URL;
const standSchema = z
  .object({
    isNew: z.boolean().optional(),
    nazivStanda: z
      .string()
      .min(3, "Naziv štanda mora imati bar 3 karaktera")
      .max(100, "Naziv štanda može imati najviše 100 karaktera"),
    dobavljac: z
      .string()
      .refine((val) => val.trim() === "" || val.length >= 3, {
        message: "Dobavljač mora biti prazan ili imati bar 3 karaktera",
      })
      .optional(),
    stavke: z.array(
      z.object({
        imeStavke: z
          .string()
          .min(3, "Ime stavke mora imati bar 3 karaktera")
          .max(100, "Ime stavke može imati najviše 100 karaktera"),
        kolicinaStavke: z
          .string()
          .min(1, "Količina mora biti navedena")
          .max(100, "Količina može imati najviše 100 karaktera"),
      }),
    ),
  })
  .refine((data) => !data.isNew, {
    message: "Štand mora biti sačuvan!",
    path: ["isNew"],
  });

const sadrzajItemSchema = z.object({
  tip: z.string().min(1, "Naziv sadržaja je obavezan"),
  color: z.string(),
  stand: z
    .array(standSchema)
    .nonempty({ message: "Sadržaj mora imati barem jedan štand" }),
});

export const dogadjajSchema: z.ZodType<FinalPayload> = z.object({
  form: z.object({
    name: z
      .string()
      .min(3, { error: "Naziv mora imati bar 3 karaktera" })
      .max(100, { error: "Naziv može imati najviše 100 karaktera" }),

    organizator: z
      .string()
      .min(3, { error: "Organizator mora imati bar 3 karaktera" })
      .max(100, { error: "Organizator može imati najviše 100 karaktera" })
      .optional(),

    maxPosetilaca: z.preprocess((val) => {
      if (val === "" || val === null || val === undefined) return undefined;
      const parsed = Number(val);
      return isNaN(parsed) ? undefined : parsed;
    }, z.number().optional()),

    datumPocetka: z.date({
      error: (issue) =>
        issue.input === undefined ? "Datum je obavezan" : "Nevažeći datum",
    }),

    datumZavrsetka: z.date({
      error: (issue) =>
        issue.input === undefined ? "Datum je obavezan" : "Nevažeći datum",
    }),

    adresa: z
      .array(
        z.object({
          label: z.string(),
          koordinateAdrese: z.object({
            lat: z.number(),
            lng: z.number(),
          }),
        }),
      )
      .nonempty({ message: "Adresa je obavezna" }),

    grad: z.string(),

    kategorije: z.array(z.any()).optional(),

    opis: z
      .string()
      .min(10, { error: "Opis mora imati bar 10 karaktera" })
      .max(1000, { error: "Opis može imati najviše 1000 karaktera" }),

    sadrzaj: z.array(sadrzajItemSchema).refine(
      (items) => {
        const seen = new Set();
        return items.every((item) => {
          if (seen.has(item.tip)) {
            return false;
          }
          seen.add(item.tip);
          return true;
        });
      },
      {
        message: "Duplikat sadržaja nije dozvoljen.",
      },
    ),

    karte: z
      .array(z.any())
      .min(1, { error: "Mora da postoji makar jedna karta!" }),
  }),
  images: z.object({
    eventImage: z
      .instanceof(Blob, { message: "Slika je obavezna" })
      .nullable()
      .refine((val) => val instanceof Blob, {
        message: "Slika je obavezna",
      }),
    gallery: z.array(z.instanceof(Blob)).optional(),
  }),
});

const defaultSadrzaj = [
  { tip: "Hrana", color: "#FFB74D", stand: [] },
  { tip: "Piće", color: "#4FC3F7", stand: [] },
  { tip: "Smeštaj", color: "#81C784", stand: [] },
];

const CreateEvent = ({ isEditMode }: { isEditMode?: boolean }) => {
  const [isSadrzajOpened, setIsSadrzajOpened] = useState(false);
  const [isUploadShown, setIsUploadShown] = useState(false);
  const [uploadedBlob, setUploadedBlob] = useState<Blob | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [isGalleryShown, setIsGalleryShown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [selectedKartaId, setSelectedKartaId] = useState<string>("");
  const [isKartaPopupOpen, setIsKartaPopupOpen] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [shakeDelete, setShakeDelete] = useState(false);

  const navigate = useNavigate();
  const methods = useForm<FinalPayload>({
    defaultValues: {
      form: {
        maxPosetilaca: 0,
        drzava: "Srbija",
        sadrzaj: defaultSadrzaj,
        adresa: [],
        opis: "",
      },
      images: {
        gallery: [],
      },
    },
    resolver: zodResolver(dogadjajSchema),
  });

  useEffect(() => {
    if (!isEditMode) return;

    async function fetchData() {
      try {
        setIsLoading(true);
        const id = window.location.pathname.split("/").pop();
        if (id == undefined) return;
        const data = await getEventById(id);

        // Extract gallery and remove from data
        const galleryBlobsPromises = (data.galerija || []).map(async (item) => {
          const galleryBlob = await fetch(`${url}/${item}`, {
            credentials: "include",
          }).then((res) => res.blob());
          return galleryBlob;
        });
        const galleryBlobs = await Promise.all(galleryBlobsPromises);
        delete data.galerija;

        // Fetch main event image as blob
        const eventImageBlob = await fetch(`${url}/${data.eventImage}`, {
          credentials: "include",
        }).then((res) => res.blob());

        // ✅ Set blob in form and preview state
        methods.setValue("images.eventImage", eventImageBlob);

        const imageUrl = URL.createObjectURL(eventImageBlob);
        setImage(imageUrl);

        methods.setValue("images.gallery", galleryBlobs);

        // Fill form values
        methods.setValue("form.name", data.name ?? "");
        methods.setValue("form.organizator", data.owner.name ?? "");
        methods.setValue("form.maxPosetilaca", data.maxPosetilaca ?? 0);
        methods.setValue("form.datumPocetka", new Date(data.datumPocetka));
        methods.setValue("form.datumZavrsetka", new Date(data.datumZavrsetka));
        methods.setValue("form.adresa", data.adresa ?? []);
        methods.setValue("form.grad", data.grad ?? "");
        methods.setValue("form.opis", data.opis ?? "");
        methods.setValue("form.sadrzaj", data.sadrzaj ?? []);
        methods.setValue("form.kategorije", data.kategorije ?? []);
        methods.setValue("form.raspored", data.raspored ?? []);
        const karte = (data.karte || []).map(
          ({ id, vaziOd, vaziDo, ...rest }) => ({
            Id: id,
            vaziOd: vaziOd ? new Date(vaziOd) : null,
            vaziDo: vaziDo ? new Date(vaziDo) : null,
            ...rest,
          }),
        );
        methods.setValue("form.karte", karte ?? []);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching event data:", error);
      }
    }

    fetchData();
  }, [isEditMode, methods]);

  console.log(methods);
  const [selectedSadrzajTab, setSelectedSadrzajTab] = useState<string | null>(
    null,
  );

  console.log(methods.formState.errors);

  const handlePublish = async () => {
    const formData = methods.getValues();

    const formDataToSend = new FormData();
    formDataToSend.append("EventData", JSON.stringify(formData.form));

    formDataToSend.append("image", formData.images.eventImage, "naslovna.jpg");

    formData.images.gallery.forEach((imgObj, index) => {
      formDataToSend.append(`image${index + 1}`, imgObj, imgObj.name);
    });

    try {
      if (isEditMode) {
        const id = window.location.pathname.split("/").pop();
        if (id) {
          await updateEvent(id, formDataToSend);
        }
      } else {
        const response = await handleEventPublish(formDataToSend);
        console.log("edited");
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Slanje neuspešno: ${errorText}`);
        }
      }
      navigate("/myEvents");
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
    setSelectedKartaId(karta.Id);
    setIsKartaPopupOpen(true);
  };

  const {
    formState: { errors },
  } = methods;

  console.log(isKartaPopupOpen, selectedKartaId);
  return (
    <FormProvider {...methods}>
      {isGalleryShown && <UploadGallery setIsShown={setIsGalleryShown} />}
      {isSadrzajOpened && (
        <ErrorBoundary>
          <SadrzajPopup
            setIsSadrzajOpened={setIsSadrzajOpened}
            selectedSadrzajTab={selectedSadrzajTab}
            setSelectedSadrzajTab={setSelectedSadrzajTab}
          />
        </ErrorBoundary>
      )}

      {isKartaPopupOpen && selectedKartaId && (
        <KartaPopup
          selectedKartaId={selectedKartaId}
          setSelectedKartaId={setSelectedKartaId}
          onClose={() => setIsKartaPopupOpen(false)}
        />
      )}

      <Navbar />
      <div className="createPageWrapper">
        <form>
          <div className="headingWrapper">
            <h1 id="eventPageHeading">
              {isEditMode ? "Ažuriraj događaj" : "Kreiraj događaj"}
            </h1>
            <div className="buttons-container">
              {isEditMode && (
                <>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirmDelete) {
                        setConfirmDelete(true);
                        setShakeDelete(true);
                        setTimeout(() => setShakeDelete(false), 300);
                        setTimeout(() => setConfirmDelete(false), 900);
                      } else {
                        try {
                          const id = window.location.pathname.split("/").pop();
                          if (id) {
                            await deleteEvent(id);
                            navigate("/myEvents");
                          }
                        } catch (error) {
                          console.error("Error deleting event:", error);
                        }
                        setConfirmDelete(false);
                      }
                    }}
                    className={`delete-event-button ${
                      confirmDelete ? "confirm-delete" : ""
                    } ${shakeDelete ? "shake" : ""}`}
                  >
                    Obriši događaj
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/myEvents")}
                    className="cancel-event-button"
                  >
                    Otkaži
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={methods.handleSubmit(handlePublish)}
              >
                {isEditMode ? "Ažuriraj" : "Objavi"}
              </button>
            </div>
          </div>
          <LoadingWrapper loading={isLoading}>
            <div className="create-event-container">
              <div className="event-form">
                <EventForm isEditMode={isEditMode} />
              </div>

              <div className="uploadBoxWrapper">
                <div style={{ maxWidth: "300px", width: "100%" }}>
                  <div
                    className={`upload-box ${
                      errors.images?.eventImage ? "upload-box-error" : ""
                    }`}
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
                    {errors.images?.eventImage ? (
                      errors.images?.eventImage.message?.toString()
                    ) : (
                      <>&nbsp;</>
                    )}
                  </div>{" "}
                </div>
                <button
                  type="button"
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
                  isAdresaSet={methods.watch("form.adresa")?.length > 0}
                />
              </div>

              <div className="spisak-karata">
                <SpisakKarata
                  onKartaClick={handleKartaClick}
                  isDateSet={
                    !!methods.watch("form.datumPocetka") &&
                    !!methods.watch("form.datumZavrsetka")
                  }
                  isEditMode={isEditMode}
                />
              </div>

              <div className="schedule">
                <Schedule />
              </div>
            </div>
          </LoadingWrapper>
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
