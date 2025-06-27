import "./spisakKarata.css";
import { DeleteSadrzajSvg } from "../../../public/index.ts";
import AddButton from "../components/AddButton.tsx";
import { TicketIconSvg } from "../../../public/index.ts";

const SpisakKarata = () => {
  return (
    <div className="spisakMainWrapper">
      <h1>Cenovnik karata</h1>
      <div className="spisakWrapper">
        {["hrana", "pice", "smestaj", "tus"].map((elem) => (
          <div className="sadrzajElem">
            <div className="smallerWrapper">
              <div className="svgElem">
                <img src={TicketIconSvg} alt="ticketIcon" />
              </div>
              <h2>{elem}</h2>
            </div>
            <div className="smallerWrapper2">
              <h2>100 $</h2>
              <img src={DeleteSadrzajSvg} alt="deleteElem" />
            </div>
          </div>
        ))}
      </div>
      <AddButton />
    </div>
  );
};

export default SpisakKarata;
