import "./AddButton.css";
import { PlusSignSvg } from "../../../public";
type addButtonTypes = {
  onClick: () => void;
};
const AddButton = ({ onClick }: addButtonTypes) => {
  return (
    <div className="buttonWrapper" onClick={onClick}>
      <img src={PlusSignSvg} alt="plusSign" />
    </div>
  );
};

export default AddButton;
