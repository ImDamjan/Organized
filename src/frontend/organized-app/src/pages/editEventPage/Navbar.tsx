import { useState, useEffect, useRef } from "react";
import { OrganizedLogoWhiteSvg, DefaultUserIcon } from "../../../public";
import "./Navbar.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Login from "../Login";
import { verifyLogin, logout } from "../../services/api";

import { useUserContext } from "../../UserContext";

const Navbar = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { setRole } = useUserContext();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const checkLoginStatus = async () => {
      const data = await verifyLogin();
      setIsLoggedIn(!!data?.isLoggedIn);
      if (typeof data?.isPosetilac === "boolean") {
        setRole(data.isPosetilac ? "posetilac" : "organizator");
      }
    };
    checkLoginStatus();
  }, []);

  const handleLoginSuccess = () => {
    setShowLogin(false);
    setIsLoggedIn(true);
  };

  const handleLogout = async () => {
    try {
      await logout();
      setIsLoggedIn(false);
      setShowDropdown(false);
      if (location.pathname === "/myEvents") {
        setTimeout(() => {
          navigate("/");
        }, 300);
      }
    } catch (err) {
      console.error("Greška pri odjavi:", err);
    }
  };

  const handleUserClick = () => {
    setShowDropdown((prev) => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <header className="navbar">
        <div className="navbar-container">
          <div className="smallerWrapper">
            <img
              src={OrganizedLogoWhiteSvg}
              alt="OrganizedLogo"
              className="logo-img"
            />
            <h1 className="brand-name">ORGANIZED</h1>
          </div>
          <div className="smallerWrapper2">
            <nav className="nav-links">
              {isLoggedIn && <Link to="/myEvents">Moji događaji</Link>}
              <Link to="/">Početna</Link>
              <a href="#">O nama</a>
            </nav>

            {isLoggedIn ? (
              <div className="profile-wrapper" ref={dropdownRef}>
                <img
                  className="profile-btn"
                  src={DefaultUserIcon}
                  alt="userIcon"
                  onClick={handleUserClick}
                />
                {showDropdown && (
                  <div className="dropdown-menu">
                    <button onClick={handleLogout}>Odjavi se</button>
                  </div>
                )}
              </div>
            ) : (
              <button
                className="login-button"
                onClick={() => setShowLogin(true)}
              >
                Prijavi se
              </button>
            )}
          </div>
        </div>
      </header>

      {showLogin && (
        <div
          className="login-modal-overlay"
          onClick={() => setShowLogin(false)}
        >
          <div
            className="login-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <Login
              setShowLogin={setShowLogin}
              onLoginSuccess={handleLoginSuccess}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
