import { useState } from "react";
import "./Card.css";

type cardPropsType = {
  title: string;
  content: string;
  onDelete: () => void;
  onSave: (newContent: string) => void;
};

function Card({ title, content, onDelete, onSave }: cardPropsType) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(content);

  const handleSave = () => {
    onSave(editedContent);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedContent(content);
    setIsEditing(false);
  };

  return (
    <div className="card">
      <h2>{title}</h2>

      {isEditing ? (
        <textarea
          value={editedContent}
          onChange={(e) => setEditedContent(e.target.value)}
        />
      ) : (
        <p>{content}</p>
      )}

      <div className="button-group">
        {isEditing ? (
          <>
            <button onClick={handleSave} className="button save-button">
              Save
            </button>
            <button onClick={handleCancel} className="button cancel-button">
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setIsEditing(true)}
              className="button edit-button"
            >
              Edit
            </button>
            <button onClick={onDelete} className="button delete-button">
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default Card;
