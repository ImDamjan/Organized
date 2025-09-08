import { useState, useEffect, useRef } from "react";
import { OrganizedLogoWhiteSvg, DefaultUserIcon } from "../../assets/images";
import "./Navbar.css";
import { NavLink, useNavigate } from "react-router-dom";
import Login from "../Login";
import { verifyLogin, logout } from "../../services/api";
import { useUserContext } from "../../UserContext";
import CalendarIcon from "../../assets/images/Kalendar.svg";
import LanguageToggle from "../../components/LanguageToggle";
import { useLang } from "../../context/LanguageContext";
const url = import.meta.env.VITE_API_URL;

const Navbar = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [prevScrollPos, setPrevScrollPos] = useState(0);
  const [navbarVisible, setNavbarVisible] = useState(true);
  const [profilePic, setProfilePic] = useState(DefaultUserIcon);

  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const data = useState();

  const dropdownRef = useRef<HTMLDivElement>(null);
  const { setRole } = useUserContext();
  const navigate = useNavigate();
  const { t } = useLang();

  useEffect(() => {
    const handler = (e: Event) => {
      const ce = e as CustomEvent<{ src?: string }>;
      const next = ce.detail?.src;
      if (!next) return;

      // Ako je preview (blob:/data:), NEMA cache-bust; za http(s) dodaj ga
      const isBlobOrData = next.startsWith("blob:") || next.startsWith("data:");
      const finalSrc = isBlobOrData
        ? next
        : next.includes("?")
          ? `${next}&t=${Date.now()}`
          : `${next}?t=${Date.now()}`;

      setProfilePic(finalSrc);
    };

    window.addEventListener("profile-image-updated", handler);
    return () => window.removeEventListener("profile-image-updated", handler);
  }, []);

  useEffect(() => {
    const checkLoginStatus = async () => {
      const data = await verifyLogin();
      setIsLoggedIn(!!data?.isLoggedIn);
      if (typeof data?.isPosetilac === "boolean") {
        setRole(data.isPosetilac ? "posetilac" : "organizator");
      }
      console.log(`${url}/${data.profileImage}`);
      if (data.profileImage) {
        const initial = `${url}/${data.profileImage}`;
        const bust = `${initial}?t=${Date.now()}`;
        setProfilePic(bust);
      } else {
        setProfilePic(DefaultUserIcon);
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
      navigate("/");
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

  // SCROLL LOGIC using #root
  useEffect(() => {
    const rootEl = document.getElementById("root");
    if (!rootEl) return;

    const handleScroll = () => {
      const currentScrollPos = rootEl.scrollTop;

      if (currentScrollPos < 50 || currentScrollPos < prevScrollPos) {
        setNavbarVisible(true); // scrolling up or at top
      } else {
        setNavbarVisible(false); // scrolling down
      }

      setPrevScrollPos(currentScrollPos);
    };

    rootEl.addEventListener("scroll", handleScroll);
    return () => rootEl.removeEventListener("scroll", handleScroll);
  }, [prevScrollPos]);

  return (
    <>
      <header className={`navbar ${navbarVisible ? "visible" : "hidden"}`}>
        <div className="navbar-container">
          <div className="smallerWrapper" onClick={() => navigate("/")}>
            <img
              src={OrganizedLogoWhiteSvg}
              alt="OrganizedLogo"
              className="logo-img"
            />
            <h1 className="brand-name">ORGANIZED</h1>
          </div>
          <div className="smallerWrapper2">
            <nav className="nav-links">
              <LanguageToggle />
              <NavLink
                to="/calendar"
                className="calendar-link"
                title="Kalendar"
                aria-label="Kalendar"
              >
                <img
                  src={CalendarIcon}
                  alt="Kalendar"
                  className="calendar-icon"
                />
              </NavLink>

              {isLoggedIn && <NavLink to="/myEvents">{t("myEvents")}</NavLink>}

              <NavLink to="/" end>
                {t("home")}
              </NavLink>
              <NavLink to="/o-nama">{t("about")}</NavLink>
            </nav>

            {isLoggedIn ? (
              <div className="profile-wrapper" ref={dropdownRef}>
                <img
                  className="profile-btn"
                  src={profilePic}
                  alt="userIcon"
                  onClick={handleUserClick}
                  onError={() => setProfilePic(DefaultUserIcon)}
                />
                {showDropdown && (
                  <div className="dropdown-menu">
                    <button
                      onClick={() => {
                        navigate("/profil");
                        setShowDropdown(false);
                      }}
                    >
                      {t("profile")}
                    </button>
                    <button onClick={handleLogout}>{t("logout")}</button>
                  </div>
                )}
              </div>
            ) : (
              <button
                className="login-button"
                onClick={() => setShowLogin(true)}
              >
                {t("login")}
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

      {showScrollToTop && (
        <button
          className="scroll-to-top"
          onClick={() => {
            const rootEl = document.getElementById("root");
            rootEl?.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          ↑
        </button>
      )}
    </>
  );
};

export default Navbar;
