import React, { useEffect, useState } from "react";
import { Button, Card, Col, Container, FormControl, InputGroup, Row, Form, Modal, } from "react-bootstrap";
import { MdOutlineGroup } from "react-icons/md";
import { PiBoundingBoxDuotone } from "react-icons/pi";
import { IoIosRefresh } from "react-icons/io";
import { BsSearch } from "react-icons/bs";
import styles from "./Package.module.scss";
import UsersTable from "../../components/Table/Table";
import { CiBank, CiEdit, CiTrash } from "react-icons/ci";
import { MdDeleteOutline } from "react-icons/md";
import EditPopup from "./components/EditPopup";
import { LuPackage } from "react-icons/lu";
import API from "../../ConfigFiles/Methods";
import { toast } from "react-toastify";
import { Formik, Field, Form as FormikForm, ErrorMessage, FieldArray, } from "formik";
import * as Yup from "yup";
import config from "../../ConfigFiles/Urls";
import { FaEye, FaTrash } from "react-icons/fa";
import { TiPlus } from "react-icons/ti";

function Package() {
  const [createusershow, setcreateuserShow] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [showCanvas, setShowCanvas] = useState(false);
  const [extraFields, setExtraFields] = useState([]);
  const [dataLists, setDataLists] = useState([]);
  const [totalUser, settotalUser] = useState();
  const [selectPackage, setSelectPackage] = useState();
  const [PackageName, setPackageName] = useState([]);
  const [totalPackage, setTotalPackage] = useState();
  const [totalFund, setTotalFund] = useState();
  const [showDescModal, setShowDescModal] = useState(false);
  const [selectedDescription, setSelectedDescription] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [action, setAction] = useState("edit");

  useEffect(() => {
    counder();
    Package();
    FundTotal();
    PackageTotal();
    UserTotal();
  }, []);

  const counder = async () => {
    try {
      const params = {
        url: `${config.ADMIN_URL}packageList`,
        method: "get",
        headers: {
          "Content-Type": "application/json",
        },
      };
      const response = await API(params);
      console.log("CreatedAt :", response.package);
      if (response && Array.isArray(response.package)) {
        let number = 1;
        const formattedData = response.package.map((user) => ({
          SNo: number++,
          Name: (
            <div className="d-flex align-items-center gap-2">
              <span className="icon-badge gray">
                <LuPackage />
              </span>
              <div className="d-flex flex-column">
                <span>{user.PackageName}</span>
              </div>
            </div>
          ),
          Fields: <div className="status-badge red">{user.RiskScore}</div>,

          Description: (
            <div className="d-flex align-items-center gap-2">
              <div
                className="d-flex align-items-center"
                style={{ lineHeight: "1" }}
              >
                <span>
                  {user.Description[0]?.text?.slice(0, 15)}
                  {user.Description[0]?.text?.length > 15 && "..."}
                </span>
              </div>

              {user.Description.length > 0 && (
                <div className="d-flex align-items-center">
                  <Button
                    variant="link"
                    className="p-0 m-0 text-decoration-none text-white"
                    style={{ display: "flex", alignItems: "center" }}
                    onClick={() => handleOpenDescModal(user.Description)}
                  >
                    <FaEye size={16} style={{ verticalAlign: "middle" }} />
                  </Button>
                </div>
              )}
            </div>
          ),
          Returns: <>{user.ExpectedReturns}</>,

          createdAt: (
            <div className="d-flex align-items-center">
              Date: {user.timestamp.split("T")[0]} <br />
              <br />
              Time: {user.timestamp.split("T")[1]}
            </div>
          ),

          UpdatedAt: (
            <div className="d-flex align-items-center gap-2">
              {user.UpdatedAt ? (
                <>
                  Date: {user.UpdatedAt.split("T")[0]} <br />
                  <br />
                  Time: {user.UpdatedAt.split("T")[1]}
                </>
              ) : (
                "--"
              )}
            </div>
          ),

          Actions: (
            <div className="d-flex align-items-center gap-4">
              <div>
                <CiEdit
                  size={20}
                  color="white"
                  style={{ cursor: "pointer" }}
                  onClick={() => handleShowCanvas(user)}
                />
              </div>
              <div>
                <MdDeleteOutline
                  size={20}
                  color="white"
                  style={{ cursor: "pointer" }}
                  onClick={() => handleShowCanvas(user)}
                />
              </div>
            </div>
          ),
        }));
        setDataLists(formattedData);
      }
    } catch (error) {
      console.log("ErrorMessage :", error);
    }
  };

  useEffect(() => {

    if (searchText !== "") {
      setSelectedRole("")
      const SearchData = async () => {
        try {
          const params = {
            url: `${config.ADMIN_URL}SearchPackage?q=${searchText}`,
            method: "get",
            headers: {
              "Content-Type": "application/json",
            },
          };
          const response = await API(params);
          if (response && Array.isArray(response.user)) {
            let number = 1;
            const formattedData = response.user.map((user) => ({
              SNo: number++,
              Name: (
                <div className="d-flex align-items-center gap-2">
                  <span className="icon-badge gray">
                    <LuPackage />
                  </span>
                  <div className="d-flex flex-column">
                    <span>{user.PackageName}</span>
                  </div>
                </div>
              ),
              Fields: <div className="status-badge red">{user.RiskScore}</div>,


              Description: (
                <div className="d-flex align-items-center gap-2">
                  <div
                    className="d-flex align-items-center"
                    style={{ lineHeight: "1" }}
                  >
                    <span>
                      {user.Description[0].text.slice(0, 15)}
                      {user.Description.length > 15 && "..."}
                    </span>
                  </div>

                  {user.Description.length > 15 && (
                    <div className="d-flex align-items-center">
                      <Button
                        variant="link"
                        className="p-0 m-0 text-decoration-none text-white"
                        style={{ display: "flex", alignItems: "center" }}
                        onClick={() =>
                          handleOpenDescModal(user.Description[0].text)
                        }
                      >
                        <FaEye size={16} style={{ verticalAlign: "middle" }} />
                      </Button>
                    </div>
                  )}
                </div>
              ),
              Returns: <>{user.ExpectedReturns}</>,
              createdAt: (
                <div className="d-flex align-items-center">
                  Date: {user.timestamp.split("T")[0]} <br />
                  <br />
                  Time: {user.timestamp.split("T")[1]}
                </div>
              ),

              UpdatedAt: (
                <div className="d-flex align-items-center gap-2">
                  {user.UpdatedAt ? (
                    <>
                      Date: {user.UpdatedAt.split("T")[0]} <br />
                      <br />
                      Time: {user.UpdatedAt.split("T")[1]}
                    </>
                  ) : (
                    "--"
                  )}
                </div>
              ),


              Actions: (
                <div className="d-flex align-items-center gap-4">
                  <div>
                    <CiEdit
                      size={20}
                      color="white"
                      style={{ cursor: "pointer" }}
                      onClick={() => handleShowCanvas(user, "edit")}
                    />
                  </div>
                  <div>
                    <MdDeleteOutline
                      size={20}
                      color="white"
                      style={{ cursor: "pointer" }}
                      onClick={() => handleShowCanvas(user, "delete")}
                    />
                  </div>
                </div>
              ),
            }));
            setDataLists(formattedData);
          }
        } catch (error) {
          console.error("Error fetching user count:", error);
        }
      };

      SearchData();
    }


  }, [searchText]);

  const Package = async () => {
    try {
      const params = {
        url: `${config.ADMIN_URL}PackageNameList`,
        method: "get",
        headers: {
          "Content-Type": "application/json",
        },
      };

      const response = await API(params);

      setPackageName(response.package);
    } catch (error) {
      console.log("ErrorMessage :", error);
    }
  };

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
      console.log("Error :", error);
    }
  };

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
      console.log("Error :", error);
    }
  };

  const UserTotal = async () => {
    try {
      const params = {
        url: `${config.ADMIN_URL}UserCount`,
        method: "get",
        headers: {
          "Content-Type": "application/json",
        },
      };

      const response = await API(params);
      settotalUser(response.users.length);
    } catch (error) {
      console.log("errorMessage :", error);
    }
  };

  const handleOpenDescModal = (descArray) => {
    setSelectedDescription(descArray);
    setShowDescModal(true);
  };

  const handleCloseDescModal = () => {
    setShowDescModal(false);
    setSelectedDescription([]);
  };

  const handleAddField = () => {
    setExtraFields([...extraFields, { id: Date.now(), value: "" }]);
  };

  const handleDeleteField = (id) => {
    setExtraFields(extraFields.filter((field) => field.id !== id));
  };

  const Refresh = () => {
    setSearchText("");
    setSelectedRole("");
    counder();
  };

  const handleRoleChange = async (e) => {
    setSelectedRole(e.target.value);
    setSearchText("")

    try {

      const params = {
        url: `${config.ADMIN_URL}packgeRole`,
        method: "post",
        headers: {
          "Content-Type": "application/json",
        },
        data: {
          PackageName: e.target.value,
        },
      };
      const response = await API(params);
      if (response && Array.isArray(response.PackAge)) {
        let number = 1;
        const formattedData = response.PackAge.map((user) => ({
          SNo: number++,
          Name: (
            <div className="d-flex align-items-center gap-2">
              <span className="icon-badge gray">
                <LuPackage />
              </span>
              <div className="d-flex flex-column">
                <span>{user.PackageName}</span>
              </div>
            </div>
          ),
          Fields: <div className="status-badge red">{user.RiskScore}</div>,
          Description: (
            <div className="d-flex align-items-center gap-2">
              <div
                className="d-flex align-items-center"
                style={{ lineHeight: "1" }}
              >
                <span>
                  {user.Description[0]?.text?.slice(0, 15)}
                  {user.Description[0]?.text?.length > 15 && "..."}
                </span>
              </div>

              {user.Description.length > 0 && (
                <div className="d-flex align-items-center">
                  <Button
                    variant="link"
                    className="p-0 m-0 text-decoration-none text-white"
                    style={{ display: "flex", alignItems: "center" }}
                    onClick={() => handleOpenDescModal(user.Description)}
                  >
                    <FaEye size={16} style={{ verticalAlign: "middle" }} />
                  </Button>
                </div>
              )}
            </div>
          ),

          Returns: <>{user.ExpectedReturns}</>,
          createdAt: (
            <div className="d-flex align-items-center gap-2">
              {user.timestamp}
            </div>
          ),
          Actions: (
            <div className="d-flex align-items-center gap-4">
              <div>
                <CiEdit
                  size={20}
                  color="white"
                  style={{ cursor: "pointer" }}
                  onClick={() => handleShowCanvas(user)}
                />
              </div>
              <div>
                <MdDeleteOutline
                  size={20}
                  color="white"
                  style={{ cursor: "pointer" }}
                  onClick={() => handleShowCanvas(user)}
                />
              </div>
            </div>
          ),
        }));
        setDataLists(formattedData);
      }
    } catch (error) {
      console.error("Error fetching user count:", error);
    }
  };

  const handleClose = () => {
    setcreateuserShow(false);
    counder();
  };
  const handleShow = () => setcreateuserShow(true);

  const StatsData = [
    {
      title: "Total Users",
      value: totalUser,
      icon: <MdOutlineGroup />,
    },
    {
      title: "Packages",
      value: totalPackage,
      icon: <PiBoundingBoxDuotone />,
    },
    {
      title: "Total Fund",
      value: totalFund,
      icon: <MdOutlineGroup />,
    },
  ];

  const columns = [
    {
      name: "S.No",
      selector: (row) => row.SNo,
      sortable: true,
      width: "120px",
    },
    {
      name: "Package Name",
      selector: (row) => row.Name,
      sortable: true,
      width: "280px",
    },
    {
      name: "Risk Score",
      selector: (row) => row.Fields,
    },
    {
      name: "Description",
      selector: (row) => row.Description,
    },
    {
      name: "Expected Returns (%)",
      selector: (row) => row.Returns,
    },
    {
      name: "Created At",
      selector: (row) => row.createdAt,
      sortable: true,
    },

    {
      name: "Updated At",
      selector: (row) => row.UpdatedAt,
    },

    {
      name: "Actions",
      selector: (row) => row.Actions,
    },
  ];

  let data = dataLists;

  const handleShowCanvas = (user, actionType) => {
    setSelectedUser(user);
    setAction(actionType);
    setShowCanvas(true);
  };
  const handleCloseCanvas = () => {
    setShowCanvas(false);
    setSelectedUser(null);
    PackageTotal()
    counder();

  };

  return (
    <>
      <Container fluid className={`mt-4 ${styles.dashInSecMain}`}>
        <h1 data-aos="fade-up">Package</h1>
      </Container>

      <Container fluid className={`my-4 ${styles.dashChartSec}`}>
        <Row xs={1} md={2} lg={4} className="g-4">
          {StatsData.map((stat, index) => (
            <Col key={index}>
              <Card data-aos="fade-up">
                <Card.Body>
                  <Card.Text>{stat.title}</Card.Text>
                  <Card.Title>
                    {stat.icon} {stat.value} {stat?.secondicon}
                  </Card.Title>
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
                        <InputGroup.Text className="bg-transparent">
                          <BsSearch className="text-white" />
                        </InputGroup.Text>
                        <FormControl
                          type="text"
                          placeholder="Search Package..."
                          className="bg-transparent text-light custom-placeholder"
                          value={searchText}
                          onChange={(e) => setSearchText(e.target.value)}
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
                          <option key={pkg._id} value={pkg.PackageName}>
                            {pkg.PackageName}
                          </option>
                        ))}
                      </Form.Select>
                    </div>
                    <div>
                      <button className={styles.btnCss} onClick={Refresh}>
                        <IoIosRefresh className={`btn-ico mx-2`} />
                        Reset
                      </button>
                    </div>
                    <button
                      className={`ms-lg-auto ${styles.btnSubmitOff}`}
                      onClick={handleShow}
                    >
                      + Create Package
                    </button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      <UsersTable columns={columns} data={data} PackageTotal={PackageTotal} />

      <EditPopup
        show={showCanvas}
        handleClose={handleCloseCanvas}
        data={selectedUser}
        action={action}
      />
      <Modal
        size="lg"
        className={styles.createSealReqModal}
        show={createusershow}
        onHide={handleClose}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Create New Package</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Formik
            initialValues={{
              name: "",
              riskScore: "",
              description: [{ text: "", link: "" }],
              returns: "",
              PackDuration: "",
              Amount: "",
            }}
            validationSchema={Yup.object({
              name: Yup.string().required("Package name is required"),
              riskScore: Yup.string().required("Risk score is required"),
              description: Yup.array().of(
                Yup.object().shape({
                  text: Yup.string().required("Description is required"),
                  link: Yup.string()
                    .url("Invalid URL")
                    .required("Link is required"),
                })
              ),
              returns: Yup.number()
                .typeError("Expected returns must be a number")
                .required("Expected returns are required")
                .min(0, "Returns must be non-negative"),
              PackDuration: Yup.string().required("Pack Duration is required"),
              Amount: Yup.string().required("Amount is required"),
            })}
            onSubmit={async (values, { resetForm }) => {
              try {
                const params = {
                  url: `${config.ADMIN_URL}package`,
                  method: "post",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  data: {
                    PackageName: values.name,
                    RiskScore: values.riskScore,
                    Description: values.description,
                    ExpectedReturns: values.returns,
                    PackDuration: values.PackDuration,
                    Amount: values.Amount,
                  },
                };
                const response = await API(params);

                if (response.status) {
                  setTimeout(() => {
                    toast.success("Package Created");
                  }, 500);

                  resetForm();
                  counder();
                  Package();
                  PackageTotal();
                  setcreateuserShow(false);
                } else {
                  setTimeout(() => {
                    toast.error(response.ErrorMessage);
                  }, 500);

                }
              } catch (error) {
                setTimeout(() => {
                  toast.error("Package Create Failed");
                }, 500);

              }
            }}
          >
            {({ handleSubmit, values }) => (
              <FormikForm onSubmit={handleSubmit}>
                <Form.Group className="mb-2">
                  <Form.Label>Package Name</Form.Label>
                  <Field
                    name="name"
                    className="form-control"
                    placeholder="Enter package name"
                  />
                  <ErrorMessage
                    name="name"
                    component="div"
                    className="text-danger form-label"
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label>Risk Score</Form.Label>
                  <Field as="select" name="riskScore" className="form-select">
                    <option value="">-- Select Risk Score --</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </Field>
                  <ErrorMessage
                    name="riskScore"
                    component="div"
                    className="text-danger form-label"
                  />
                </Form.Group>
                <FieldArray name="description">
                  {({ push, remove }) => (
                    <div>
                      <Form.Label>Description & Link</Form.Label>
                      {values.description.map((item, index) => (
                        <div key={index} className="row mb-2 align-items-start">
                          <div className="col-md-6">
                            <Field
                              as="textarea"
                              name={`description[${index}].text`}
                              className="form-control"
                              placeholder={`Enter description ${index + 1}`}
                              rows={2}
                            />
                            <ErrorMessage
                              name={`description[${index}].text`}
                              component="div"
                              className="text-danger form-label"
                            />
                          </div>
                          <div className="col-md-4">
                            <Field
                              type="text"
                              name={`description[${index}].link`}
                              className="form-control"
                              placeholder="Enter link"
                            />
                            <ErrorMessage
                              name={`description[${index}].link`}
                              component="div"
                              className="text-danger form-label"
                            />
                          </div>
                          <div className="col-md-1 d-flex gap-1 mt-1">
                            {index === values.description.length - 1 && (
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => push({ text: "", link: "" })}
                              >
                                <TiPlus style={{ verticalAlign: "middle" }} />
                              </Button>
                            )}
                            {index > 0 && (
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => remove(index)}
                              >
                                <FaTrash style={{ verticalAlign: "middle" }} />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </FieldArray>

                <Form.Group className="mb-2">
                  <Form.Label>Expected Returns (%)</Form.Label>
                  <Field
                    name="returns"
                    type="number"
                    className="form-control"
                    placeholder="Enter returns"
                  />
                  <ErrorMessage
                    name="returns"
                    component="div"
                    className="text-danger form-label"
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label>Pack Duration</Form.Label>
                  <Field
                    name="PackDuration"
                    type="number"
                    className="form-control"
                    placeholder="Enter duration in year"
                  />
                  <ErrorMessage
                    name="PackDuration"
                    component="div"
                    className="text-danger form-label"
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label>Amount</Form.Label>
                  <Field
                    name="Amount"
                    type="number"
                    className="form-control"
                    placeholder="Enter Amount"
                  />
                  <ErrorMessage
                    name="Amount"
                    component="div"
                    className="text-danger form-label"
                  />
                </Form.Group>

                <Modal.Footer>
                  <Button
                    variant="secondary"
                    className={styles.btnCancel}
                    onClick={handleClose}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className={styles.btnSubmit}>
                    Create Package
                  </Button>
                </Modal.Footer>
              </FormikForm>
            )}
          </Formik>
        </Modal.Body>
      </Modal>

      <Modal
        show={showDescModal}
        onHide={handleCloseDescModal}
        className={styles.createSealReqModal}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Package Description</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedDescription.map((item, index) => (
            <div key={index} className="mb-3">
              <p style={{ marginBottom: 4 }}>
                <strong>Description {index + 1}:</strong> {item.text}
              </p>
              <p className="d-flex align-items-start gap-2">
                <strong>Link:</strong>{" "}
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#0d6efd",wordBreak: "break-all" }}
                >
                  {item.link}
                </a>
              </p>
              {index < selectedDescription.length - 1 && <hr />}
            </div>
          ))}
        </Modal.Body>
      </Modal>
    </>
  );
}

export default Package;