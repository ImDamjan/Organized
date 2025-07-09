import { useState } from "react";
import { OrganizedLogoWhiteSvg, DefaultUserIcon } from "../../../public";
import "./Navbar.css";
import Login from "../Login";

const Navbar = () => {
  const [showLogin, setShowLogin] = useState(false);

  const toggleLogin = () => {
    setShowLogin((prev) => !prev);
  };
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
              <a href="#">Moji događaji</a>
              <a href="#">Početna</a>
              <a href="#">O nama</a>
            </nav>
            <img className="profile-btn" src={DefaultUserIcon} alt="userIcon"
              onClick={toggleLogin}
            />
          </div>
        </div>
      </header>
      {showLogin && (
          <div className="login-modal-overlay" onClick={toggleLogin}>
            <div className="login-modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="close-button" onClick={toggleLogin}>
                &times;
              </button>
              <Login />
            </div>
          </div>
        )}
    </>
  );
};

export default Navbar;
