import { useParams } from "react-router-dom";
import type { EventType } from "../data/events";
import "./EventDetails.css";

type EventDetailsProps = {
  events: EventType[];
};

const EventDetails: React.FC<EventDetailsProps> = ({ events }) => {
  const { id } = useParams<{ id: string }>();
  const eventId = Number(id);

  const event = events.find((e) => e.id === eventId);

  if (!event) {
    return <p>Događaj nije pronađen.</p>;
  }

  return (
    <div className="event-details-container">
      <h1>{event.title}</h1>
      <p>
        <strong>Datum:</strong> {event.date}
      </p>
      <p>
        <strong>Opis:</strong> {event.description}
      </p>
    </div>
  );
};

export default EventDetails;
