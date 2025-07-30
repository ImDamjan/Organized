import React, { useRef, useState, useEffect } from "react";
import "./ProfilePage.css";
import Wallet from "./components/Wallet";
import "./components/Wallet.css";
import Navbar from "./editEventPage/Navbar";
import { FiEye, FiEyeOff } from "react-icons/fi";
import UploadProfileImage from "./editEventPage/popups/UploadProfileImage";

const ProfilePage = () => {
  const [user, setUser] = useState<any>(null);
  const [editUser, setEditUser] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("");
  const [balance, setBalance] = useState(21000);
  const [newPassword, setNewPassword] = useState("");
  const [showWallet, setShowWallet] = useState(false);

  // --- DODATO za modal upload-a ---
  const [isUploadShown, setIsUploadShown] = useState(false);
  const [uploadedBlob, setUploadedBlob] = useState<Blob | null>(null);

  const emailRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/profil.json")
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
        setUser(data);
        setEditUser(data);
        setAvatarPreview(data.profilna || "");
      });
  }, []);

  // --- Prikaži preview slike kad se uploaduje ---
  useEffect(() => {
    if (!uploadedBlob) return;
    const url = URL.createObjectURL(uploadedBlob);
    setAvatarPreview(url);
    // Clean up
    return () => URL.revokeObjectURL(url);
  }, [uploadedBlob]);

  if (!user || !editUser)
    return (
      <>
        <Navbar />
        <div className="profile-container">
          <div className="profile-content" style={{ justifyContent: "center" }}>
            <div style={{ padding: "48px", fontSize: 22 }}>
              Učitavanje profila...
            </div>
          </div>
        </div>
      </>
    );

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
    setUploadedBlob(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditUser({
      ...editUser,
      [e.target.name]: e.target.value,
    });
  };

  const handleConfirm = () => {
    // EMAIL validacija
    if (isEditing && emailRef.current && !emailRef.current.checkValidity()) {
      emailRef.current.reportValidity();
      return;
    }
    // LOZINKE validacija
    if (isEditing && (newPassword || confirmPassword)) {
      if (newPassword !== confirmPassword) {
        if (confirmPasswordRef.current) {
          confirmPasswordRef.current.setCustomValidity(
            "Lozinke se ne poklapaju!",
          );
          confirmPasswordRef.current.reportValidity();
        }
        return;
      } else {
        if (confirmPasswordRef.current) {
          confirmPasswordRef.current.setCustomValidity("");
        }
      }
    }
    let updatedUser = { ...editUser };
    if (newPassword && confirmPassword && newPassword === confirmPassword) {
      updatedUser.lozinka = newPassword;
    }
    setUser({
      ...updatedUser,
      profilna: avatarPreview,
    });
    setIsEditing(false);
    setNewPassword("");
    setConfirmPassword("");
    setUploadedBlob(null);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
                    autoComplete="off"
                  />
                </div>
                <div className="profile-field">
                  <label>Prezime</label>
                  <input
                    type="text"
                    name="prezime"
                    value={isEditing ? editUser.prezime : user.prezime}
                    onChange={isEditing ? handleChange : undefined}
                    disabled={!isEditing}
                    autoComplete="off"
                  />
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
                    autoComplete="off"
                  />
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
                    autoComplete="off"
                  />
                </div>
                <div className="profile-field">
                  <label>Država</label>
                  <input
                    type="text"
                    name="drzava"
                    value={isEditing ? editUser.drzava : user.drzava}
                    onChange={isEditing ? handleChange : undefined}
                    disabled={!isEditing}
                    autoComplete="off"
                  />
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
              <div className="profile-row">
                <div className="profile-field" style={{ flex: 1 }}>
                  <label>{isEditing ? "Nova lozinka" : "Lozinka"}</label>
                  <div className="password-wrapper">
                    {isEditing ? (
                      <input
                        type={showPassword ? "text" : "password"}
                        name="newPassword"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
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
                    {
                      <button
                        type="button"
                        className="toggle-password"
                        onClick={() => setShowPassword((p) => !p)}
                        tabIndex={-1}
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <FiEyeOff /> : <FiEye />}
                      </button>
                    }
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
                        onChange={(e) => setConfirmPassword(e.target.value)}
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
                  <button type="button" onClick={handleConfirm}>
                    Potvrdi
                  </button>
                  <button
                    className="otkazi-btn"
                    type="button"
                    onClick={handleCancel}
                  >
                    Otkaži
                  </button>
                </>
              )}
            </div>
          </div>
          {/* DESNA STRANA */}
          <div className="profile-side">
            <div
              className="profile-avatar"
              style={{ cursor: isEditing ? "pointer" : "default" }}
              onClick={() => isEditing && setIsUploadShown(true)}
            >
              <img
                src={
                  avatarPreview
                    ? avatarPreview
                    : "/profilneSlike/default-user.png"
                }
                alt="Profilna"
                className="profile-avatar-img"
                style={{ objectFit: "cover" }}
              />
              {isEditing && (
                <div className="edit-avatar-btn" style={{ marginTop: 8 }}>
                  Izmeni profilnu
                </div>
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
              <button type="button" hidden={isEditing}>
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
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 9999,
            }}
            onClick={() => setShowWallet(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#fdefe4",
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
                onAddFunds={() => setBalance((prev) => prev + 1000)}
                onWithdraw={() =>
                  setBalance((prev) => Math.max(prev - 1000, 0))
                }
              />
              <button
                className="wallet-btn"
                style={{ marginTop: 24 }}
                onClick={() => setShowWallet(false)}
              >
                Zatvori
              </button>
            </div>
          </div>
        )}
        {/* UPLOAD MODAL ZA SLIKU */}
        <UploadProfileImage
          isUploadShown={isUploadShown}
          setIsUploadShown={setIsUploadShown}
          setUploadedBlob={setUploadedBlob}
          isProfileAvatar={true}
        />
      </div>
    </>
  );
};

export default ProfilePage;
