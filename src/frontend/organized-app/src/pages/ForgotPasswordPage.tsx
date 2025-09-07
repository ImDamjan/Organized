import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import logo from "../assets/images/OrganizedLogo.png";
import { forgotPassword } from "../services/api";
import { useLang } from "../context/LanguageContext";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isValid = emailRegex.test(email);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (!isValid) return;
    setLoading(true);
    try {
      await forgotPassword(email);
      navigate("/reset-password");
    } catch (err: any) {
      setError(err.message || t("forgotPasswordError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <img src={logo} alt={t("logoAlt")} className="login-logo" />
        <div className="login-title">ORGANIZED</div>
        <h2 style={{ marginTop: 12 }}>{t("forgotPasswordTitle")}</h2>

        <form onSubmit={handleSubmit}>
          <label>{t("emailLabel")}</label>
          <input
            type="email"
            placeholder={t("forgotPasswordEmailPlaceholder")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched(true)}
            required
          />
          {touched && !isValid && (
            <div style={{ color: "#d9534f", fontSize: 12, marginTop: 4 }}>
              {t("forgotPasswordInvalidEmail")}
            </div>
          )}
          {error && (
            <div style={{ color: "#d9534f", fontSize: 12, marginTop: 4 }}>
              {error}
            </div>
          )}

          <button type="submit" className="loginBtn" disabled={loading}>
            {loading ? t("forgotPasswordSending") : t("forgotPasswordSubmit")}
          </button>
        </form>

        <p className="forgot-password-link" style={{ marginTop: 12 }}>
          {t("forgotPasswordInstructions")}
        </p>
      </div>
    </div>
  );
}
