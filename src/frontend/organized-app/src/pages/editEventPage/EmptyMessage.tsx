import "./EmptyMessage.css";
import {
  DateIcon,
  LocationIcon,
  KartaSvg,
  OrangePlusIcon,
} from "../../assets/images";

type emptyMessageTypes = {
  children: string;
  svg: svgOptions;
};
type svgOptions = "datum" | "lokacija" | "karta" | "plus";

const getIcon = (svg: svgOptions) => {
  switch (svg) {
    case "plus":
      return <img src={OrangePlusIcon} alt="date" />;
    case "lokacija":
      return <img src={LocationIcon} alt="date" />;
    case "datum":
      return <img src={DateIcon} alt="date" />;
    case "karta":
      return <img src={KartaSvg} alt="date" />;
    default:
      return <div className="emojiIcon">➕</div>;
  }
};

const EmptyMessage = ({ children, svg }: emptyMessageTypes) => {
  return (
    <div className="emptyMessageWrapper">
      {getIcon(svg)}
      <p className="emptyMessage">{children}</p>
    </div>
  );
};

export default EmptyMessage;
