import React, { useRef, useState, useEffect } from "react";
import type { SubmitErrorHandler, SubmitHandler } from "react-hook-form";
import z from "zod";
import { useForm, Controller, FormProvider } from "react-hook-form";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { isValidPhoneNumber } from "react-phone-number-input";
import "./ProfilePage.css";
import Wallet from "./components/Wallet";
import "./components/Wallet.css";
import Navbar from "./editEventPage/Navbar";
import { FiEye, FiEyeOff } from "react-icons/fi";
import UploadProfileImage from "./editEventPage/popups/UploadProfileImage";
import { zodResolver } from "@hookform/resolvers/zod";

const formSchema = z.object({
  formData: z.object({
    ime: z
      .string()
      .min(2, { message: "Ime i prezime moraju imati makar 2 karaktera." }),
    prezime: z
      .string()
      .min(2, { message: "Ime i prezime moraju imati makar 2 karaktera." }),
    email: z.email({ message: "Molimo unesite ispravnu email adresu." }),
    telefon: z.string().refine((value) => isValidPhoneNumber(value || ""), {
      message: "Molimo unesite ispravan broj telefona.",
    }),
  }),
  passwords: z
    .object({
      oldPassword: z
        .string()
        .min(8, { message: "Lozinka mora imati makar 8 karaktera." }),
      newPassword: z
        .string()
        .min(8, { message: "Lozinka mora imati makar 8 karaktera." }),
      confirmPassword: z
        .string()
        .min(8, { message: "Lozinka mora imati makar 8 karaktera." }),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: "Nova lozinka i potvrda moraju se poklapati.",
      path: ["confirmPassword"],
    }),
  profileImage: z.instanceof(Blob).optional(),
});

type Schema = z.infer<typeof formSchema>;

const ProfilePage = () => {
  const methods = useForm<Schema>({
    defaultValues: {
      formData: {},
    },
    resolver: zodResolver(formSchema),
  });
  const { register, formState, handleSubmit, setValue, control, watch } =
    methods;

  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("");
  const [balance, setBalance] = useState(21000);
  const [newPassword, setNewPassword] = useState("");
  const [showWallet, setShowWallet] = useState(false);

  const [isUploadShown, setIsUploadShown] = useState(false);
  const [uploadedBlob, setUploadedBlob] = useState<Blob | null>(null);

  const emailRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/profil.json")
      .then((res) => res.json())
      .then((data) => {
        setAvatarPreview(data.profilna || "");
        setValue("formData", {
          ime: data.ime || "",
          prezime: data.prezime || "",
          email: data.email || "",
          telefon: data.telefon || "",
        });
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!uploadedBlob) return;
    const url = URL.createObjectURL(uploadedBlob);
    setAvatarPreview(url);
    // Clean up
    return () => URL.revokeObjectURL(url);
  }, [uploadedBlob]);

  console.log(formState.errors);

  if (isLoading)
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
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleConfirm: SubmitHandler<any> = (data) => {
    console.log(data);
  };

  const handleError: SubmitErrorHandler<any> = (error) => console.log(error);

  return (
    <>
      <Navbar />
      <div className="profile-container">
        <FormProvider {...methods}>
          <form
            className="profile-content"
            onSubmit={handleSubmit(handleConfirm, handleError)}
          >
            <div className="profile-form">
              <h2>Profil</h2>
              <div className="profile-input">
                <div>
                  <div className="profile-row">
                    <div className="profile-field">
                      <label>Ime</label>
                      <input
                        {...register("formData.ime")}
                        type="text"
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="profile-field">
                      <label>Prezime</label>
                      <input
                        {...register("formData.prezime")}
                        type="text"
                        disabled={!isEditing}
                        autoComplete="off"
                      />
                    </div>
                  </div>
                  <span className="error-message">
                    {formState.errors?.formData?.ime?.message ||
                      formState.errors?.formData?.prezime?.message || (
                        <>&nbsp;</>
                      )}
                  </span>
                </div>
                {/* Email */}
                <div className="profile-row">
                  <div style={{ width: "100%" }}>
                    <div className="profile-field" style={{ flex: 1 }}>
                      <label>Email</label>
                      <input
                        {...register("formData.email")}
                        disabled={!isEditing}
                      />
                    </div>
                    {
                      <span className="error-message">
                        {formState.errors?.formData?.email?.message || (
                          <>&nbsp;</>
                        )}
                      </span>
                    }
                  </div>
                </div>
                {/* Broj telefona */}
                <div className="profile-row">
                  <div className="profile-field" style={{ flex: 1 }}>
                    <label>Broj telefona</label>
                    <div>
                      <Controller
                        name="formData.telefon"
                        control={control}
                        render={({ field }) => (
                          <PhoneInput
                            {...field}
                            onChange={(value) => {
                              if (isEditing) {
                                field.onChange(value);
                              }
                            }}
                            disabled={!isEditing}
                          />
                        )}
                      />
                      {
                        <span className="error-message">
                          {formState.errors?.formData?.telefon?.message || (
                            <>&nbsp;</>
                          )}
                        </span>
                      }
                    </div>
                  </div>
                </div>
              </div>
              <div className="profile-actions-row">
                {!isEditing ? (
                  <button type="button" onClick={handleEdit}>
                    Uredi
                  </button>
                ) : (
                  <>
                    <button type="submit">Potvrdi</button>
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
              <h2>Izmeni lozinku</h2>
              <div className="password-wrapper profile-input">
                <div className="profile-field">
                  <label>Stara lozinka</label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPassword.oldPassword ? "text" : "password"}
                      autoComplete="new-password"
                      className="form-field"
                      {...register("passwords.oldPassword")}
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() =>
                        setShowPassword((prev) => ({
                          ...prev,
                          oldPassword: !prev.oldPassword,
                        }))
                      }
                      style={{ position: "absolute", right: 5, top: 5 }}
                    >
                      {!showPassword.oldPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
                <span className="error-message">
                  {formState.errors?.passwords?.oldPassword?.message ||
                    formState.errors?.passwords?.oldPassword?.message || (
                      <>&nbsp;</>
                    )}
                </span>
                <div className="profile-field">
                  <label>Nova lozinka</label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPassword.newPassword ? "text" : "password"}
                      autoComplete="new-password"
                      {...register("passwords.newPassword")}
                      className="form-field"
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() =>
                        setShowPassword((prev) => ({
                          ...prev,
                          newPassword: !prev.newPassword,
                        }))
                      }
                      style={{ position: "absolute", right: 5, top: 5 }}
                    >
                      {!showPassword.newPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
                <span className="error-message">
                  {formState.errors?.passwords?.newPassword?.message ||
                    formState.errors?.passwords?.newPassword?.message || (
                      <>&nbsp;</>
                    )}
                </span>
                <div className="profile-field">
                  <label>Potvrda nove lozinke</label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPassword.confirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      className="form-field"
                      {...register("passwords.confirmPassword")}
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() =>
                        setShowPassword((prev) => ({
                          ...prev,
                          confirmPassword: !prev.confirmPassword,
                        }))
                      }
                      style={{ position: "absolute", right: 5, top: 5 }}
                    >
                      {!showPassword.confirmPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
                <span className="error-message">
                  {formState.errors?.passwords?.confirmPassword?.message ||
                    formState.errors?.passwords?.confirmPassword?.message || (
                      <>&nbsp;</>
                    )}
                </span>
              </div>
              <div className="profile-actions-row">
                <button type="button" onClick={handleEdit}>
                  Promeni šifru
                </button>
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
          </form>
        </FormProvider>
      </div>
    </>
  );
};

export default ProfilePage;
