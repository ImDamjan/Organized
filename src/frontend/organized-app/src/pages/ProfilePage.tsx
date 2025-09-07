import React, { useState, useEffect } from "react";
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
import { updateUser, getUserData, changePassword } from "../services/api";
import { useLang } from "../context/LanguageContext";

const NAME_REGEX = /^[\p{L}' ]+$/u;

const url = import.meta.env.VITE_API_URL;

// Profile info schema
const profileSchema = z.object({
  formData: z.object({
    ime: z
      .string()
      .trim()
      .min(2, { message: "Ime i prezime moraju imati makar 2 karaktera." })
      .regex(NAME_REGEX, {
        message: "Dozvoljena su samo slova, razmak i apostrof.",
      }),
    prezime: z
      .string()
      .trim()
      .min(2, { message: "Ime i prezime moraju imati makar 2 karaktera." })
      .regex(NAME_REGEX, {
        message: "Dozvoljena su samo slova, razmak i apostrof.",
      }),
    email: z.email({ message: "Molimo unesite ispravnu email adresu." }),
    telefon: z.string().refine((value) => isValidPhoneNumber(value || ""), {
      message: "Molimo unesite ispravan broj telefona.",
    }),
  }),
  profileImage: z.instanceof(Blob).optional(),
});

type ProfileSchema = z.infer<typeof profileSchema>;

// Password change schema
const passwordSchema = z
  .object({
    oldPassword: z
      .string()
      .min(2, { message: "Lozinka mora imati makar 8 karaktera." }),
    newPassword: z
      .string()
      .min(2, { message: "Lozinka mora imati makar 8 karaktera." }),
    confirmPassword: z
      .string()
      .min(2, { message: "Lozinka mora imati makar 8 karaktera." }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Nova lozinka i potvrda moraju se poklapati.",
    path: ["confirmPassword"],
  });

type PasswordSchema = z.infer<typeof passwordSchema>;

const ProfilePage = () => {
  const profileForm = useForm<ProfileSchema>({
    defaultValues: {
      formData: {
        ime: "",
        prezime: "",
        email: "",
        telefon: "",
      },
    },
    resolver: zodResolver(profileSchema),
  });

  const passwordForm = useForm<PasswordSchema>({
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    resolver: zodResolver(passwordSchema),
  });

  const { register, formState, handleSubmit, setValue, control, reset } =
    profileForm;
  const {
    register: registerPassword,
    formState: passwordState,
    handleSubmit: handlePasswordSubmit,
  } = passwordForm;

  const { t } = useLang();

  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const [avatarPreview, setAvatarPreview] = useState("");
  const [balance, setBalance] = useState(21000);
  const [showWallet, setShowWallet] = useState(false);

  const [isUploadShown, setIsUploadShown] = useState(false);
  const [passwordSuccessMessage, setPasswordSuccessMessage] = useState("");
  const [uploadedBlob, setUploadedBlob] = useState<Blob | null>(null);

  // ispod postojećih useState:
  const [savedSnapshot, setSavedSnapshot] = useState<{
    ime: string;
    prezime: string;
    email: string;
    telefon: string;
    avatarUrl: string;
  } | null>(null);

  useEffect(() => {
    if (!uploadedBlob) return;
    const url = URL.createObjectURL(uploadedBlob);
    setAvatarPreview(url);

    // ⬇️ EMIT: odmah obavesti Navbar da prikaže novi preview
    window.dispatchEvent(
      new CustomEvent("profile-image-updated", { detail: { src: url } }),
    );

    return () => URL.revokeObjectURL(url);
  }, [uploadedBlob]);

  useEffect(() => {
    async function loadUserData() {
      try {
        const data = await getUserData();
        const avatar = `${url}/${data.profilna}` || "";

        // 1) prikaži avatar
        setAvatarPreview(avatar);

        // 2) popuni formu
        const defaults = {
          formData: {
            ime: data.ime || "",
            prezime: data.prezime || "",
            email: data.email || "",
            telefon: data.brojTelefona || "",
          },
        };
        reset(defaults);

        // 3) snapshot = poslednje sačuvano
        setSavedSnapshot({
          ime: defaults.formData.ime,
          prezime: defaults.formData.prezime,
          email: defaults.formData.email,
          telefon: defaults.formData.telefon,
          avatarUrl: avatar,
        });

        setIsLoading(false);
      } catch (error) {
        console.error("Failed to load user data", error);
      }
    }
    loadUserData();
  }, [reset, setValue]);

  if (isLoading)
    return (
      <>
        <Navbar />
        <div className="profile-container">
          <div className="profile-content" style={{ justifyContent: "center" }}>
            <div style={{ padding: "48px", fontSize: 22 }}>
              {t("loadingProfile")}
            </div>
          </div>
        </div>
      </>
    );

  const handleEdit = () => setIsEditing(true);
  const handleCancel = () => {
    if (savedSnapshot) {
      // vrati formu
      reset({
        formData: {
          ime: savedSnapshot.ime,
          prezime: savedSnapshot.prezime,
          email: savedSnapshot.email,
          telefon: savedSnapshot.telefon,
        },
      });

      // vrati avatar u UI
      setAvatarPreview(savedSnapshot.avatarUrl);
      setUploadedBlob(null); // trigguje revokeObjectURL iz efekta

      // vrati avatar i u Navbar (ako si ranije pustio preview blob)
      if (savedSnapshot.avatarUrl) {
        window.dispatchEvent(
          new CustomEvent("profile-image-updated", {
            detail: { src: savedSnapshot.avatarUrl },
          }),
        );
      }
    }
    setIsEditing(false);
  };

  const onProfileSubmit: SubmitHandler<ProfileSchema> = async (data) => {
    try {
      const formData = new FormData();
      formData.append("ime", data.formData.ime);
      formData.append("prezime", data.formData.prezime);
      formData.append("telefon", data.formData.telefon);
      if (uploadedBlob) {
        formData.append("profileImage", uploadedBlob);
      }

      // 1) Sačuvaj izmene
      await updateUser(formData);

      // 2) Povuci sveže podatke (uklj. novu profilnu putanju, ako je menjana)
      const refreshed = await getUserData();

      // 3) Izračunaj finalni URL za avatar
      const newAvatarUrl = refreshed?.profilna
        ? `${url}/${refreshed.profilna}`
        : "/profilneSlike/default-user.png";

      // 4) Obavesti Navbar (cache-bust samo za http/https)
      const cacheBusted =
        newAvatarUrl.startsWith("http") || newAvatarUrl.startsWith("/")
          ? `${newAvatarUrl}?t=${Date.now()}`
          : newAvatarUrl;

      window.dispatchEvent(
        new CustomEvent("profile-image-updated", {
          detail: { src: cacheBusted },
        }),
      );

      // 5) Osveži lokalni UI (preview) i snapshot
      setAvatarPreview(newAvatarUrl);
      setSavedSnapshot({
        ime: data.formData.ime,
        prezime: data.formData.prezime,
        email: data.formData.email,
        telefon: data.formData.telefon,
        avatarUrl: newAvatarUrl,
      });

      // 6) Resetuj formu na nove sačuvane vrednosti
      reset({
        formData: {
          ime: data.formData.ime,
          prezime: data.formData.prezime,
          email: data.formData.email,
          telefon: data.formData.telefon,
        },
      });

      setUploadedBlob(null);
      setIsEditing(false);
    } catch (error) {
      console.error(error);
    }
  };

  const sanitizeName = (v: string) =>
    v
      .replace(/[^\p{L}' ]/gu, "") // ukloni sve osim slova, razmaka i apostrofa
      .replace(/\s{2,}/g, " "); // svedi višestruke razmake na jedan

  const onPasswordSubmit: SubmitHandler<PasswordSchema> = async (data) => {
    try {
      await changePassword(data.oldPassword, data.newPassword);
      passwordForm.reset();
      setPasswordSuccessMessage(t("passwordChangeSuccess"));
      setTimeout(() => setPasswordSuccessMessage(""), 5000);
    } catch (error) {
      console.error(error);
      setPasswordSuccessMessage(t("passwordChangeFail"));
      setTimeout(() => setPasswordSuccessMessage(""), 5000);
    }
  };

  return (
    <>
      <Navbar />
      <div className="profile-container">
        <FormProvider {...profileForm}>
          <UploadProfileImage
            isUploadShown={isUploadShown}
            setIsUploadShown={setIsUploadShown}
            setUploadedBlob={setUploadedBlob}
            isProfileAvatar={true}
          />

          <div className="profile-form">
            {/* PROFILE INFO FORM */}
            <form onSubmit={handleSubmit(onProfileSubmit)}>
              <h2>{t("profileTitle")}</h2>
              <div className="profile-input">
                <div>
                  <div className="profile-row">
                    <div className="profile-field">
                      <label>{t("firstName")}</label>
                      <input
                        {...register("formData.ime")}
                        type="text"
                        disabled={!isEditing}
                        inputMode="text"
                        autoComplete="off"
                        maxLength={50}
                        onInput={(e) => {
                          const el = e.target as HTMLInputElement;
                          const val = sanitizeName(el.value);
                          // setValue da RHF dobije ispravnu vrednost i odmah validira
                          setValue("formData.ime", val, {
                            shouldValidate: true,
                            shouldDirty: true,
                          });
                        }}
                        onBlur={(e) => {
                          const el = e.target as HTMLInputElement;
                          const val = sanitizeName(el.value).trim();
                          setValue("formData.ime", val, {
                            shouldValidate: true,
                            shouldDirty: true,
                          });
                        }}
                      />
                    </div>
                    <div className="profile-field">
                      <label>{t("lastName")}</label>
                      <input
                        {...register("formData.prezime")}
                        type="text"
                        disabled={!isEditing}
                        autoComplete="off"
                        inputMode="text"
                        maxLength={50}
                        onInput={(e) => {
                          const el = e.target as HTMLInputElement;
                          const val = sanitizeName(el.value);
                          setValue("formData.prezime", val, {
                            shouldValidate: true,
                            shouldDirty: true,
                          });
                        }}
                        onBlur={(e) => {
                          const el = e.target as HTMLInputElement;
                          const val = sanitizeName(el.value).trim();
                          setValue("formData.prezime", val, {
                            shouldValidate: true,
                            shouldDirty: true,
                          });
                        }}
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
                      <label>{t("email")}</label>
                      <input {...register("formData.email")} disabled={true} />
                    </div>
                    <span className="error-message">
                      {formState.errors?.formData?.email?.message || (
                        <>&nbsp;</>
                      )}
                    </span>
                  </div>
                </div>
                {/* Phone */}
                <div className="profile-row">
                  <div className="profile-field" style={{ flex: 1 }}>
                    <label>{t("phone")}</label>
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
                      <span className="error-message">
                        {formState.errors?.formData?.telefon?.message || (
                          <>&nbsp;</>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="profile-actions-row">
                {!isEditing ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      handleEdit();
                    }}
                  >
                    {t("editProfile")}
                  </button>
                ) : (
                  <>
                    <button type="submit">{t("confirm")}</button>
                    <button
                      className="otkazi-btn"
                      type="button"
                      onClick={handleCancel}
                    >
                      {t("cancel")}
                    </button>
                  </>
                )}
              </div>
            </form>

            {/* PASSWORD CHANGE FORM */}
            <form onSubmit={handlePasswordSubmit(onPasswordSubmit)}>
              <h2>{t("changePasswordTitle")}</h2>
              <p
                style={{
                  color: passwordSuccessMessage.includes("nije ispravna")
                    ? "red"
                    : "green",
                  margin: 0,
                }}
              >
                {passwordSuccessMessage || <>&nbsp;</>}
              </p>
              <div className="password-wrapper profile-input">
                <div className="profile-field">
                  <label>{t("passwordOld")}</label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPassword.oldPassword ? "text" : "password"}
                      autoComplete="new-password"
                      className="form-field"
                      {...registerPassword("oldPassword")}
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
                    >
                      {!showPassword.oldPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
                <span className="error-message">
                  {passwordState.errors?.oldPassword?.message || <>&nbsp;</>}
                </span>

                <div className="profile-field">
                  <label>{t("passwordNew")}</label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPassword.newPassword ? "text" : "password"}
                      autoComplete="new-password"
                      {...registerPassword("newPassword")}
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
                    >
                      {!showPassword.newPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
                <span className="error-message">
                  {passwordState.errors?.newPassword?.message || <>&nbsp;</>}
                </span>

                <div className="profile-field">
                  <label>{t("passwordConfirm")}</label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPassword.confirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      className="form-field"
                      {...registerPassword("confirmPassword")}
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
                    >
                      {!showPassword.confirmPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
                <span className="error-message">
                  {passwordState.errors?.confirmPassword?.message || (
                    <>&nbsp;</>
                  )}
                </span>
              </div>
              <div className="profile-actions-row">
                <button type="submit">{t("changePasswordBtn")}</button>
              </div>
            </form>
          </div>

          {/* RIGHT SIDE */}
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
                  {t("editAvatar")}
                </div>
              )}
            </div>
            <div className="profile-side-buttons">
              <button
                type="button"
                hidden={isEditing}
                onClick={() => setShowWallet(true)}
              >
                {t("walletTitle")}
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
                  {t("close")}
                </button>
              </div>
            </div>
          )}
        </FormProvider>
      </div>
    </>
  );
};

export default ProfilePage;
