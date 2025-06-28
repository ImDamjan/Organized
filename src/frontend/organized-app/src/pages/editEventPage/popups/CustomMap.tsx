import { MapContainer, TileLayer, Marker, Popup, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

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
};

const CustomMap = ({
  markers,
  onMarkerChange,
  editableIds,
}: CustomMapProps) => {
  return (
    <div style={{ height: "300px", width: "100%" }}>
      <MapContainer
        center={{ lat: 51.505, lng: -0.09 }}
        zoom={17}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
        maxZoom={30}
        attributionControl={false}
      >
        <TileLayer url="https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png" />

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
      </MapContainer>
    </div>
  );
};

export default CustomMap;
