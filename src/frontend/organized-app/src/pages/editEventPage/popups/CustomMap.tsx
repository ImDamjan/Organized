import { useEffect, useState } from "react";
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
import { TileSvg } from "../../../../public";

const greenIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const orangeIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

type MarkerData = {
  id: string;
  nazivStand: string;
  position: { lat: number; lng: number };
};

type CustomMapProps = {
  markers: MarkerData[];
  onMarkerChange: (id: string, pos: { lat: number; lng: number }) => void;
  editableIds: string[];
  selectedAddressPosition: { lat: number; lng: number } | null;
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

const CustomMap = ({
  markers,
  onMarkerChange,
  editableIds,
  selectedAddressPosition,
}: CustomMapProps) => {
  const [isTiles, setIsTiles] = useState(true);

  const defaultCenter = selectedAddressPosition ?? { lat: 51.505, lng: -0.09 };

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
              icon={isEditable ? orangeIcon : greenIcon}
              draggable={isEditable}
              eventHandlers={{
                dragend: (e) => {
                  const { lat, lng } = e.target.getLatLng();
                  onMarkerChange(marker.id, { lat, lng });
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

export default CustomMap;
