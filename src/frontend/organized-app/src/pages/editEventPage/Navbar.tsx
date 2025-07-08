import { OrganizedLogoWhiteSvg, DefaultUserIcon } from "../../../public";
import "./Navbar.css";

const Navbar = () => {
  return (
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
          <img className="profile-btn" src={DefaultUserIcon} alt="userIcon" />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
