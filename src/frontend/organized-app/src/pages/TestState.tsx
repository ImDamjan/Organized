import { useState } from "react";

export default function ProfileTest() {
  const initialUser = {
    ime: "Marko",
    prezime: "Marković",
    adresa: "Bulevar Kralja Aleksandra 73",
    telefon: "+381601234567",
    drzava: "Srbija",
    grad: "Beograd",
    email: "marko.markovic@example.com",
    lozinka: "tajna123",
  };
  const [user, setUser] = useState(initialUser);
  const [draft, setDraft] = useState(initialUser);
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDraft({
      ...draft,
      [e.target.name]: e.target.value,
    });
  };

  const handleEdit = () => {
    setDraft(user);
    setNewPassword("");
    setConfirmPassword("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraft(user);
    setNewPassword("");
    setConfirmPassword("");
    setIsEditing(false);
  };

  const handleConfirm = () => {
    let updatedUser = { ...draft };
    if (newPassword && newPassword === confirmPassword) {
      updatedUser.lozinka = newPassword;
    }
    setUser(updatedUser);
    setIsEditing(false);
    setNewPassword("");
    setConfirmPassword("");
  };
console.log("isEditing:", isEditing);
  return (
    <div style={{ display: "flex", gap: 40 }}>
      <div style={{ flex: 1, maxWidth: 400 }}>
        <h2>Profil</h2>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ flex: 1 }}>
            <label>Ime:</label>
            <input
              name="ime"
              value={isEditing ? draft.ime : user.ime}
              onChange={isEditing ? handleChange : undefined}
              disabled={!isEditing}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label>Prezime:</label>
            <input
              name="prezime"
              value={isEditing ? draft.prezime : user.prezime}
              onChange={isEditing ? handleChange : undefined}
              disabled={!isEditing}
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
          <div style={{ flex: 1 }}>
            <label>Email:</label>
            <input
              name="email"
              value={isEditing ? draft.email : user.email}
              onChange={isEditing ? handleChange : undefined}
              disabled={!isEditing}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label>Adresa:</label>
            <input
              name="adresa"
              value={isEditing ? draft.adresa : user.adresa}
              onChange={isEditing ? handleChange : undefined}
              disabled={!isEditing}
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
          <div style={{ flex: 1 }}>
            <label>Grad:</label>
            <input
              name="grad"
              value={isEditing ? draft.grad : user.grad}
              onChange={isEditing ? handleChange : undefined}
              disabled={!isEditing}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label>Država:</label>
            <input
              name="drzava"
              value={isEditing ? draft.drzava : user.drzava}
              onChange={isEditing ? handleChange : undefined}
              disabled={!isEditing}
            />
          </div>
        </div>
        <div style={{ marginTop: 8 }}>
          <label>Telefon:</label>
          <input
            name="telefon"
            value={isEditing ? draft.telefon : user.telefon}
            onChange={isEditing ? handleChange : undefined}
            disabled={!isEditing}
          />
        </div>
        <div style={{ marginTop: 16 }}>
          <label>Lozinka:</label>
          {!isEditing ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                type={showPassword ? "text" : "password"}
                value={user.lozinka}
                readOnly
                style={{ flex: 1 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? "Sakrij" : "Prikaži"}
              </button>
            </div>
          ) : (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Nova lozinka"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? "Sakrij" : "Prikaži"}
                </button>
              </div>
              <div style={{ marginTop: 8 }}>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Potvrdi lozinku"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  style={{ width: "100%" }}
                />
              </div>
            </>
          )}
        </div>
        <div style={{ marginTop: 24 }}>
          {!isEditing ? (
            <button type="button" onClick={handleEdit}>
              Uredi
            </button>
          ) : (
            <>
              <button type="button" onClick={handleConfirm} style={{ marginRight: 8 }}>
                Potvrdi
              </button>
              <button type="button" onClick={handleCancel}>
                Otkaži
              </button>
            </>
          )}
        </div>
      </div>
      <div style={{
        minWidth: 200,
        alignSelf: "flex-start",
        display: "flex",
        flexDirection: "column",
        gap: 24,
        background: "#f3f3f3",
        borderRadius: 16,
        padding: 24,
        minHeight: 250,
      }}>
        <div>
          <img
            src="/profilneSlike/default-user.png"
            alt="Profilna"
            style={{
              width: 120,
              height: 120,
              borderRadius: "50%",
              objectFit: "cover",
              border: "2px solid #bbb"
            }}
          />
        </div>
        <button style={{ marginTop: 16 }}>Novčanik</button>
        <button style={{ marginTop: 8 }}>Moje karte</button>
      </div>
    </div>
  );
}
