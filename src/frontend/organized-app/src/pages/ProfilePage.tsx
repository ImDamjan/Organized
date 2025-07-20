import React, { useRef, useState } from "react";
import "./ProfilePage.css";
import Wallet from './components/Wallet';
import './components/Wallet.css'
import Navbar from "./editEventPage/Navbar";
import { FiEye, FiEyeOff } from "react-icons/fi";

const dummyUser = {
  ime: "Marko",
  prezime: "Marković",
  adresa: "Bulevar Kralja Aleksandra 73",
  telefon: "+381601234567",
  drzava: "Srbija",
  grad: "Beograd",
  email: "marko.markovic@example.com",
  lozinka: "tajna123",
  profilna: "/defaultUserIcon.svg",
};



const ProfilePage = () => {
  const [user, setUser] = useState({ ...dummyUser });
  const [editUser, setEditUser] = useState({ ...dummyUser });
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarPreview, setAvatarPreview] = useState(user.profilna);
  const [balance, setBalance] = useState(21000);
  const [newPassword, setNewPassword] = useState("");
  

  // Wallet & navigate - (ukloni/comment ako ti ne treba)
  const [showWallet, setShowWallet] = useState(false);

  // Edit handling
  const handleEdit = () => {
    setEditUser(user);
    setNewPassword("");  
    setConfirmPassword("");
    setIsEditing(true);
    setAvatarPreview(user.profilna);
  };

  const handleCancel = () => {
    setEditUser(user);
    setNewPassword("");
    setConfirmPassword("");
    setIsEditing(false);
    setAvatarPreview(user.profilna);
  };


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditUser({
      ...editUser,
      [e.target.name]: e.target.value,
    });
  };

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
  const emailRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);
  const handleConfirm = () => {
    // Ako je samo jedno od polja popunjeno (ili se ne poklapaju) → error
    if (isEditing && emailRef.current && !emailRef.current.checkValidity()) {
      emailRef.current.reportValidity();
      return;
    }
    if (isEditing && (newPassword || confirmPassword)) {
      if (newPassword !== confirmPassword) {
        // Ovo postavlja custom error poruku i prikazuje browser popup!
        if (confirmPasswordRef.current) {
          confirmPasswordRef.current.setCustomValidity("Lozinke se ne poklapaju!");
          confirmPasswordRef.current.reportValidity();
        }
        return;
      } else {
        // Očisti custom error ako su dobre
        if (confirmPasswordRef.current) {
          confirmPasswordRef.current.setCustomValidity("");
        }
      }
    }

    let updatedUser = { ...editUser };

    // Ako je nova lozinka popunjena, menjaj lozinku
    if (newPassword && confirmPassword && newPassword === confirmPassword) {
      updatedUser.lozinka = newPassword;
    }

    // Ako su oba prazna, lozinka ostaje stara
    setUser({
      ...updatedUser,
      profilna: avatarPreview,
    });

    setIsEditing(false);
    setNewPassword("");
    setConfirmPassword("");
  };
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Dozvoljava samo brojeve, razmak i +
    const value = e.target.value.replace(/[^0-9+ ]/g, "");
    setEditUser({
      ...editUser,
      telefon: value,
    });
  };

  return (
    <>
      <Navbar />
      <div className="profile-container">
        <div className="profile-content">
          {/* LEVA STRANA */}
          <div className="profile-form">
            <h2>Profil</h2>
            {/* Ime | Prezime */}
            <div className="profile-input">
              <div className="profile-row">
                <div className="profile-field">
                  <label>Ime</label>
                  <input
                    type="text"
                    name="ime"
                    value={isEditing ? editUser.ime : user.ime}
                    onChange={isEditing ? handleChange : undefined}
                    disabled={!isEditing}
                    autoComplete="off" />
                </div>
                <div className="profile-field">
                  <label>Prezime</label>
                  <input
                    type="text"
                    name="prezime"
                    value={isEditing ? editUser.prezime : user.prezime}
                    onChange={isEditing ? handleChange : undefined}
                    disabled={!isEditing}
                    autoComplete="off" />
                </div>
              </div>
              {/* Email */}
              <div className="profile-row">
                <div className="profile-field" style={{ flex: 1 }}>
                  <label>Email</label>
                  <input
                    ref={emailRef}
                    type="email"
                    name="email"
                    value={isEditing ? editUser.email : user.email}
                    onChange={isEditing ? handleChange : undefined}
                    disabled={!isEditing}
                    autoComplete="off"
                    required
                  />
                </div>
              </div>
              {/* Adresa */}
              <div className="profile-row">
                <div className="profile-field" style={{ flex: 1 }}>
                  <label>Adresa</label>
                  <input
                    type="text"
                    name="adresa"
                    value={isEditing ? editUser.adresa : user.adresa}
                    onChange={isEditing ? handleChange : undefined}
                    disabled={!isEditing}
                    autoComplete="off" />
                </div>
              </div>
              {/* Grad | Država */}
              <div className="profile-row">
                <div className="profile-field">
                  <label>Grad</label>
                  <input
                    type="text"
                    name="grad"
                    value={isEditing ? editUser.grad : user.grad}
                    onChange={isEditing ? handleChange : undefined}
                    disabled={!isEditing}
                    autoComplete="off" />
                </div>
                <div className="profile-field">
                  <label>Država</label>
                  <input
                    type="text"
                    name="drzava"
                    value={isEditing ? editUser.drzava : user.drzava}
                    onChange={isEditing ? handleChange : undefined}
                    disabled={!isEditing}
                    autoComplete="off" />
                </div>
              </div>
              {/* Broj telefona */}
              <div className="profile-row">
                <div className="profile-field" style={{ flex: 1 }}>
                  <label>Broj telefona</label>
                  <input
                    type="tel"
                    name="telefon"
                    value={isEditing ? editUser.telefon : user.telefon}
                    onChange={isEditing ? handlePhoneChange : undefined}
                    disabled={!isEditing}
                    autoComplete="off"
                    maxLength={20}
                  />
                </div>
              </div>
              {/* Lozinka */}
              {/* Lozinka (edit ili prikaz) */}
                <div className="profile-row">
                  <div className="profile-field" style={{ flex: 1 }}>
                    <label>
                      {isEditing ? "Nova lozinka" : "Lozinka"}
                    </label>
                    <div className="password-wrapper">
                      {isEditing ? (
                        <input
                          type={showPassword ? "text" : "password"}
                          name="newPassword"
                          value={newPassword}
                          onChange={e => setNewPassword(e.target.value)}
                          autoComplete="new-password"
                          className="form-field"
                        />
                      ) : (
                        <input
                          type={showPassword ? "text" : "password"}
                          name="lozinka"
                          value={user.lozinka}
                          readOnly
                          disabled={!isEditing}
                          className="form-field"
                        />
                      )}
                      <button
                        type="button"
                        className="toggle-password"
                        onClick={() => setShowPassword((p) => !p)}
                        tabIndex={-1}
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <FiEyeOff /> : <FiEye />}
                      </button>
                    </div>
                  </div>
                </div>
                {/* Potvrdi lozinku samo u edit modu */}
                {isEditing && (
                  <div className="profile-row">
                    <div className="profile-field" style={{ flex: 1 }}>
                      <label>Potvrdi lozinku</label>
                      <div className="password-wrapper">
                        <input
                          ref={confirmPasswordRef}
                          type={showPassword ? "text" : "password"}
                          name="confirmPassword"
                          className="form-field"
                          value={confirmPassword}
                          onChange={e => setConfirmPassword(e.target.value)}
                          autoComplete="new-password"
                        />
                      </div>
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
                  <button type="button" onClick={handleConfirm}>Potvrdi</button>
                  <button className="otkazi-btn" type="button" onClick={handleCancel}>Otkaži</button>
                </>
              )}
            </div>
          </div>
          {/* DESNA STRANA */}
          <div className="profile-side">
            <div className="profile-avatar">
              <img
                src={avatarPreview
                  ? avatarPreview
                  : "/profilneSlike/default-user.png"}
                alt="Profilna"
                style={{ width: 146, height: 146, objectFit: "cover", borderRadius: "16px", border: "2.5px dashed #b86e27", background: "#fff6f0" }} />
              {isEditing ? (
                <label className="edit-avatar-btn" style={{ cursor: "pointer" }}>
                  Izmeni profilnu
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleAvatarChange} />
                </label>
              ) : (
                <button className="edit-avatar-btn" hidden/>
              )}
            </div>
            <div className="profile-side-buttons">
              <button
                type="button"
                hidden={isEditing}
                onClick={() => setShowWallet(true)}
              >
                Novčanik
              </button>
              <button
                type="button"
                hidden={isEditing}
              >
                Moje karte
              </button>
            </div>
          </div>
        </div>
        {/* WALLET MODAL */}
        {showWallet && (
          <div
            style={{
              position: "fixed",
              top: 0, left: 0, right: 0, bottom: 0,
              background: "rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 9999,
            }}
            onClick={() => setShowWallet(false)}
          >
            <div
              onClick={e => e.stopPropagation()}
              style={{
                background: "#fff",
                padding: 32,
                borderRadius: 16,
                minWidth: 360,
                minHeight: 220,
                boxShadow: "0 2px 18px rgba(0,0,0,0.15)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <Wallet
                balance={balance}
                onAddFunds={() => setBalance(prev => prev + 1000)}
                onWithdraw={() => setBalance(prev => Math.max(prev - 1000, 0))} />
              <button
                style={{ marginTop: 24 }}
                onClick={() => setShowWallet(false)}
              >
                Zatvori
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ProfilePage;
