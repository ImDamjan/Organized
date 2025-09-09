import { useState } from "react";
import { useUserContext } from "../UserContext";
import "./Login.css";
import { login } from "../services/api";
import logo from "../assets/images/OrganizedLogo.png";
import { useNavigate } from "react-router-dom";
import { useLang } from "../context/LanguageContext";

type Props = {
  setShowLogin?: React.Dispatch<React.SetStateAction<boolean>>;
  onLoginSuccess?: () => void;
};


const Login = ({ setShowLogin, onLoginSuccess }: Props) => {
  const { t } = useLang();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { setRole, setIsLoggedIn } = useUserContext();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const result = await login(email, password);
      // result.isPosetilac is expected from server
      setRole(result.isPosetilac ? "posetilac" : "organizator");
      setIsLoggedIn(true);  
      onLoginSuccess?.();
      navigate("/"); // ← automatski vodi na home page
    } catch (err) {
      console.error("Greška pri prijavi:", err);
      alert("Pogrešan email ili lozinka");
    }
  };

  return (
    <div
      className="login-container"
      onClick={(e) => {
        if ((e.target as HTMLElement).classList.contains("login-container")) {
          setShowLogin?.(false);
        }
      }}
    >
      <div className="login-box">
        <img src={logo} alt="Logo" className="login-logo" />
        <div className="login-title">ORGANIZED</div>
        <form onSubmit={handleSubmit}>
          <label>{t("emailLabel")}</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>{t("passwordLabel")}</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button className="loginBtn" type="submit">
            {t("loginSubmit")}
          </button>
        </form>
        <p className="forgot-password-link">
          {t("forgotPassword")}{" "}
          <a href="/forgot-password">{t("resetPassword")}</a>
        </p>
        <p className="register-link">
          {t("noAccount")} <a href="/register">{t("registerHere")}</a>
        </p>
      </div>
    </div>
  );
};

export default Login;
