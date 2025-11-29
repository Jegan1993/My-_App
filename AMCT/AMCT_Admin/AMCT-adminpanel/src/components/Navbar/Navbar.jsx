import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import styles from "./Navbar.module.scss";
import { LazyLoadImage } from "react-lazy-load-image-component";
import Logo from "@/assets/images/logo-w.png";
import { Link, useNavigate } from "react-router-dom";
import { Dropdown } from "react-bootstrap";
import { IoPersonSharp } from "react-icons/io5";
import { FaAngleDown } from "react-icons/fa";
import { FiLogOut } from "react-icons/fi";
import { useEffect, useState } from "react";
import API from "../../ConfigFiles/Methods";
import config from "../../ConfigFiles/Urls";

function NavbarTop() {
  const navigate = useNavigate();
  const id = localStorage.getItem("userId");
  const [user, setUser] = useState(null);
  

  useEffect(() => {
    const fetchUser = async () => {
      const params = {
        url: `${config.ADMIN_URL}getAdminDataId/${id}`,
        method: "GET",
      };

      const response = await API(params);
      //console.log("response----22222", response);

      if (response?.status) {

        //console.log('response', response)
        setUser(response.userDataId.AdminEmail);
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
      <Navbar className={styles.navbarMain + " container"}>
        <Container fluid>
          <Navbar.Brand as={Link} to="/users">
            <LazyLoadImage alt="Logo" src={Logo} className={styles.logoImage} />
          </Navbar.Brand>
          <Nav className="justify-content-end flex-row gap-2 align-items-center">
            {/* <Link className="nav-link" to="/portfolio">
              Portfolio
            </Link>
            <Link className="nav-link" to="/history">
              History
            </Link> */}

            <Dropdown align="end" drop="down">
              <Dropdown.Toggle>
                <LazyLoadImage
                  alt="Profile"
                  src={
                    "https://cdn2.iconfinder.com/data/icons/business-and-finance-related-hand-gestures/256/face_female_blank_user_avatar_mannequin-512.png"
                  }
                />
                <FaAngleDown className={styles.dashTopIcon1} />
              </Dropdown.Toggle>

              <Dropdown.Menu>
                <div className={styles.uDetail1}>
                  
                  <p className={styles.uDetailMail}>
                    {user ? user.split("@")[0] : "Loading..."}
                  </p>
                </div>
                {/* <div className={styles.uDetail2 + " mt-2"}>
                  <Dropdown.Item as={Link} to="/profile">
                    <IoPersonSharp /> Profile
                  </Dropdown.Item>
                </div> */}
                <div className={`${styles.uDetail2} border-0`}>
                  <Dropdown.Item onClick={handleLogout}>
                    <FiLogOut /> Logout
                  </Dropdown.Item>
                </div>
              </Dropdown.Menu>
            </Dropdown>
          </Nav>
        </Container>
      </Navbar>
    </>
  );
}

export default NavbarTop;

