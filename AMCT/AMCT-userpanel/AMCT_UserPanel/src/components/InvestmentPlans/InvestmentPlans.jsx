import React, { useEffect, useState } from "react";
import { Card, Col, Container, Row, Button } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import { FaCheck } from "react-icons/fa";
import { makeApiRequest } from "../../Config/ApiCall";
import styles from "./InvestmentPlans.module.scss";
import { Modal } from "react-bootstrap";
import { LazyLoadImage } from "react-lazy-load-image-component";
import NoDataImg from "../../assets/images/no-pack.png";
import CryptoJS from "crypto-js";
const InvestmentPlans = () => {
  const [allPackages, setAllPackages] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const { t } = useTranslation();
  const [showModal, setShowModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

  function decryptData(ciphertext) {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    // console.log('✅ Decrypted data:', decryptedData);
    return decryptedData;
  }
  const handleViewMore = (pkg) => {
    setSelectedPackage(pkg);
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
    setSelectedPackage(null);
  };
  const defaultPackage = {
    _id: "6874cc56fe0fab338ef9d630",
    PackageName: "Your Choice Invest",
    RiskScore: "Medium",
    Description: [
      {
        text: "Stellen Sie Ihr persönliches Portfolio zusammen Wir beraten Sie gerne",
        link: "https://ik.imagekit.io/iqecftgj6/19-08-2025.mp4?tr=orig&updatedAt=1755597195494",
        _id: "6874cc56fe0fab338ef9d631",
      },

      {
        text: 'Top Anglagen KI generiert <span class="nowrap"> 30% Rendite</span>',
      },
    ],
    ExpectedReturns: "5",
    PackDuration: "1",
    Amount: 5000,
    UpdatedAt: null,
    timestamp: "2025-07-14T14:52:30.904Z",
    __v: 0,
  };

  const getAllPackages = async () => {
    try {
      const FetchData = await makeApiRequest({
        url: `user/packageList`,
        method: "GET",
      });

      const response = await decryptData(FetchData.encryptedPassword);
      const result = response?.data?.package || response?.package;
      if (Array.isArray(result)) {
        setAllPackages(result);
      }
    } catch (error) {
      console.error("Fetch all package error:", error);
    }
  };

  useEffect(() => {
    getAllPackages();
  }, []);

  const displayedPackages = showAll ? allPackages : allPackages.slice(0, 3);

  return (
    <section className={`py-5 ${styles.HomePageMain33}`}>
      <Container fluid className="col-lg-10">
        <h2 className="text-center">{t("home3")}</h2>

        <Row xs={1} md={2} lg={4} className="g-4 mt-1">
          {displayedPackages.length === 0 && (
            <Col xs={12} md={12} lg={12}>
              <p className="text-center"></p>
            </Col>
          )}

          {/* Render fetched packages */}

          {displayedPackages.map((pkg, idx) => (
            <Col key={pkg._id || idx}>
              <Card className={styles.card}>
                <Card.Header className={styles.cardHeader}>
                  <Card.Title className="fw-bold mb-0">
                    {pkg.PackageName}
                  </Card.Title>
                </Card.Header>
                <Card.Body className={styles.cardBody}>
                  <p>{t("description")}</p>
                  <ul className="ps-0 mt-3">
                    {(pkg.Description?.slice(0, 4) || []).map((desc) => (
                      <div key={desc._id} className="d-flex gap-2">
                        <div>
                          <FaCheck className={styles.cardIcon1} />
                        </div>
                        <a
                          href={desc.link}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <li className="d-flex flex-row gap-2 mb-2">
                            <span className={styles.linkTxt1}>{desc.text}</span>
                          </li>
                        </a>
                      </div>
                    ))}

                    {pkg.Description?.length > 4 && (
                      <div className="mt-2">
                        <button
                          className={styles.viewMore}
                          onClick={() => handleViewMore(pkg)}
                        >
                          View More
                        </button>
                      </div>
                    )}
                  </ul>
                </Card.Body>

                <Card.Footer className={styles.cardFooter}>
                  <p
                    className="fw-bold mt-5 " /* style={{ fontSize: "13px" }} */
                  >
                    {pkg.ExpectedReturns}% Rendite,pa. + Gewinnbeteiligung
                  </p>
                  <p className="mb-0">Laufzeit {pkg.PackDuration} Jahr</p>
                  <p>Investment ab {pkg.Amount} EUR</p>
                </Card.Footer>
              </Card>
            </Col>
          ))}

          {/* Static 4th card */}
          <Col
            key={defaultPackage._id}
            className={displayedPackages.length === 0 ? "mx-auto" : ""}
          >
            <Card className={styles.card}>
              <Card.Header className={styles.cardHeader}>
                <Card.Title className="fw-bold mb-0">
                  {defaultPackage.PackageName}
                </Card.Title>
              </Card.Header>
              <Card.Body className={styles.cardBody}>
                <ul className="ps-0 mt-3">
                  {defaultPackage.Description?.map((desc, index) => (
                    <div key={desc._id} className="d-flex gap-2">
                      {index === 0 && (
                        <div>
                          <FaCheck className={styles.cardIcon1} />
                        </div>
                      )}

                      <a
                        href={desc.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {index === 1 && (
                          <h4 className="mt-3" style={{ paddingLeft: "18px" }}>
                            {"VIP - Investments"}
                          </h4>
                        )}

                        {index === 0 ? (
                          <li className="d-flex flex-row gap-2 mb-2">
                            <span className={styles.linkTxt1}>{desc.text}</span>
                          </li>
                        ) : (
                          <li className="d-flex flex-row gap-2 mb-2">
                            <span
                              className={styles.linkTxt12}
                              style={{ paddingLeft: "18px" }}
                              dangerouslySetInnerHTML={{ __html: desc.text }}
                            ></span>
                          </li>
                        )}
                      </a>
                    </div>
                  ))}
                </ul>
              </Card.Body>
              <Card.Footer className={styles.cardFooter}>
                <p className="fw-bold mt-5">
                  Rendite - Berechnung nach Auswahi
                </p>
                <p className="mb-0">
                  Laufzeit {defaultPackage.PackDuration} Jahr
                </p>
                <p>Investment ab {defaultPackage.Amount} EUR</p>
              </Card.Footer>
            </Card>
          </Col>
        </Row>

        {/* View All Button */}
        {allPackages.length > 3 && (
          <div className="text-end mt-4">
            <button
              className={styles.viewBtn}
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? "Less All" : "View All"}
            </button>
          </div>
        )}
      </Container>

      <Modal
        className={styles.ViewDescModal}
        show={showModal}
        onHide={handleClose}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedPackage?.PackageName} -{" "}
            <span className="fw-bold" style={{ fontSize: "14px" }}>
              Full Description
            </span>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="py-4">
          <ul className="ps-0">
            {selectedPackage?.Description?.map((desc) => (
              <div key={desc._id} className="d-flex gap-2 mb-2">
                <div>
                  <FaCheck className={styles.cardIcon1} />
                </div>
                <a href={desc.link} target="_blank" rel="noopener noreferrer">
                  <li className="d-flex flex-row gap-2">
                    <span className={styles.linkTxt1}>{desc.text}</span>
                  </li>
                </a>
              </div>
            ))}
          </ul>
        </Modal.Body>
        <Modal.Footer className="border-0">
          <button className={styles.CloseBtn} onClick={handleClose}>
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </section>
  );
};

export default InvestmentPlans;
