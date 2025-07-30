import {
  TipHranaSvg,
  TipPiceSvg,
  TipSmestajSvg,
  TipNewSvg,
  TileSvg,
} from "../../../assets/images";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Tooltip,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import { hexToCSSFilter } from "hex-to-css-filter";

type MarkerData = {
  id: string;
  nazivStand: string;
  position: { lat: number; lng: number };
  tipStanda: string;
  color: string;
};

type CustomMapProps = {
  markers: MarkerData[];
  onMarkerChange: (id: string, pos: { lat: number; lng: number }) => void;
  editableIds: string[];
  selectedAddressPosition: { lat: number; lng: number } | null;
};

const createDivIcon = (
  svgUrl: string,
  borderColor: string | null,
  imgFilter: string | null,
) =>
  L.divIcon({
    className: "",
    html: `
      <div style="
        width: 36px;
        height: 36px;
        box-sizing: border-box;
        border: ${borderColor ? `4px dotted ${borderColor}` : "none"};
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        border-radius: 6px;
      ">
        <img 
          src="${svgUrl}" 
          style="width: 30px; height: 30px; filter: ${imgFilter ?? "none"}" 
        />
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });

const svgMap: Record<string, string> = {
  Hrana: TipHranaSvg,
  Piće: TipPiceSvg,
  Smeštaj: TipSmestajSvg,
};

const CustomMap = ({
  markers,
  editableIds,
}: Omit<CustomMapProps, "selectedAddressPosition">) => {
  const { watch } = useFormContext<FinalPayload>();
  const selectedAddressPosition = watch("form.adresa")[0].koordinateAdrese ?? {
    lat: 51.505,
    lng: -0.09,
  };
  const [isTiles, setIsTiles] = useState(true);
  const { getValues, setValue } = useFormContext<FinalPayload>();

  const defaultCenter = selectedAddressPosition ?? { lat: 51.505, lng: -0.09 };

  const getCustomIcon = (tip: string, isEditable: boolean, color: string) => {
    const svgUrl = svgMap[tip] || TipNewSvg;

    let imgFilter = "none";
    try {
      imgFilter = hexToCSSFilter(color).filter;
    } catch {
      imgFilter = "none";
    }

    const borderColor = isEditable ? color : null;

    return createDivIcon(svgUrl, borderColor, imgFilter);
  };

  const handleMarkerChange = (
    id: string,
    newPosition: { lat: number; lng: number },
  ) => {
    const currentMarkers = getValues("form.sadrzaj");
    const updatedMarkers = currentMarkers.map((entry: any) => {
      return {
        ...entry,
        stand: entry.stand.map((stand: any) =>
          stand.id === id ? { ...stand, lokacija: newPosition } : stand,
        ),
      };
    });
    setValue("form.sadrzaj", updatedMarkers);
  };

  return (
    <div style={{ height: "300px", width: "100%" }}>
      <MapContainer
        center={defaultCenter}
        zoom={17}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
        maxZoom={35}
        attributionControl={false}
      >
        {isTiles ? (
          <TileLayer
            maxZoom={35}
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
        ) : (
          <>
            <TileLayer
              maxZoom={35}
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
              opacity={0.7}
              maxZoom={35}
            />
          </>
        )}

        {markers.map((marker) => {
          const isEditable = editableIds.includes(marker.id);
          return (
            <Marker
              key={marker.id}
              position={marker.position}
              icon={getCustomIcon(marker.tipStanda, isEditable, marker.color)}
              draggable={isEditable}
              eventHandlers={{
                dragend: (e) => {
                  const { lat, lng } = e.target.getLatLng();
                  handleMarkerChange(marker.id, { lat, lng });
                },
              }}
            >
              <Popup>{marker.nazivStand || "Marker"}</Popup>
              <Tooltip>{marker.nazivStand || "Pomeriv marker"}</Tooltip>
            </Marker>
          );
        })}

        <MapCenterSetter position={selectedAddressPosition} />
        <TileToggleControl
          isTiles={isTiles}
          toggleTiles={() => setIsTiles((prev) => !prev)}
        />
      </MapContainer>
    </div>
  );
};

const MapCenterSetter = ({
  position,
}: {
  position: { lat: number; lng: number } | null;
}) => {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView(position, 17);
    }
  }, [position, map]);

  return null;
};

const TileToggleControl = ({
  isTiles,
  toggleTiles,
}: {
  isTiles: boolean;
  toggleTiles: () => void;
}) => {
  const map = useMap();

  useEffect(() => {
    const Control = L.Control.extend({
      onAdd: function () {
        const btn = L.DomUtil.create("div", "leaflet-bar leaflet-control");
        btn.title = "Toggle map tile layer";
        btn.style.border = "none";
        btn.style.width = "40px";
        btn.style.height = "40px";
        btn.style.cursor = "pointer";
        btn.style.display = "flex";
        btn.style.alignItems = "center";
        btn.style.justifyContent = "center";
        btn.style.borderRadius = "4px";
        btn.style.userSelect = "none";
        btn.style.backgroundColor = !isTiles ? "#0b74de" : "transparent";

        const img = document.createElement("img");
        img.src = TileSvg;
        img.alt = isTiles ? "Tile layer enabled" : "Tile layer disabled";
        img.style.width = "24px";
        img.style.height = "24px";
        img.style.filter = isTiles ? "brightness(1)" : "brightness(0.5)";

        btn.appendChild(img);

        btn.onclick = (e) => {
          e.preventDefault();
          toggleTiles();
        };

        L.DomEvent.disableClickPropagation(btn);
        return btn;
      },
    });

    const tileToggleControl = new Control({ position: "topright" });
    tileToggleControl.addTo(map);

    return () => {
      tileToggleControl.remove();
    };
  }, [map, isTiles, toggleTiles]);

  return null;
};

export default CustomMap;
