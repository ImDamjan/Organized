import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import logo from "../assets/images/OrganizedLogo.png";

const passwordRegex = /^(?=.*\d).{8,}$/; // min 8, bar jedna cifra

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [touched, setTouched] = useState({
    token: false,
    password: false,
    confirm: false,
  });

  const validToken = token.trim().length > 0;
  const validPassword = passwordRegex.test(password);
  const passwordsMatch = password === confirm;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ token: true, password: true, confirm: true });
    if (!validToken || !validPassword || !passwordsMatch) return;

    // UI-only tok: posle potvrde vrati na login
    navigate("/login");
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <img src={logo} alt="Logo" className="login-logo" />
        <div className="login-title">ORGANIZED</div>

        <form onSubmit={handleSubmit}>
          <label>Token</label>
          <input
            type="text"
            placeholder="unesi token iz mejla"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, token: true }))}
            required
          />
          {touched.token && !validToken && (
            <div style={{ color: "#d9534f", fontSize: 12, marginTop: 4 }}>
              Token je obavezan.
            </div>
          )}

          <label style={{ marginTop: 10 }}>Nova lozinka</label>
          <input
            type="password"
            placeholder="min 8 karaktera i bar 1 cifra"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            required
          />
          {touched.password && !validPassword && (
            <div style={{ color: "#d9534f", fontSize: 12, marginTop: 4 }}>
              Lozinka mora imati min. 8 karaktera i bar jednu cifru.
            </div>
          )}

          <label style={{ marginTop: 10 }}>Potvrdi lozinku</label>
          <input
            type="password"
            placeholder="ponovi lozinku"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, confirm: true }))}
            required
          />
          {touched.confirm && !passwordsMatch && (
            <div style={{ color: "#d9534f", fontSize: 12, marginTop: 4 }}>
              Lozinke se ne poklapaju.
            </div>
          )}

          <button type="submit" className="loginBtn" style={{ marginTop: 12 }}>
            Potvrdi
          </button>
        </form>

        <p className="forgot-password-link" style={{ marginTop: 12 }}>
          Proveri mejl – token je poslat na adresu sa prethodnog koraka.
        </p>
      </div>
    </div>
  );
}
