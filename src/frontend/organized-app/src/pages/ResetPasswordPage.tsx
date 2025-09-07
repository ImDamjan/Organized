import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./Login.css";
import logo from "../assets/images/OrganizedLogo.png";
import { resetPassword } from "../services/api"; // pretpostavka da postoji
import { useLang } from "../context/LanguageContext";

const PASS_REGEX = /^(?=.*\d).{8,}$/;

export default function ResetPasswordPage() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const token = search.get("token") || "";
  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const valid = PASS_REGEX.test(pwd) && pwd === pwd2;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMsg(null);
    if (!valid) {
      setError(
        !PASS_REGEX.test(pwd)
          ? t("invalidPassword")
          : t("passwordsDontMatch")
      );
      return;
    }
    setLoading(true);
    try {
      await resetPassword(token, pwd);
      setMsg(t("resetPasswordSuccess"));
      setTimeout(() => navigate("/login"), 1800);
    } catch (err: any) {
      setError(err.message || t("resetPasswordFail"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <img src={logo} alt="Logo" className="login-logo" />
        <div className="login-title">ORGANIZED</div>
        <h2 style={{ marginTop: 12 }}>{t("resetPasswordTitle")}</h2>
        <form onSubmit={handleSubmit}>
          <label>{t("resetPasswordNewPasswordLabel")}</label>
          <input
            type={showPwd ? "text" : "password"}
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            placeholder="********"
          />
          <label>{t("resetPasswordConfirmPasswordLabel")}</label>
          <input
            type={showPwd ? "text" : "password"}
            value={pwd2}
            onChange={(e) => setPwd2(e.target.value)}
            placeholder="********"
          />
          <div style={{ marginTop: 8 }}>
            <button
              type="button"
              className="loginBtn"
              style={{ background: "#666" }}
              onClick={() => setShowPwd((p) => !p)}
            >
              {t("togglePassword")}
            </button>
          </div>
          {error && (
            <div style={{ color: "#d9534f", fontSize: 12, marginTop: 6 }}>
              {error}
            </div>
          )}
          {msg && (
            <div style={{ color: "#2e7d32", fontSize: 12, marginTop: 6 }}>
              {msg}
            </div>
          )}
          <button
            type="submit"
            className="loginBtn"
            style={{ marginTop: 12 }}
            disabled={loading}
          >
            {loading
              ? t("forgotPasswordSending")
              : t("resetPasswordSubmit")}
          </button>
        </form>
      </div>
    </div>
  );
}
