import React, { useState } from "react";
import { Card, Col, Container, Row } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import styles from "./MyPackages.module.scss";
import { Modal } from "react-bootstrap";
import { FaCheck } from "react-icons/fa";
import { LazyLoadImage } from "react-lazy-load-image-component";
import NoDataImg from "../../assets/images/no-pack.png";

const MyPackages = ({ userPackages }) => {
  const { t } = useTranslation();
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState([]);

  const handleViewMore = (pkg) => {
    setModalContent(pkg.descrip || []);
    setShowModal(true);
  };
  let price = 23.5476587698;

  return (
    <section className={`py-5 ${styles.HomePageMain33}`}>
      <Container fluid className="col-lg-10">
        <h2 className="text-center">{t("myPackages")}</h2>

        <Row xs={1} md={2} lg={4} className="g-4 mt-1">
          {userPackages.length === 0 && (
            <Col xs={12} md={12} lg={12}>
              {/* <LazyLoadImage src={NoDataImg} className="mx-auto mb-2" style={{ width: "4%" }} alt="no-data" /> */}
              <p className="text-center">No packages available</p>
            </Col>
          )}
          {userPackages.map((pkg, idx) => (
            <Col key={pkg._id || idx}>
              <Card className={styles.card}>
                <Card.Header className={styles.cardHeader}>
                  <Card.Title className="fw-bold mb-0">
                    {pkg.packageName}
                  </Card.Title>
                </Card.Header>
                <Card.Body className={styles.cardBody}>
                  <div className="d-flex justify-content-between align-items-center">
                    <Card.Text className={styles.cardText + " fw-bold"}>
                      {t("riskScore")}
                    </Card.Text>
                    <Card.Text className={styles.cardText + " ms-auto"}>
                      {pkg.riskScore}
                    </Card.Text>
                  </div>
                  <div className="d-flex flex-column justify-content-between">
                    <Card.Text className={styles.cardText + " fw-bold"}>
                      {t("description")}
                    </Card.Text>
                    {(pkg.descrip?.slice(0, 4) || []).map((desc) => (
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
                    {pkg.descrip?.length > 4 && (
                      <div className="mt-2">
                        <button
                          className={styles.viewMore}
                          onClick={() => handleViewMore(pkg)}
                        >
                          View More
                        </button>
                      </div>
                    )}
                  </div>
                </Card.Body>
                <Card.Footer className={styles.cardFooter}>
                  <div className="d-flex justify-content-between align-items-center">
                    <Card.Text className={styles.cardText + " fw-bold"}>
                      {t("expectedReturns")}
                    </Card.Text>
                    <Card.Text className={styles.cardText + " ms-auto"}>
                      {pkg.expectedReturns}%
                    </Card.Text>
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <Card.Text className={styles.cardText + " fw-bold"}>
                      {t("packageDuration")}
                    </Card.Text>
                    <Card.Text className={styles.cardText + " ms-auto"}>
                      {`${pkg.Duration}`}
                    </Card.Text>
                  </div>
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      <Modal
        className={styles.ViewDescModal}
        show={showModal}
        onHide={() => setShowModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Description</Modal.Title>
        </Modal.Header>
        <Modal.Body className="py-4">
          <ul className="ps-0">
            {Array.isArray(modalContent) && modalContent.length > 0 ? (
              modalContent.map((item, index) => (
                <div key={index} className="mb-3">
                  <p style={{ marginBottom: 4 }}>
                    <strong>Description {index + 1}:</strong> {item.text}
                  </p>
                  <p>
                    <strong>Link:</strong>{" "}
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "#0d6efd" }}
                    >
                      {item.link}
                    </a>
                  </p>
                  {index < modalContent.length - 1 && <hr />}
                </div>
              ))
            ) : (
              <p>No description available.</p>
            )}
          </ul>
        </Modal.Body>

        <Modal.Footer className="border-0">
          <button
            className={styles.CloseBtn}
            onClick={() => setShowModal(false)}
          >
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </section>
  );
};

export default MyPackages;
