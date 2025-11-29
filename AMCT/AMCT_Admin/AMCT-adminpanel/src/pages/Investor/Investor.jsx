import { Card, Col, Container, Row, Button, Modal } from 'react-bootstrap';
import { MdOutlineGroup } from 'react-icons/md';
import { ToastContainer } from 'react-toastify';
import styles from './Investor.module.scss';
import UsersTable from "../../components/Table/Table";
import { useEffect, useState } from 'react';
import config from "../../ConfigFiles/Urls";
import API from "../../ConfigFiles/Methods";
import { FaEye } from 'react-icons/fa';

function Investor() {

  const [userInvest, setUserInvest] = useState([]);
  const [totalInvest, setTotalInvest] = useState(0);
  const [showDescModal, setShowDescModal] = useState(false);
  const [selectedDescription, setSelectedDescription] = useState("");

  useEffect(() => {
    UserInvestor();
  }, []);

  const UserInvestor = async () => {
    try {
      const params = {
        url: `${config.ADMIN_URL}userInvestor`,
        method: "get",
        headers: {
          "Content-Type": "application/json",
        },
      };

      const response = await API(params);
      console.log("response :", response);

      if (response && Array.isArray(response.Investor)) {
        let number = 1;
        const formattedData = response.Investor.map((user) => ({
          Sno: number++,
          id: user._id,
          name: user.Name,
          mail: user.Mail,
          mobile: user.MobileNumber,

          address: (
               <div className="d-flex align-items-center gap-2">
                 <div className="d-flex align-items-center" style={{ lineHeight: '1' }}>
                   <span>{user.Address.slice(0, 15)}{user.Address.length > 15 && '...'}</span>
                 </div>
                 {user.Address.length > 15 && (
                   <div className="d-flex align-items-center">
                     <Button
                       variant="link"
                       className="p-0 m-0 text-decoration-none text-white"
                       style={{ display: 'flex', alignItems: 'center' }}
                       onClick={() => handleOpenDescModal(user.Address)}
                     >
                       <FaEye size={16} style={{ verticalAlign: 'middle' }} />
                     </Button>
                   </div>
                 )}
               </div>
             ),

        }));

        setUserInvest(formattedData);
        setTotalInvest(response.Investor.length);
      }
    } catch (error) {
      console.log("ErrorMessage :", error);
    }
  };

  const handleOpenDescModal = (desc) => {
    setSelectedDescription(desc);
    setShowDescModal(true);
  };

  const handleCloseDescModal = () => {
    setShowDescModal(false);
    setSelectedDescription("");
  };

  const StatsData = [
    { title: 'Total Investors', value: totalInvest, icon: <MdOutlineGroup /> },
  ];

  const columns = [
    {
      name: "S.no",
      selector: row => row.Sno,
      sortable: true
    },
    {
      name: 'Name',
      selector: row => row.name,
      sortable: true,
    },
    {
      name: 'Mail',
      selector: row => row.mail,
      sortable: true,
    },
    {
      name: 'Mobile Number',
      selector: row => row.mobile,
    },
    {
      name: 'Address',
      selector: row => row.address,
    },
  ];

  return (
    <>
      <Container fluid className={`mt-4 ${styles.dashInSecMain}`}>
        <h1 data-aos="fade-up">Investor</h1>
        <p className={styles.dashInTxt1} data-aos="fade-up">
          List of all Investors
        </p>
      </Container>

      <ToastContainer />

      <Container fluid className={`my-4 ${styles.dashChartSec}`}>
        <Row xs={1} md={2} lg={4} className="g-4">
          {StatsData.map((stat, index) => (
            <Col key={index}>
              <Card data-aos="fade-up">
                <Card.Body>
                  <Card.Text>{stat.title}</Card.Text>
                  <Card.Title>{stat.icon} {stat.value}</Card.Title>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      <UsersTable columns={columns} data={userInvest} />

      <Modal
        show={showDescModal}
        onHide={handleCloseDescModal}
        className={styles.createSealReqModal}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Full Address</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>{selectedDescription}</p>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default Investor;
