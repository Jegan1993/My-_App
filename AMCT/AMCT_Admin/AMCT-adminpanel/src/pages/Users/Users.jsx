import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  Col,
  Container,
  FormControl,
  InputGroup,
  Row,
  Form,
  Modal
} from 'react-bootstrap';
import { MdOutlineGroup } from 'react-icons/md';
import { PiBoundingBoxDuotone } from 'react-icons/pi';
import { IoIosRefresh } from 'react-icons/io';
import { BsSearch } from 'react-icons/bs';
import { VscLockSmall } from 'react-icons/vsc';
import { IoEye, IoEyeOff, IoEyeOutline } from 'react-icons/io5';
import { GoPerson } from "react-icons/go";
import { CiBank, CiEdit } from 'react-icons/ci';
import { MdDeleteOutline } from 'react-icons/md';
import { AiOutlineMail } from "react-icons/ai";
import { toast } from 'react-toastify';
import { Formik, Form as FormikForm, Field, ErrorMessage, useFormik } from 'formik';
import * as Yup from 'yup';
import config from "../../ConfigFiles/Urls"
import styles from './Users.module.scss';
import UsersTable from "../../components/Table/Table";
import EditPopup from "./components/EditPopup";
import API from "../../ConfigFiles/Methods"
import { FaEye } from "react-icons/fa";
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import * as yup from "yup";


function Users() {

  const [createusershow, setcreateuserShow] = useState(false);
  const [totalUser, settotalUser] = useState();
  const [selectData, setselectData] = useState(null);
  const [dataLists, setDataLists] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [showCanvas, setShowCanvas] = useState(false);
  const [totalPackage, setTotalPackage] = useState();
  const [TotalFund, setTotalFund] = useState();
  const [showDescModal, setShowDescModal] = useState(false);
  const [selectedDescription, setSelectedDescription] = useState("");




  useEffect(() => {
    Counder();
    PackageTotal();
    FundTotal()
  }, []);


  const Counder = async () => {
    try {
      const params = {
        url: `${config.ADMIN_URL}UserCount`,
        method: "get",
        headers: {
          "Content-Type": "application/json",
        },
      };

      const response = await API(params);
      console.log("response====  :", response)

      if (response && Array.isArray(response.users)) {
        const formattedData = response.users.map((user, index) => ({
          SNo: index + 1,
          Name: (
            <div className='d-flex align-items-center gap-2'>
              <span className='icon-badge green'><GoPerson /></span>
              <div className='d-flex flex-column'>
                <span>{user.UserName}</span>
              </div>
            </div>
          ),
          Email: (
            <div className='d-flex align-items-center gap-2'>
              <span className='d-flex align-items-center'>
                <span className='icon-badge gray me-2'><AiOutlineMail /></span>
                {user.Email}
              </span>
            </div>
          ),
          Number: `+${user.MobileNumber}`,

          Address: (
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

          createdAt: (
            <div>
              Date: {user.timestamp.split('T')[0]} <br /><br />
              Time: {user.timestamp.split('T')[1].split('.')[0]}
            </div>
          ),
          Actions: (
            <div className='d-flex align-items-center gap-4'>
              <IoEyeOutline size={20} color="white" style={{ cursor: "pointer" }} onClick={() => handleShowCanvas(user)} />
              <CiEdit size={20} color="white" style={{ cursor: "pointer" }} onClick={() => handleShowCanvas(user)} />
              <MdDeleteOutline size={20} color="white" style={{ cursor: "pointer" }} onClick={() => handleShowCanvas(user)} />
            </div>
          ),
        }));

        setDataLists(formattedData);
        settotalUser(response.users.length);
      }
    } catch (error) {
      console.error("Error fetching user count:", error);
    }
  };



  useEffect(() => {
    const SearchDatas = async () => {
      try {

        if (searchText !== "") {

          const params = {
            url: `${config.ADMIN_URL}SearchUser?q=${searchText}`,
            method: "get",
            headers: {
              "Content-Type": "application/json",
            },
          };

          const response = await API(params);

          if (response && Array.isArray(response.user)) {

            const formattedData = response.user.map((user, index) => ({

              SNo: index + 1,
              Name: (
                <div className='d-flex align-items-center gap-2'>
                  <span className='icon-badge green'><GoPerson /></span>
                  <div className='d-flex flex-column'>
                    <span>{user.UserName}</span>
                  </div>
                </div>
              ),
              Email: (
                <div className='d-flex align-items-center gap-2'>
                  <span className='d-flex align-items-center'>
                    <span className='icon-badge gray me-2'><AiOutlineMail /></span>
                    {user.Email}
                  </span>
                </div>
              ),
              Number: `+${user.MobileNumber}`,



              Address: (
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

              createdAt: (
                <div className='d-flex align-items-center gap-2'>
                  Date: {user.timestamp.split('T')[0]} <br /><br />
                  Time: {user.timestamp.split('T')[1].split('.')[0]}
                </div>
              ),
              Actions: (
                <div className='d-flex align-items-center gap-4'>
                  <IoEyeOutline size={20} color="white" style={{ cursor: "pointer" }} onClick={() => handleShowCanvas(user)} />
                  <CiEdit size={20} color="white" style={{ cursor: "pointer" }} onClick={() => handleShowCanvas(user)} />
                  <MdDeleteOutline size={20} color="white" style={{ cursor: "pointer" }} onClick={() => handleShowCanvas(user)} />
                </div>
              ),
            }));

            setDataLists(formattedData);
          }

        } else {
          Counder();
        }

      } catch (error) {
        console.error("Search error:", error);
      }
    };

    SearchDatas();
  }, [searchText]);


  const PackageTotal = async () => {
    try {

      const params = {
        url: `${config.ADMIN_URL}packageList`,
        method: "get",
        headers: {
          "Content-Type": "application/json",
        },
      };

      const response = await API(params);
      setTotalPackage(response.length);


    } catch (error) {
      console.log("Error :", error)
    }
  }


  const FundTotal = async () => {
    try {

      const params = {
        url: `${config.ADMIN_URL}Admin`,
        method: "get",
        headers: {
          "Content-Type": "application/json",
        },
      };

      const response = await API(params);
      setTotalFund(response.TotalFund);


    } catch (error) {
      console.log("Error :", error)
    }
  }



  const handleOpenDescModal = (desc) => {
    setSelectedDescription(desc);
    setShowDescModal(true);
  };

  const handleCloseDescModal = () => {
    setShowDescModal(false);
    setSelectedDescription("");
  };



  const Refresh = () => {
    Counder();
    PackageTotal();
    FundTotal()
    setSearchText('');
  }

  const handleClose = () => setcreateuserShow(false);
  const handleShow = () => setcreateuserShow(true);
  const handleCloseCanvas = () => {
    setShowCanvas(false);
    Counder();
  };
  const handleShowCanvas = (user) => {
    setShowCanvas(true);
    setselectData(user);
  };

  const StatsData = [
    { title: 'Total Users', value: totalUser, icon: <MdOutlineGroup /> },
    { title: 'Packages', value: totalPackage, icon: <PiBoundingBoxDuotone /> },
    { title: 'Total UserFund', value: TotalFund, icon: <MdOutlineGroup /> },
  ];

  const columns = [
    { name: "S.No", selector: (row) => row.SNo, sortable: true, width: "120px" },
    { name: "User Name", selector: (row) => row.Name, sortable: true, width: "240px" },
    { name: "Email", selector: (row) => row.Email, width: "320px" },
    { name: "Mobile Number", selector: (row) => row.Number },
    { name: "Address", selector: (row) => row.Address },
    { name: "Created At", selector: (row) => row.createdAt, },
    { name: "Actions", selector: (row) => row.Actions },
  ];

  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      number: "",
      address: '',
      password: '',
    },
    validationSchema:
      yup.object().shape({
        name: Yup.string().required('User name is required'),
        email: Yup.string().email('Invalid email').required('Email is required'),
        number: Yup.string().matches(/^\d+$/, 'Only numbers allowed').min(10, 'Must be at least 10 digits').required('Mobile number is required'),
        address: Yup.string().required('Address is required'),
        password: Yup.string()
          .min(6, 'Password must be at least 6 characters')
          .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
          .required('Password is required'),

      })
    ,
    onSubmit: async (values, { resetForm }) => {

      console.log('values', values)


      try {
        const params = {
          url: `${config.ADMIN_URL}userCreate`,
          method: "POST",
          headers: { "Content-Type": "application/json" },
          data: {
            UserName: values.name,
            Password: values.password,
            Email: values.email,
            MobileNumber: values.number,
            Address: values.address
          }
        };
        const response = await API(params);

        if (response.status == "true") {
          setTimeout(() => {
            toast.success('User Created');
          }, 500);
          Counder();
          resetForm();
          setcreateuserShow(false);
        } else {
          console.log('Enter the else state',)
          //console.log('response', response)
          console.log("response :" ,response.Errormessage)
          setTimeout(() => {
            toast.error(response.Errormessage);
          }, 500);
        }
      }

      catch (error) {
        setTimeout(() => {
          toast.error('User creation failed');
        }, 500);

      }

    }
  });




  return (
    <>



      <Container fluid className={`mt-4 ${styles.dashInSecMain}`}>
        <h1 data-aos="fade-up">User Dashboard</h1>
        <p className={styles.dashInTxt1} data-aos="fade-up">
          Create User Accounts and allocate their Packages
        </p>
      </Container>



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

      <section className={`my-4 ${styles.userfilterSec}`} data-aos="fade-up">
        <Container fluid>
          <Row>
            <Col>
              <Card className="py-2 px-0">
                <Card.Body>
                  <div className="d-flex align-items-center gap-md-4 gap-3 flex-wrap">
                    <div>
                      <InputGroup>
                        <InputGroup.Text className="bg-transparent"><BsSearch className="text-white" /></InputGroup.Text>
                        <FormControl
                          type="text"
                          placeholder="Search Email..."
                          className="bg-transparent text-light custom-placeholder"
                          value={searchText}
                          onChange={(e) => setSearchText(e.target.value)}
                        />
                      </InputGroup>
                    </div>
                    <div>
                      <button className={styles.btnCss} onClick={Refresh}>
                        <IoIosRefresh className={`btn-ico mx-2`} />
                        Reset
                      </button>
                    </div>
                    <button className={`ms-lg-auto ${styles.btnSubmitOff}`} onClick={handleShow}>
                      + New User
                    </button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      <UsersTable columns={columns}
        data={dataLists} />
      <EditPopup handleCloseCanvas={handleCloseCanvas} showCanvas={showCanvas} data={selectData} />

      <Modal size="lg" className={styles.createSealReqModal} show={createusershow} onHide={handleClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>Create New User</Modal.Title>
        </Modal.Header>


        <Form onSubmit={formik.handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-2">
              <Form.Label>User Name</Form.Label>
              <Form.Control
                name="name"
                type="text"
                placeholder="Enter user name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.touched.name && formik.errors.name && (
                <div className="text-danger">{formik.errors.name}</div>
              )}
            </Form.Group>


            <Form.Group className="mb-2">
              <Form.Label>Email</Form.Label>
              <Form.Control
                name="email"
                type="email"
                placeholder="Enter email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.touched.email && formik.errors.email && (
                <div className="text-danger">{formik.errors.email}</div>
              )}
            </Form.Group>


            <Form.Group className="mb-2">
              <Form.Label>Mobile Number</Form.Label>
              <PhoneInput
                country={"us"}
                value={formik.values.number}
                onChange={(value) => formik.setFieldValue("number", value)}
                onBlur={() => formik.setFieldTouched("number", true)}
                inputStyle={{ width: "100%" }}
                placeholder="Enter mobile number"
                containerStyle={{ color: 'red' }}
                buttonStyle={{ color: 'red' }}
                dropdownStyle={{ color: 'black' }}

              />
              {formik.touched.number && formik.errors.number && (
                <div className="text-danger">{formik.errors.number}</div>
              )}
            </Form.Group>


            <Form.Group className="mb-2">
              <Form.Label>Address</Form.Label>
              <Form.Control
                name="address"
                type="text"
                placeholder="Enter address"
                value={formik.values.address}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.touched.address && formik.errors.address && (
                <div className="text-danger">{formik.errors.address}</div>
              )}
            </Form.Group>


            <Form.Group className="mb-2">
              <Form.Label>Password</Form.Label>
              <InputGroup>
                <InputGroup.Text className="pe-0">
                  <VscLockSmall />
                </InputGroup.Text>
                <Form.Control
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="border-start-0 border-end-0"
                />
                <InputGroup.Text
                  className="border-start-0 cursor-pointer"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <IoEye /> : <IoEyeOff />}
                </InputGroup.Text>
              </InputGroup>
              {formik.touched.password && formik.errors.password && (
                <div className="text-danger">{formik.errors.password}</div>
              )}
              <Form.Label>
                <small>User can change this password after login</small>
              </Form.Label>
            </Form.Group>
          </Modal.Body>

          <Modal.Footer>
            <Button className={styles.btnCancel} onClick={handleClose}>
              Cancel
            </Button>
            <Button className={styles.btnSubmit} type="submit">
              Create User
            </Button>
          </Modal.Footer>
        </Form>





      </Modal>

      <Modal show={showDescModal} onHide={handleCloseDescModal} className={styles.createSealReqModal} centered>
        <Modal.Header closeButton>
          <Modal.Title></Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: '#343a40', color: 'white' }}>
          <p>{selectedDescription}</p>
        </Modal.Body>
      </Modal>


    </>
  );
}

export default Users;


