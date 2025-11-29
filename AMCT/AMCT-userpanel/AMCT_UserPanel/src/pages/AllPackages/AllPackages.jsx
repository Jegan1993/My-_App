import styles from "./AllPackages.module.scss";
import { Card, Col, Container, Row } from "react-bootstrap";
import { LazyLoadImage } from "react-lazy-load-image-component";
import HomeFooter from "../../components/HomeFooter/HomeFooter";
import HomeNavbar from "../../components/Navbar/Navbar";
import CoinImg from "../../assets/images/coin.webp";

function AllPackages() {
  return (
    <>
      <HomeNavbar />

      <section className={`py-5 ${styles.HomePageMain3}`}>
        <Container>
          <h2 className="text-center">Personalized Packages</h2>
          <Row xs={1} md={2} lg={3} className="g-4">
            {[...Array(6)].map((_, index) => (
              <Col key={index}>
                <Card className={styles.card}>
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center">
                      <Card.Text className={styles.cardTexthead}>
                        GOLD 1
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
                        Package Name
                      </Card.Text>
                      <Card.Text className={styles.cardText2}>
                        gold plan
                      </Card.Text>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <Card.Text className={styles.cardText}>
                        Risk Score
                      </Card.Text>
                      <Card.Text className={styles.cardText2}>High</Card.Text>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <Card.Text className={styles.cardText}>
                        Description
                      </Card.Text>
                      <Card.Text className={styles.cardText2}>
                        low return
                      </Card.Text>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <Card.Text className={styles.cardText}>
                        Expected Returns %
                      </Card.Text>
                      <Card.Text className={styles.cardText2}>25%</Card.Text>
                    </div>
                  </Card.Body>
                  <div className={styles.leftShadow}></div>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <HomeFooter />
    </>
  );
}

export default AllPackages;
