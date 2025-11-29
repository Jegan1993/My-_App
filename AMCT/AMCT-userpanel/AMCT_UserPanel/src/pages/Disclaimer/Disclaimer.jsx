
import styles from "./Disclaimer.module.scss";
import {
  Card,
  Col,
  Container,
  Row,
} from "react-bootstrap";
import HomeFooter from "../../components/HomeFooter/HomeFooter";
import HomeNavbar from "../../components/Navbar/Navbar";
import { useTranslation } from "react-i18next";



function Disclaimer() {
  const { t } = useTranslation();

  return (
    <>
      <HomeNavbar />

      <section className={`py-5 ${styles.HomePageMain3}`}>
        <Container>
          <h2 className="text-center">{t('disclaimer')}</h2>
          <Row xs={1} md={1} lg={1} className="g-4">
            <Col>
              <Card className={styles.card}>
                <Card.Body>
                  <div className="mb-5">
                    <p>{t('disclaimer1')}</p>
                    <p>{t('disclaimer2')}</p>
                    <p>{t('disclaimer3')}</p>
                    <p>{t('disclaimer4')}</p>
                    <p>{t('disclaimer5')}</p>
                    <p>{t('disclaimer6')}</p>
                  </div>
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

export default Disclaimer;
