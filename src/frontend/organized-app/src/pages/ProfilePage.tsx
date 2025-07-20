import React, { useState } from "react";
import "./ProfilePage.css";

const dummyUser = {
  ime: "Marko",
  prezime: "Marković",
  adresa: "Bulevar Kralja Aleksandra 73",
  telefon: "+381601234567",
  drzava: "Srbija",
  grad: "Beograd",
  email: "marko.markovic@example.com",
  lozinka: "tajna123",
  profilna: "",
};

const ProfilePage = () => {
  // Glavni podaci korisnika
  const [user, setUser] = useState({ ...dummyUser });

  // Podaci za izmenu (edit mode)
  const [editUser, setEditUser] = useState({ ...dummyUser });

  // Stanja za UI/UX
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarPreview, setAvatarPreview] = useState(user.profilna);

  // Pokreće edit mod
  const handleEdit = () => {
    setEditUser(user);
    setIsEditing(true);
    setNewPassword("");
    setConfirmPassword("");
    setAvatarPreview(user.profilna);
  };

  // Otkazuje izmenu i vraća stare podatke
  const handleCancel = () => {
    setEditUser(user);
    setIsEditing(false);
    setNewPassword("");
    setConfirmPassword("");
    setAvatarPreview(user.profilna);
  };

  // Potvrđuje izmenu i menja podatke
  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();

    let updatedUser = { ...editUser };

    // Ako korisnik unosi novu lozinku i potvrdi je ispravno
    if (newPassword && newPassword === confirmPassword) {
      updatedUser.lozinka = newPassword;
    }

    updatedUser.profilna = avatarPreview;
    setUser(updatedUser);
    setIsEditing(false);
    setNewPassword("");
    setConfirmPassword("");
  };

  // Sluša promene u inputima (osim za lozinke)
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditUser({
      ...editUser,
      [e.target.name]: e.target.value,
    });
  };

  // Promena profilne slike (samo lokalni preview)
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (ev) => {
        setAvatarPreview(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  console.log("isEditing:", isEditing);
  return (
    <div className="profile-container">
      <div className="profile-header">
        <h2>Profil</h2>
      </div>
      <div className="profile-content">
        {/* LEVA STRANA - Forma sa poljima */}
        <form className="profile-form" onSubmit={handleConfirm} autoComplete="off">
          <div className="profile-row">
            <div className="profile-field">
              <label>Ime</label>
              <input
                type="text"
                name="ime"
                value={isEditing ? editUser.ime : user.ime}
                onChange={handleChange}
                disabled={!isEditing}
                autoComplete="off"
              />
            </div>
            <div className="profile-field">
              <label>Prezime</label>
              <input
                type="text"
                name="prezime"
                value={isEditing ? editUser.prezime : user.prezime}
                onChange={handleChange}
                disabled={!isEditing}
                autoComplete="off"
              />
            </div>
          </div>
          <div className="profile-row">
            <div className="profile-field">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={isEditing ? editUser.email : user.email}
                onChange={handleChange}
                disabled={!isEditing}
                autoComplete="off"
              />
            </div>
            <div className="profile-field">
              <label>Adresa</label>
              <input
                type="text"
                name="adresa"
                value={isEditing ? editUser.adresa : user.adresa}
                onChange={handleChange}
                disabled={!isEditing}
                autoComplete="off"
              />
            </div>
          </div>
          <div className="profile-row">
            <div className="profile-field">
              <label>Grad</label>
              <input
                type="text"
                name="grad"
                value={isEditing ? editUser.grad : user.grad}
                onChange={handleChange}
                disabled={!isEditing}
                autoComplete="off"
              />
            </div>
            <div className="profile-field">
              <label>Država</label>
              <input
                type="text"
                name="drzava"
                value={isEditing ? editUser.drzava : user.drzava}
                onChange={handleChange}
                disabled={!isEditing}
                autoComplete="off"
              />
            </div>
          </div>
          <div className="profile-row">
            <div className="profile-field">
              <label>Broj telefona</label>
              <input
                type="tel"
                name="telefon"
                value={isEditing ? editUser.telefon : user.telefon}
                onChange={handleChange}
                disabled={!isEditing}
                autoComplete="off"
              />
            </div>
            {/* LOZINKE */}
            {isEditing ? (
              <>
                <div className="profile-field">
                  <label>Nova lozinka</label>
                  <div className="password-input-wrapper">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="newPassword"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      tabIndex={-1}
                    >
                      {showPassword ? "Sakrij" : "Prikaži"}
                    </button>
                  </div>
                </div>
                <div className="profile-field">
                  <label>Potvrdi lozinku</label>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                </div>
              </>
            ) : (
              <div className="profile-field">
                <label>Lozinka</label>
                <div className="password-input-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={user.lozinka}
                    readOnly
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    tabIndex={-1}
                  >
                    {showPassword ? "Sakrij" : "Prikaži"}
                  </button>
                </div>
              </div>
            )}
          </div>
          {/* Dugmad */}
          <div className="profile-actions-row">
            {!isEditing ? (
              <button type="button" onClick={handleEdit}>
                Uredi
              </button>
            ) : (
              <>
                <button type="submit">Potvrdi</button>
                <button type="button" onClick={handleCancel}>
                  Otkaži
                </button>
              </>
            )}
          </div>
        </form>

        {/* DESNA STRANA */}
        <div className="profile-side">
          <div className="profile-avatar">
            <img
              src={
                avatarPreview
                  ? avatarPreview
                  : "/profilneSlike/default-user.png"
              }
              alt="Profilna"
              style={{ width: 120, height: 120, objectFit: "cover", borderRadius: "50%" }}
            />
            {isEditing ? (
              <label className="edit-avatar-btn" style={{ cursor: "pointer" }}>
                Izmeni profilnu
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleAvatarChange}
                />
              </label>
            ) : (
              <button className="edit-avatar-btn" disabled>
                Izmeni profilnu
              </button>
            )}
          </div>
          {/* Desna dugmad */}
          <div className="profile-side-buttons">
            <button
              type="button"
              disabled={isEditing}
              // Dodaj funkciju za wallet popup kasnije
            >
              Novčanik
            </button>
            <button
              type="button"
              disabled={isEditing}
              // Dodaj link na stranicu za karte kasnije
            >
              Moje karte
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
