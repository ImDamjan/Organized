import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { resetPassword } from "../services/api";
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
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validToken = token.length > 0;
  const validPassword = passwordRegex.test(password);
  const passwordsMatch = password === confirm;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ token: true, password: true, confirm: true });
    setError(null);

    if (!validToken || !validPassword || !passwordsMatch) return;

    setLoading(true);
    try {
      await resetPassword(token, password);
      navigate("/login");
    } catch (err: any) {
      setError(err.message || "Došlo je do greške.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <img src={logo} alt="Logo" className="login-logo" />
        <div className="login-title">RESET LOZINKE</div>

        <form onSubmit={handleSubmit}>
          <label>Token</label>
          <input
            type="text"
            placeholder="Unesi token iz emaila"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, token: true }))}
            required
          />
          {touched.token && !validToken && (
            <div style={{ color: "#d9534f", fontSize: 12, marginTop: 4 }}>
              Unesi validan token.
            </div>
          )}

          <label>Nova lozinka</label>
          <input
            type="password"
            placeholder="Nova lozinka"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            required
          />
          {touched.password && !validPassword && (
            <div style={{ color: "#d9534f", fontSize: 12, marginTop: 4 }}>
              Lozinka mora imati bar 8 karaktera i jednu cifru.
            </div>
          )}

          <label>Potvrdi lozinku</label>
          <input
            type="password"
            placeholder="Potvrdi lozinku"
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

          {error && (
            <div style={{ color: "#d9534f", fontSize: 12, marginTop: 4 }}>
              {error}
            </div>
          )}

          <button type="submit" className="loginBtn" disabled={loading}>
            {loading ? "Menjam..." : "Promeni lozinku"}
          </button>
        </form>
      </div>
    </div>
  );
}
