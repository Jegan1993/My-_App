import { Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (

    <>

      <Container fluid>
        <Row className="g-4 ustify-content-center align-items-center" style={{ height: '80vh' }}>
          <Col>
            <div style={styles.container}>
              <h1 style={styles.title}>404</h1>
              <p style={styles.message}>Oops! The page you're looking for doesn't exist.</p>
              <Link to="/" style={styles.link}>Go back to Home</Link>
            </div>
          </Col>
        </Row>
      </Container>
    </>
  );
}

const styles = {
  container: {
    textAlign: 'center',
  },
  title: {
    fontSize: '6rem',
    color: 'white',
    fontWeight: '1000',
    marginBottom: '1rem',
  },
  message: {
    fontSize: '1.5rem',
    marginBottom: '2rem',
  },
  link: {
    backgroundColor: '#3953d0',
    padding: '8px 14px',
    fontSize: '15px',
    border: '1px solid #3953d0',
    color: '#FFF',
    borderRadius: '4px',
  },
};
