import { Card, Col, Container, Row, Form, Button, FormControl, InputGroup } from 'react-bootstrap';
import styles from './FundAllocate.module.scss';
import UsersTable from "../../components/Table/Table";
import { useEffect, useState } from 'react';
import API from "../../ConfigFiles/Methods";
import { toast } from 'react-toastify';
import config from "../../ConfigFiles/Urls";
import { Formik } from 'formik';
import * as Yup from 'yup';
import { IoIosRefresh } from 'react-icons/io';
import { BsSearch } from 'react-icons/bs';


function FundAllocate() {
  const [walletBalance, setwalletBalance] = useState();
  const [PackageName, setPackageName] = useState([]);
  const [transHistory, settransHistory] = useState([]);
  const [selectedRole, setSelectedRole] = useState([]);
  const [searchText, setsearchText] = useState();

  const handleAmountChange = (id, setFieldValue) => {
    const selectedPkg = PackageName.find(pkg => pkg._id === id);
    if (selectedPkg) {
      setFieldValue("amount", selectedPkg.Amount.toString());
    }
  };




  useEffect(() => {
    Package();
    AdminWallet();
    TransHistory();
  }, []);


  useEffect(() => {
    console.log("searchText :", searchText)
   
    const SearchDatas = async () => {
      try {

        if (searchText && searchText.trim() !== "") {
          setSelectedRole([])
          const params = {
            url: `${config.ADMIN_URL}searchTrans?q=${searchText}`,
            method: "get",
            headers: {
              "Content-Type": "application/json",
            },
          };

          const response = await API(params);

          if (response && Array.isArray(response.user)) {

            const formattedData = response.user.map((user, index) => ({

              SNo: index + 1,
              Date: (
                <div>
                  Date: {user.timestamp.split('T')[0]} <br /><br />
                  Time: {user.timestamp.split('T')[1].split('.')[0]}
                </div>),
              Email: user.email,
              Package: user.packageName,
              Amount: user.amount,

            }));

            settransHistory(formattedData);
          }

        }


      } catch (error) {
        console.error("Search error:", error);
      }
    };

    SearchDatas();


  }, [searchText]);


  const handleRoleChange = async (e) => {
    setsearchText("")
    setSelectedRole(e.target.value);

    try {
      const params = {
        url: `${config.ADMIN_URL}packageTrans`,
        method: "post",
        headers: {
          "Content-Type": "application/json",
        },
        data: {
          PackageName: e.target.value
        }
      };
      const response = await API(params);
      if (response && Array.isArray(response.transaction)) {
        let number = 1;
        const formattedData = response.transaction.map((user) => ({

          SNo: number++,
          Date: (
            <div>
              Date: {user.timestamp.split('T')[0]} <br /><br />
              Time: {user.timestamp.split('T')[1].split('.')[0]}
            </div>),
          Email: user.email,
          Package: user.packageName,
          Amount: user.amount,

        }));
        settransHistory(formattedData);
      }
    } catch (error) {
      console.error("Error fetching user count:", error);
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
    if (response) setwalletBalance(response.Amount);
  };

  const Package = async () => {
    try {
      const params = {
        url: `${config.ADMIN_URL}packageList`,
        method: "get",
        headers: {
          "Content-Type": "application/json",
        },
      };
      const response = await API(params);
      if (response?.package) setPackageName(response.package);
    } catch (error) {
      console.log("Error:", error);
    }
  };


  const TransHistory = async () => {
    try {
      const params = {
        url: `${config.ADMIN_URL}transHistory`,
        method: "get",
        headers: {
          "Content-Type": "application/json",
        },
      };

      const response = await API(params);
      if (response && Array.isArray(response.Transaction)) {
        let number = 1;
        const formattedData = response.Transaction.map((user) => ({
          SNo: number++,
          Date: (
            <div>
              Date: {user.timestamp.split('T')[0]} <br /><br />
              Time: {user.timestamp.split('T')[1].split('.')[0]}
            </div>),
          Email: user.email,
          Package: user.packageName,
          Amount: user.amount,
        }));
        settransHistory(formattedData);
      }
    } catch (error) {
      console.error("Error fetching transaction history:", error);
    }
  };

  const validationSchema = Yup.object().shape({
    Email: Yup.string().email('Invalid email').required('Email is required'),
    package: Yup.string().required('Package is required'),
    amount: Yup.number().typeError('Amount must be a number').required('Amount is required'),
  });

  const columns = [
    { name: "S.No", selector: (row) => row.SNo, sortable: true, width: "120px" },
    { name: "Date & Time", selector: (row) => row.Date },
    { name: "Email", selector: (row) => row.Email },
    { name: "Package", selector: (row) => row.Package },
    { name: "Amount", selector: (row) => row.Amount },
  ];

  return (
    <>
      <Container fluid className={`mt-4 ${styles.dashInSecMain}`}>
        <div className='d-flex flex-lg-row flex-column gap-2'>
          <h1>Fund Allocation</h1>
          <h2 className='ms-lg-auto'>Wallet Balance: {walletBalance}</h2>
        </div>
        <p className={styles.dashInTxt1}>Manually allocate packages to users</p>
      </Container>


      <Container fluid className={`my-4 ${styles.dashChartSec}`}>
        <Row className="g-4">
          <Col lg={4}>
            <Card>
              <Card.Body>

                <Formik
                  initialValues={{ Email: '', package: '', amount: "" }}
                  validationSchema={validationSchema}
                  onSubmit={async (values, { resetForm }) => {
                    try {
                      const params = {
                        url: `${config.ADMIN_URL}transaction`,
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                        },
                        data: {
                          Email: values.Email,
                          Package: values.package,
                          Amount: values.amount,
                        }
                      };

                      const response = await API(params);



                      if (response.status) {
                        setTimeout(() => {
                          toast.success("Transaction Success");
                        }, 500);

                        resetForm();
                        AdminWallet();
                        TransHistory();
                      } else {
                        setTimeout(() => {
                          toast.error(response.Errormessage);
                        }, 500);

                      }

                      //Errormessage





                    } catch (error) {
                      setTimeout(() => {
                        toast.error("Error occurred during transaction");
                      }, 500);

                    }
                  }}
                >
                  {({ handleSubmit, handleChange, handleBlur, values, errors, touched, setFieldValue }) => (
                    <Form noValidate onSubmit={handleSubmit}>
                      <Form.Group className="mb-4">
                        <Form.Label>Email Address</Form.Label>
                        <Form.Control
                          type="text"
                          name="Email"
                          placeholder="Enter email address"
                          value={values.Email}
                          onChange={handleChange}
                          onBlur={handleBlur}

                        />
                        {touched.Email && errors.Email && (
                          <div className="text-danger small mt-1">{errors.Email}</div>
                        )}
                      </Form.Group>

                      <Form.Select
                        name="package"
                        value={values.package}
                        onChange={(e) => {
                          handleChange(e);
                          handleAmountChange(e.target.value, setFieldValue);
                        }}
                        onBlur={handleBlur}
                      >
                        <option value="" disabled hidden>Select a package</option>
                        {PackageName.map((pkg) => (
                          <option key={pkg._id} value={pkg._id}>
                            {pkg.PackageName}
                          </option>
                        ))}
                      </Form.Select>


                      <Form.Group className="mb-4">
                        <Form.Label>Amount</Form.Label>
                        <Form.Control
                          type="text"
                          name="amount"
                          placeholder="Amount"
                          value={values.amount}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          readOnly

                        />
                        {touched.amount && errors.amount && (
                          <div className="text-danger small mt-1">{errors.amount}</div>
                        )}
                      </Form.Group>


                      <Button className={styles.btnSubmit} type="submit">
                        Submit
                      </Button>
                    </Form>
                  )}
                </Formik>

              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      <section className={`my-4 ${styles.userfilterSec}`} data-aos="fade-up">
        <Container fluid>
          <Row>
            <Col>
              <Card className="py-2 px-0">
                <Card.Body>
                  <div className="d-flex align-items-center gap-md-4 gap-3 flex-wrap">
                    <div>
                      <InputGroup>
                        <InputGroup.Text className="bg-transparent">
                          <BsSearch className="text-white" />
                        </InputGroup.Text>
                        <FormControl
                          type="text"
                          placeholder="Search Email..."
                          className="bg-transparent text-light custom-placeholder"
                          value={searchText}
                          onChange={(e) => setsearchText(e.target.value)}
                        />
                      </InputGroup>
                    </div>
                    <div>

                      <Form.Select
                        aria-label="Default select example"
                        value={selectedRole}
                        onChange={handleRoleChange}
                      >
                        <option value="" disabled hidden>
                          Filter by Package
                        </option>

                        {PackageName.map((pkg) => (
                          <option key={pkg._id} value={pkg.PackageName}  >
                            {pkg.PackageName}
                          </option>
                        ))}

                      </Form.Select>

                    </div>
                    <div>
                      <button className={styles.btnCss} onClick={() => {
                        Package();
                        AdminWallet();
                        TransHistory();
                        setSelectedRole("")
                        setsearchText("")
                      }} >
                        <IoIosRefresh className={`btn-ico mx-2`} />
                        Refresh
                      </button>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      <UsersTable columns={columns} data={transHistory} />
    </>
  );
}

export default FundAllocate;





