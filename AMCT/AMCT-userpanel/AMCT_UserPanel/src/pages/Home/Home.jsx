import React, { useEffect, useState } from "react";

import styles from "./Home.module.scss";
import {
  Button,
  Card,
  Modal,
  Form,
  Col,
  Container,
  Row,
} from "react-bootstrap";
import { LazyLoadImage } from "react-lazy-load-image-component";
import BannerImg from "../../assets/images/Bannerimg.jpg";
import About from "../../assets/images/About.png";
import HomeFooter from "../../components/HomeFooter/HomeFooter";
import { Link } from "react-router-dom";
import { HiMiniArrowRight } from "react-icons/hi2";

import HomeNavbar from "../../components/Navbar/Navbar";
import { makeApiRequest } from "../../Config/ApiCall";
import { IoEye } from "react-icons/io5";
import { useTranslation } from "react-i18next";

import CoinImg from "../../assets/images/coin.webp";
import InvestmentPlans from "../../components/InvestmentPlans/InvestmentPlans";

function Home() {
  const [showAllPackages, setShowAllPackages] = useState(false);
  const [modalContent, setModalContent] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [allPackages, setAllPackages] = useState([]);
  const { t } = useTranslation();

  // console.log("allPackages0000000000000000", allPackages);

  const getAllPackages = async () => {
    try {
      const response = await makeApiRequest({
        url: `admin/packageList`,
        method: "GET",
      });

      if (Array.isArray(response)) {
        setAllPackages(response);
      } else if (response?.package && Array.isArray(response.package)) {
        setAllPackages(response.package);
      } else {
        console.warn(" Unexpected format:", response);
      }
    } catch (error) {
      console.error(" Fetch all package error:", error);
    }
  };

  useEffect(() => {
    getAllPackages();
  }, []);

  const handleShowDescription = (description) => {
    setModalContent(description);
  };

  return (
    <>
      <HomeNavbar />

      <section className={`py-5 ${styles.HomePageMain}`}>
        <Container>
          <Row>
            <Col>
              <h1 className={styles.bannertxt1}>{t("home")}</h1>
              <p className={styles.bannertxt2}>{t("home1")}</p>

              <Link
                as
                to={"/become-an-investor"}
                className={styles.bannerbtn1}
                style={{ fontSize: "16px" }}
                // onClick={() => setShowModal(true)}
              >
                {" "}
                {t("home2")}
              </Link>
            </Col>
          </Row>
        </Container>
      </section>

      <section className={`py-5 ${styles.HomePageMain2}`}>
        <Container>
          <Row className="justify-content-center">
            <Col lg={9}>
              <div className={styles.BannerImg}>
                <LazyLoadImage alt={"BannerImg"} src={BannerImg} />
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* <section className={`py-5 ${styles.HomePageMain3}`}>
        <Container>
          <h2 className="text-center">{t('home3')}</h2>
          <Row xs={1} md={2} lg={3} className="g-4">
            {(showAllPackages ? allPackages : allPackages.slice(0, 6)).map(
              (pkg, index) => (
                <Col key={index}>
                  <Card className={styles.card}>
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-center">
                        <Card.Text className={styles.cardTexthead}>
                          {pkg.PackageName || "Unnamed"}
                        </Card.Text>
                        <div>
                          <LazyLoadImage
                            className={styles.floatimg}
                            alt="coin"
                            src={CoinImg}
                          />
                        </div>
                      </div>

                      <div className="d-flex justify-content-between align-items-center">
                        <Card.Text className={styles.cardText}>
                          {t('packageName')}
                        </Card.Text>
                        <Card.Text className={styles.cardText2}>
                          {pkg.PackageName || "-"}
                        </Card.Text>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <Card.Text className={styles.cardText}>
                          {t('riskScore')}
                        </Card.Text>
                        <Card.Text className={styles.cardText2}>
                          {pkg.RiskScore || "-"}
                        </Card.Text>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <Card.Text className={styles.cardText}>
                          {t('description')}
                        </Card.Text>
                        <Card.Text className={styles.cardText2}>
                          {pkg.Description
                            ? pkg.Description.slice(0, 12) + "..."
                            : "-"}
                          <IoEye
                            className={styles.eyeIcon}
                            onClick={() => {
                              handleShowDescription(
                                pkg.Description || "No description available."
                              );
                            }}
                          />
                        </Card.Text>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <Card.Text className={styles.cardText}>
                          {t('expectedReturns')}
                        </Card.Text>
                        <Card.Text className={styles.cardText2}>
                          {pkg.ExpectedReturns || "0"}%
                        </Card.Text>
                      </div>
                    </Card.Body>
                    <div className={styles.leftShadow}></div>
                  </Card>
                </Col>
              )
            )}
          </Row>

          {!showAllPackages && allPackages.length > 6 && (
            <div className="d-flex justify-content-end mt-5">
              <Button
                className={styles.linkRed}
                onClick={() => setShowAllPackages(true)}
              >
                {t('viewall')} <HiMiniArrowRight />
              </Button>
            </div>
          )}
        </Container>
      </section> */}

      <InvestmentPlans />

      <section className={`py-5 ${styles.HomePageMain4}`}>
        <Container>
          <Row className="g-4 justify-content-between align-items-center flex-lg-row-reverse">
            <Col xs={12} md={6}>
              <LazyLoadImage
                alt="User"
                src={About}
                className="ms-auto img-fluid"
              />
            </Col>
            <Col xs={12} md={6}>
              <h3>{t("aboutAMCT")}</h3>
              <p className="list-txt-2">{t("home4")}</p>
            </Col>
          </Row>
        </Container>
      </section>
      <Modal
        show={!!modalContent}
        onHide={() => setModalContent("")}
        centered
        className={styles.popUpModal}
      >
        <div className={styles.leftShadowModal}></div>
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>Package Description</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-0">{modalContent}</p>
        </Modal.Body>
      </Modal>
      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        centered
        className={styles.popUpModal}
      >
        <div className={styles.leftShadowModal}></div>
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>{t("Applythisform")}</Modal.Title>
        </Modal.Header>
      </Modal>
      <HomeFooter />
    </>
  );
}

export default Home;
