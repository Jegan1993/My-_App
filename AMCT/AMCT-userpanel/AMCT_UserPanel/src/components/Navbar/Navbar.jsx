import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import Offcanvas from "react-bootstrap/Offcanvas";
import styles from "./Navbar.module.scss";
import { LazyLoadImage } from "react-lazy-load-image-component";
import Logo from "@/assets/images/logo-w.png";
import Logorights from "@/assets/images/logos/logo-c-w.png";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Dropdown } from "react-bootstrap";
import { IoPersonSharp } from "react-icons/io5";
import { FaAngleDown } from "react-icons/fa";
import { FiLogOut } from "react-icons/fi";
import { useEffect, useState } from "react";
import { makeApiRequest } from "../../Config/ApiCall";
import { useTranslation } from "react-i18next";
import Flag1 from "@/assets/images/flags/english.png";
import Flag2 from "@/assets/images/flags/german.png";
import Profile from "@/assets/images/profile.webp";
import { HiOutlineBars3BottomRight } from "react-icons/hi2";
import CryptoJS from "crypto-js";
function NavbarTop({ showRight }) {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const id = localStorage.getItem("userId");
  const [user, setUser] = useState(null);
  const currentLang = i18n.language;
  const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

  function decryptData(ciphertext) {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    // console.log('✅ Decrypted data:', decryptedData);
    return decryptedData;
  }

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  useEffect(() => {
    const fetchUser = async () => {
      const params = {
        url: `user/getUserDataId/${id}`,
        method: "GET",
      };

      const FetchData = await makeApiRequest(params);

      const response = await decryptData(FetchData.encryptedPassword);
      if (response?.status) {
        setUser(response.userDataId);
      }
    };

    fetchUser();
  }, [id]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("loginEmail");
    localStorage.removeItem("userId");
    navigate("/");
  };

  return (
    <>
      <Navbar expand="lg" className={styles.navbarMain}>
        <Container>
          <Navbar.Brand as={Link} to="/">
            <LazyLoadImage alt="Logo" src={Logo} className={styles.logoImage} />
          </Navbar.Brand>

          {/* Toggler that opens Offcanvas */}
          <Navbar.Toggle
            className={styles.navbarToggler}
            aria-controls="offcanvasNavbar"
          >
            <HiOutlineBars3BottomRight />
          </Navbar.Toggle>

          <Navbar.Offcanvas
            id="offcanvasNavbar"
            aria-labelledby="offcanvasNavbarLabel"
            placement="end"
            className={styles.offcanvasNavbar}
          >
            <Offcanvas.Header closeButton>
              <Offcanvas.Title id="offcanvasNavbarLabel">
                <LazyLoadImage
                  alt="Logo"
                  src={Logo}
                  className={styles.logoImage}
                />
              </Offcanvas.Title>
            </Offcanvas.Header>
            <Offcanvas.Body>
              <Nav className="ms-auto align-items-lg-center pe-3">
                {id && (
                  <>
                    <NavLink>
                      {showRight && (
                        <LazyLoadImage
                          alt="Logo"
                          src={Logorights}
                          className={styles.logoImagecopy}
                        />
                      )}
                    </NavLink>
                    <NavLink className="nav-link" to="/dashboard">
                      {t("dashboard")}
                    </NavLink>
                    <NavLink className="nav-link" to="/portfolio">
                      {t("portfolio")}
                    </NavLink>
                    <NavLink className="nav-link" to="/history">
                      {t("history")}
                    </NavLink>
                  </>
                )}
              </Nav>

              <Nav className="align-items-lg-center gap-2">
                {id ? (
                  <Dropdown align="end">
                    <Dropdown.Toggle className="d-flex align-items-center gap-1">
                      <LazyLoadImage alt="Profile" src={Profile} />
                      <FaAngleDown />
                    </Dropdown.Toggle>

                    <Dropdown.Menu>
                      <div className={styles.uDetail1}>
                        <p className={styles.uDetailName}>
                          <IoPersonSharp className="me-2" />
                          {user ? user.UserName : " "}
                        </p>
                      </div>
                      <div className={`${styles.uDetail2} border-0`}>
                        <Dropdown.Item onClick={handleLogout}>
                          <FiLogOut /> {t("logout")}
                        </Dropdown.Item>
                      </div>
                    </Dropdown.Menu>
                  </Dropdown>
                ) : (
                  <Link
                    className={styles.login}
                    style={{ fontSize: "16px" }}
                    to="/login"
                  >
                    {t("Login")}
                  </Link>
                )}

                {/* Language Selector */}
                <Dropdown align="end">
                  <Dropdown.Toggle
                    variant="secondary"
                    style={{ height: "54px" }}
                  >
                    🌐
                  </Dropdown.Toggle>
                  <Dropdown.Menu>
                    <div className={`${styles.uDetail2} border-0`}>
                      <Dropdown.Item>Select Language</Dropdown.Item>
                      <Dropdown.Item
                        onClick={() => changeLanguage("en")}
                        className={
                          currentLang === "en" ? styles.selectedLang : ""
                        }
                      >
                        <LazyLoadImage
                          className={styles.flagLanImg}
                          alt="Flag"
                          src={Flag1}
                        />{" "}
                        English
                      </Dropdown.Item>

                      <Dropdown.Item
                        onClick={() => changeLanguage("de")}
                        className={
                          currentLang === "de" ? styles.selectedLang : ""
                        }
                      >
                        <LazyLoadImage
                          className={styles.flagLanImg}
                          alt="Flag"
                          src={Flag2}
                        />{" "}
                        German
                      </Dropdown.Item>
                    </div>
                  </Dropdown.Menu>
                </Dropdown>
              </Nav>
            </Offcanvas.Body>
          </Navbar.Offcanvas>
        </Container>
      </Navbar>
    </>
  );
}

export default NavbarTop;
