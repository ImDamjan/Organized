import { OrganizedLogoWhiteSvg } from "../../../public";
import "./Navbar.css";

const Navbar = () => {
  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="smallerWrapper">
          <img src={OrganizedLogoWhiteSvg} alt="OrganizedLogo" />
          <h1>ORGANIZED</h1>
        </div>
        <div className="smallerWrapper2">
          <nav className="nav-links">
            <a href="#">Moji događaji</a>
            <a href="#">Početna</a>
            <a href="#">O nama</a>
          </nav>
          <button className="profile-btn">Profil</button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
