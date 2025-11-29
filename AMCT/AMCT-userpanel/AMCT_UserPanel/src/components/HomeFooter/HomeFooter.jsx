import React from "react";
import { Col, Container, Row } from "react-bootstrap";
import { LazyLoadImage } from "react-lazy-load-image-component";
import Logo from "@/assets/images/logo-w.png";
import LogoImg from "@/assets/images/logos/logo-c-w.png"; // Assuming this is the correct path for the logo

import { Link } from "react-router-dom";
import styles from "./HomeFooter.module.scss";
import { useTranslation } from "react-i18next";

function HomeFooter() {
  const { t } = useTranslation();

  return (
    <section className={styles.topNFooSection + " py-5"}>
      <Container>
        <Row xs={1} className="g-4">
          <Col>
            <Link to="/" className={styles.navbarBrand}>
              <LazyLoadImage
                alt="AMCT Logo"
                src={Logo}
                className={styles.logoImage}
              />
              <LazyLoadImage
                alt="AMCT Logo"
                src={LogoImg}
                className={styles.logoImage2}
              />
            </Link>
            <p className={styles.footerText + " mt-2"}>{t("disclaimer1")}</p>

            <div
              className={`${styles.footerBottom} d-flex flex-lg-row flex-column gap-3`}
            >
              <div
                className={`${styles.linkGroup} fs-14 d-flex flex-lg-row flex-column`}
              >
                {/* <Link to="/privacy-policy">Privacy Policy</Link>
                                <Link to="/terms">Terms of Service</Link> */}
                <Link to="/disclaimer">{t("disclaimer")}</Link>
                <Link to="/become-an-investor">{t("contactUs")}</Link>
                {/* <Link to="/become-an-investor">FeedBack</Link> */}
              </div>
              <p className="ms-lg-auto fs-14">© 2025 . {t("rightsReserved")}</p>
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
}

export default HomeFooter;
