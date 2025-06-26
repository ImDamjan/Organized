import "./spisakSadrzaja.css";
import { DeleteSadrzajSvg } from "../../../public/index.ts";

const SpisakSadrzaja = () => {
  return (
    <div className="spisakMainWrapper">
      <h1>Spisak sadržaja</h1>
      <div className="spisakWrapper">
        {["hrana", "pice", "smestaj", "tus"].map((elem) => (
          <div className="sadrzajElem">
            <div className="smallerWrapper">
              <div className="svgElem"></div>
              <h2>{elem}</h2>
            </div>
            <img src={DeleteSadrzajSvg} alt="deleteElem" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default SpisakSadrzaja;
