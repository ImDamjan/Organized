import { useState } from "react";
export default function TestState() {
  const [isEditing, setIsEditing] = useState(false);
  return (
    <div>
      <div>isEditing: {isEditing ? "TRUE" : "FALSE"}</div>
      <button onClick={() => setIsEditing((x) => !x)}>
        {isEditing ? "KLIK ZA FALSE" : "KLIK ZA TRUE"}
      </button>
      <input disabled={!isEditing} placeholder="probaj ovde" />
    </div>
  );
}