import React from "react";
import ImageUploading from "react-images-uploading";
import type { ImageListType } from "react-images-uploading";
import "./UploadGallery.css";
import { useFormContext } from "react-hook-form";

type Props = {
  setIsShown: React.Dispatch<React.SetStateAction<boolean>>;
  maxImages?: number;
};

const UploadGallery = ({ setIsShown, maxImages = 4 }: Props) => {
  const { setValue, watch } = useFormContext<FinalPayload>();
  const galleryFiles: File[] = watch("images.gallery") || [];

  const onChange = async (imageList: ImageListType) => {
    const filesOnly = imageList
      .map((img) => img.file)
      .filter((file): file is File => !!file);

    setValue("images.gallery", filesOnly);
  };

  const handleWrapperClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      (e.target as HTMLElement).classList.contains("upload-gallery-overlay")
    ) {
      setIsShown(false);
    }
  };

  return (
    <div className="upload-gallery-overlay" onClick={handleWrapperClick}>
      <div
        className="upload-gallery-popup"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Dodaj fotografije</h2>
        <ImageUploading
          multiple
          value={galleryFiles.map((file) => ({
            file,
            data_url: URL.createObjectURL(file),
          }))}
          onChange={onChange}
          maxNumber={maxImages}
          dataURLKey="data_url"
        >
          {({
            imageList,
            onImageUpload,
            onImageRemoveAll,
            onImageUpdate,
            onImageRemove,
            isDragging,
            dragProps,
          }) => (
            <div className="upload__image-wrapper">
              {galleryFiles.length < maxImages && (
                <div
                  className="upload-dropzone"
                  onClick={onImageUpload}
                  {...dragProps}
                >
                  <p>Prevuci slike ovde ili klikni</p>
                </div>
              )}
              {imageList.length > 0 && (
                <button className="remove-all-btn" onClick={onImageRemoveAll}>
                  Ukloni sve
                </button>
              )}
              <div className="image-preview-grid">
                {imageList.map((image, index) => (
                  <div
                    key={index}
                    className="image-item"
                    onClick={() => onImageUpdate(index)}
                  >
                    <img src={image.data_url} alt={`preview-${index}`} />
                    <div
                      className="image-actions"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        title="Ukloni"
                        onClick={() => onImageRemove(index)}
                      >
                        &times;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {galleryFiles.length > 0 && (
                <div className="bottom-right-ok">
                  <button
                    onClick={() => setIsShown(false)}
                    style={{
                      backgroundColor: "orange",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      padding: "10px 20px",
                      cursor: "pointer",
                      fontWeight: "bold",
                    }}
                  >
                    OK
                  </button>
                </div>
              )}
            </div>
          )}
        </ImageUploading>
      </div>
    </div>
  );
};

export default UploadGallery;
