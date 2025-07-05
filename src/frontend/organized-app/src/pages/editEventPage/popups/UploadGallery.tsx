import React from "react";
import ImageUploading, {
  ImageListType,
  ImageType,
} from "react-images-uploading";
import "./UploadGallery.css";

export type StoredImage = {
  file: File;
  data_url: string;
};

type Props = {
  setIsShown: React.Dispatch<React.SetStateAction<boolean>>;
  maxImages?: number;
  images: StoredImage[];
  setImages: React.Dispatch<React.SetStateAction<StoredImage[]>>;
};

const fileToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });

const UploadGallery = ({
  setIsShown,
  maxImages = 4,
  images,
  setImages,
}: Props) => {
  const onChange = async (imageList: ImageListType) => {
    const imagesWithUrls = await Promise.all(
      imageList.map(async (img) => {
        if (!img.file) return null;
        return {
          file: img.file,
          data_url: await fileToDataUrl(img.file),
        };
      }),
    );

    setImages(imagesWithUrls.filter((img): img is StoredImage => img !== null));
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
          value={images.map((img) => ({ data_url: img.data_url }))}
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
              <button
                className="upload-btn"
                style={isDragging ? { color: "red" } : undefined}
                onClick={onImageUpload}
                {...dragProps}
              >
                Klikni ili prevuci slike
              </button>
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
            </div>
          )}
        </ImageUploading>
      </div>
    </div>
  );
};

export default UploadGallery;
