import {
  Card,
  Col,
  Container,
  Row,
  Form,
  Button,
  Modal,
} from "react-bootstrap";
import styles from "./FundManage.module.scss";
import UsersTable from "../../components/Table/Table";
import { MdOutlineContentCopy } from 'react-icons/md';
import { useEffect, useState } from 'react';
import API from "../../ConfigFiles/Methods"
import { toast } from 'react-toastify';
import config from "../../ConfigFiles/Urls"


function FundManage() {
  const [walletAddress, setwalletAddress] = useState();
  const [Amount, setAmount] = useState();
  const [popupshow, setPopUpShow] = useState(false);
  const [AddAmount, setAddAmount] = useState();
  const [FundList, AddFundList] = useState([]);

  const handleClose = () => {
    setPopUpShow(false);
  };
  const handleShow = () => setPopUpShow(true);

  useEffect(() => {
    AdminWallet();
    FundLists();
  }, []);

  const FundLists = async () => {
    try {
      const params = {
        url: `${config.ADMIN_URL}AddFundList`,
        method: "get",
        headers: {
          "Content-Type": "application/json",
        },
      };

      const response = await API(params);

      let number = 1;

      if (response && Array.isArray(response.Fund)) {
        const formattedData = response.Fund.map((user) => ({
          SNo: <>{number++}</>,
          Date: <>

            <div className='d-flex align-items-center'>

              <span>Date: {user.Date.split('T')[0]}  </span>
              <span> Time: {user.Date.split('T')[1]}</span>


            </div>
          </>,

          Amount: <>{user.Amount}</>,
        }));

        AddFundList(formattedData);
      }
    } catch (error) {
      console.log("Error :", error);
    }
  };

  const handleAddAmount = async () => {
    try {
      const params = {
        url: `${config.ADMIN_URL}FundAdd`,
        method: "post",
        headers: {
          "Content-Type": "application/json",
        },
        data: {
          AmountAdd: AddAmount,
        },
      };
      const response = await API(params);

      if (response.message == "Success") {
        setTimeout(() => {
          toast.success("Fund Added");
        }, 500);

        AdminWallet();
        FundLists();
        setPopUpShow(false);
      } else {
        setTimeout(() => {
          toast.error("Fund Add failed");
        }, 500);
        console.log("error");

      }
    } catch (error) {
      setTimeout(() => {
        toast.error("Fund Add failed");
      }, 500);
      console.log("ErrorMessage :", error);

    }
  };

  const AdminWallet = async () => {
    const params = {
      url: `${config.ADMIN_URL}Admin`,
      method: "get",
      headers: {
        "Content-Type": "application/json",
      },
    };
    const response = await API(params);
    if (response) {
      setwalletAddress(response.Address);
      setAmount(response.Amount);
    }
  };

  const handleRefersh = async () => {
    AdminWallet();
  };

  const columns = [
    {
      name: "S.No",
      selector: (row) => row.SNo,
      sortable: true,
      width: "120px",
    },
    {
      name: "Date",
      selector: (row) => row.Date,
    },

    {
      name: "Amount",
      selector: (row) => row.Amount,
    },
  ];

  const data = FundList;

  return (
    <>
      <Container fluid className={`mt-4 ${styles.dashInSecMain}`}>
        <h1 className="mb-4" data-aos="fade-up">
          Fund Management
        </h1>
        <h5 data-aos="fade-up">Description</h5>
        <p className={styles.dashInTxt1} data-aos="fade-up">
          *A dummy admin address is maintained to facilitate manual package balance updates for users.
        </p>
        <p className={styles.dashInTxt1} data-aos="fade-up">
          *This allows the admin to update user balances manually without relying on any external integrations.
        </p>
      </Container>

      <Container fluid className={`my-4 ${styles.dashChartSec}`}>
        <Row className="g-4">
          <Col lg={4}>
            <Card data-aos="fade-up">
              <Card.Body>
                <Form>
                  <Form.Group className="mb-4">
                    <Form.Label>Admin Wallet</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Enter wallet address"
                      value={walletAddress}
                    />
                  </Form.Group>
                  <Form.Group className="mb-4">
                    <Form.Label>Amount</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="amount"
                      value={Amount}
                    />
                    <Form.Label>Manually add funds to update user packages.</Form.Label>

                  </Form.Group>
                  {/* <Button className={styles.btnSubmit} onClick={handleRefersh}>
                    Refresh
                  </Button> */}
                  <Button className={styles.btnCss} onClick={handleShow}>
                    + Add Fund
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      <UsersTable columns={columns} data={data} />

      <Modal
        size="lg"
        className={styles.createSealReqModal}
        show={popupshow}
        onHide={handleClose}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Add Fund</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-2">
              <Form.Label>Enter Amount</Form.Label>
              <Form.Control
                type="number"
                placeholder="Enter amount"
                onChange={(e) => setAddAmount(e.target.value)}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button className={styles.btnCancel} onClick={handleClose}>
            Cancel
          </Button>
          <Button className={styles.btnSubmit} onClick={handleAddAmount}>
            Submit
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default FundManage;
