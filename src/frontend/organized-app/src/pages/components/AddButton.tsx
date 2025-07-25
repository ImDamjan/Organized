import "./AddButton.css";
import { PlusSignSvg } from "../../assets/images";
type addButtonTypes = {
  onClick: () => void;
  height?: string;
};
const AddButton = ({ onClick, height }: addButtonTypes) => {
  return (
    <div
      className="buttonWrapper"
      style={{ height: height, width: height }}
      onClick={onClick}
    >
      <img src={PlusSignSvg} alt="plusSign" />
    </div>
  );
};

export default AddButton;
