import "./AddButton.css";
import { PlusSignSvg, PenIcon } from "../../assets/images";
type addButtonTypes = {
  onClick: () => void;
  height?: string;
  isEdit?: boolean;
};
const AddButton = ({ onClick, height, isEdit }: addButtonTypes) => {
  return (
    <div
      className="buttonWrapper"
      style={{ height: height, width: height }}
      onClick={onClick}
    >
      <img src={isEdit ? PenIcon : PlusSignSvg} alt="plusSign" />
    </div>
  );
};

export default AddButton;
