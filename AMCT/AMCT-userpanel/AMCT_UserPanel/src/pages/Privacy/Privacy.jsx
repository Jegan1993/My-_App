
import styles from "./Privacy.module.scss";
import {
  Card,
  Col,
  Container,
  Row,
} from "react-bootstrap";
import HomeFooter from "../../components/HomeFooter/HomeFooter";
import HomeNavbar from "../../components/Navbar/Navbar";


function Privacy() {

  return (
    <>
      <HomeNavbar />

      <section className={`py-5 ${styles.HomePageMain3}`}>
        <Container>
          <h2 className="text-center">Privacy Policy</h2>
          <Row xs={1} md={1} lg={1} className="g-4">
            <Col>
              <Card className={styles.card}>
                <Card.Body>
                  {[...Array(6)].map((_, index) => (
                    <div key={index} className="mb-5">
                      <h4 className="mb-3">Lorem ipsum dolor</h4>
                      <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
                    </div>
                  ))}
                </Card.Body>
                <div className={styles.leftShadow}></div>
              </Card>
            </Col>
          </Row>

        </Container>
      </section>

      <HomeFooter />
    </>
  );
}

export default Privacy;
