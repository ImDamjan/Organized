import "./AddButton.css";
import { PlusSignSvg, PenIcon, CheckMarkSvg } from "../../assets/images";
type addButtonTypes = {
  onClick: () => void;
  height?: string;
  isEdit?: boolean;
  isComplete?: boolean;
};
const AddButton = ({ onClick, height, isEdit, isComplete }: addButtonTypes) => {
  return (
    <div
      className="buttonWrapper"
      style={{ height: height, width: height }}
      onClick={onClick}
    >
      <img src={isEdit ? CheckMarkSvg : PlusSignSvg} alt="actionIcon" />
    </div>
  );
};

export default AddButton;
