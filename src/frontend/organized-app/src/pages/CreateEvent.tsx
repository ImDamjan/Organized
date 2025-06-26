import EventForm from "./editEventPage/EventForm";
import SpisakSadrzaja from "./editEventPage/spisakSadrzaja";
import Navbar from "./editEventPage/Navbar";

const CreateEvent = () => {
  return (
    <>
      <Navbar />
      <SpisakSadrzaja />
      <EventForm />
    </>
  );
};

export default CreateEvent;
