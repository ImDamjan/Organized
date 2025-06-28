import { useEffect, useRef, useState } from "react";
import Croppie from "croppie";
import "croppie/croppie.css";
import "./UploadImage.css";

type Props = {
  isUploadShown: boolean;
  setIsUploadShown: React.Dispatch<React.SetStateAction<boolean>>;
  setUploadedBlob: React.Dispatch<React.SetStateAction<Blob | null>>;
};

const UploadImage = ({
  isUploadShown,
  setIsUploadShown,
  setUploadedBlob,
}: Props) => {
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
  const croppieInstance = useRef<Croppie | null>(null);
  const croppieContainerRef = useRef<HTMLDivElement>(null);

  const handleClickWrapper = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).id === "uploadImageWrapper") {
      setIsUploadShown(false);
      setDroppedFiles([]);
    }
  };

  const dragOverHandler = (e: React.DragEvent) => e.preventDefault();

  const dropHandler = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      setDroppedFiles([files[0]]);
    }
  };

  useEffect(() => {
    if (droppedFiles.length === 0 || !croppieContainerRef.current) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (croppieInstance.current) croppieInstance.current.destroy();

      const croppie = new Croppie(croppieContainerRef.current, {
        showZoomer: true,
        enableOrientation: true,
        mouseWheelZoom: true,
        viewport: { width: 300, height: 200, type: "square" },
        boundary: { width: 400, height: 300 },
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

      setUploadedBlob(blob); // Save blob to parent state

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
        <h2>Upload image</h2>
        <div className="upload-drop-area">
          {droppedFiles.length > 0 ? (
            <div ref={croppieContainerRef}></div>
          ) : (
            <p>Prevuci sliku ovde</p>
          )}
        </div>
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
