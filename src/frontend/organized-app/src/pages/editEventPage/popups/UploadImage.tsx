import { useEffect, useRef, useState } from "react";
import { useFormContext } from "react-hook-form";
import Croppie from "croppie";
import "croppie/croppie.css";
import "./UploadImage.css";

const MAX_FILE_SIZE_MB = 5;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

type Props = {
  isUploadShown: boolean;
  setIsUploadShown: React.Dispatch<React.SetStateAction<boolean>>;
  setUploadedBlob: React.Dispatch<React.SetStateAction<Blob | null>>;
  isProfileAvatar?: boolean;
};

const UploadImage = ({
  isUploadShown,
  setIsUploadShown,
  setUploadedBlob,
  isProfileAvatar,
}: Props) => {
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
  const croppieInstance = useRef<Croppie | null>(null);
  const croppieContainerRef = useRef<HTMLDivElement>(null);

  const {
    setValue,
    formState: { errors },
    clearErrors,
  } = useFormContext<FinalPayload>();

  const handleClickWrapper = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).id === "uploadImageWrapper") {
      setIsUploadShown(false);
      setDroppedFiles([]);
    }
  };

  const dragOverHandler = (e: React.DragEvent) => e.preventDefault();

  const dropHandler = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      alert("Dozvoljeni su samo formati slika (JPEG, PNG, WebP).");
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      alert(`Maksimalna veličina slike je ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }

    setDroppedFiles([file]);
    clearErrors("images.eventImage");
  };

  useEffect(() => {
    if (droppedFiles.length === 0 || !croppieContainerRef.current) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (croppieInstance.current) croppieInstance.current.destroy();

      const croppie = new Croppie(croppieContainerRef.current!, {
        showZoomer: true,
        enableOrientation: true,
        mouseWheelZoom: true,
        viewport: {
          width: isProfileAvatar ? 180 : 300,
          height: isProfileAvatar ? 180 : 200,
          type: isProfileAvatar ? "circle" : "square",
        },
        boundary: {
          width: isProfileAvatar ? 240 : 400,
          height: isProfileAvatar ? 240 : 300,
        },
      });

      croppieInstance.current = croppie;
      croppie.bind({ url: reader.result as string });
    };

    reader.readAsDataURL(droppedFiles[0]);
  }, [droppedFiles]);

  const handleSave = async () => {
    if (!croppieInstance.current) return;

    try {
      const blob = await croppieInstance.current.result({
        type: "blob",
        size: "viewport",
      });

      setUploadedBlob(blob);
      setValue("images.eventImage", blob, { shouldValidate: true });
      clearErrors("images.eventImage");

      croppieInstance.current.destroy();
      croppieInstance.current = null;
      setDroppedFiles([]);
      setIsUploadShown(false);
    } catch (err) {
      console.error("Error cropping image:", err);
    }
  };

  if (!isUploadShown) return null;

  return (
    <div
      id="uploadImageWrapper"
      className="upload-wrapper"
      onClick={handleClickWrapper}
      onDragOver={dragOverHandler}
      onDrop={dropHandler}
    >
      <div className="upload-content" onClick={(e) => e.stopPropagation()}>
        <h2>Otpremite sliku</h2>
        <div
          className={`upload-drop-area ${
            errors.images?.eventImage ? "error-border" : ""
          }`}
        >
          {droppedFiles.length > 0 ? (
            <div ref={croppieContainerRef}></div>
          ) : (
            <>
              <p
                onClick={() => document.getElementById("fileInput")?.click()}
                style={{
                  cursor: "pointer",
                  transition: "color 0.3s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "orange")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "inherit")}
              >
                Dodirnite za odabir slike ili prevucite sliku ovde
              </p>
              <input
                id="fileInput"
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (!ALLOWED_TYPES.includes(file.type)) {
                      alert(
                        "Dozvoljeni su samo formati slika (JPEG, PNG, WebP).",
                      );
                      return;
                    }
                    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
                      alert(
                        `Maksimalna veličina slike je ${MAX_FILE_SIZE_MB}MB.`,
                      );
                      return;
                    }
                    setDroppedFiles([file]);
                    clearErrors("images.eventImage");
                  }
                }}
              />
            </>
          )}
        </div>
        {errors.images?.eventImage && (
          <div className="error-message">
            {errors.images?.eventImage.message}
          </div>
        )}
        {droppedFiles.length > 0 && (
          <div className="upload-actions">
            <button onClick={handleSave}>Save</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadImage;
