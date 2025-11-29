import React, { useEffect, useState } from "react";
import { Container, Row, Col, Nav, Tab, Modal } from "react-bootstrap";
import DataTable from "react-data-table-component";
import styles from "./History.module.scss";
import { IoEye } from "react-icons/io5";
import { makeApiRequest } from "../../Config/ApiCall";
import { useTranslation } from "react-i18next";
import CryptoJS from "crypto-js";
import moment from "moment";
function History() {
  const [activeTab, setActiveTab] = useState("Users");
  const [users, setUsers] = useState([]);
  const [userPackage, setUserPackage] = useState([]);
  const [allocation, setAllocation] = useState([]);
  const [modalContent, setModalContent] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState();

  const id = localStorage.getItem("userId");
  const { t } = useTranslation();

  const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

  function decryptData(ciphertext) {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    // console.log('✅ Decrypted data:', decryptedData);
    return decryptedData;
  }

  const userData = async () => {
    try {
      const FetchData = await makeApiRequest({
        url: `user/getUserDataId/${id}`,
        method: "GET",
      });
      const response = await decryptData(FetchData.encryptedPassword);
      const user = [response.userDataId];
      let idCounter = 1;
      const formattedUsers = user.map((user) => ({
        userId: idCounter++,
        email: user.Email,
        mobile: user.MobileNumber,
        address: user.Address,
        date: user.timestamp,
      }));

      setUsers(formattedUsers);
    } catch (error) {
      console.error("Fetch user data error:", error);
    }
  };

  const getUserPackage = async () => {
    try {
      const FetchData = await makeApiRequest({
        url: `user/getUserDataId/${id}`,
        method: "GET",
      });
      const response = await decryptData(FetchData.encryptedPassword);
      const allocated = response.userDataId.Allocate;
      if (Array.isArray(allocated)) {
        const formatted = allocated.map((item, index) => ({
          packageId: index + 1,
          name: item.PackageName,
          description: item.Description?.[0]?.text || "No description",
          expectedReturns: item.ExpectedReturns,
          Duration: item.Duration,
          riskScore: item.RiskScore,
          StartTime: item.StartTime,
          UpdateDate: item.UpdateDate,
          Descript: item.Description,
        }));

        setUserPackage(formatted);
      } else {
        setUserPackage([]);
      }
    } catch (error) {
      console.error("User package fetch error:", error);
      setUserPackage([]);
    }
  };

  const getUserAllocation = async () => {
    try {
      const FetchData = await makeApiRequest({
        url: `user/getUserDataId/${id}`,
        method: "GET",
      });
      const response = await decryptData(FetchData.encryptedPassword);
      const getdata = response.userDataId;
      const allocated = getdata.Allocate;
      if (Array.isArray(allocated)) {
        const formatted = allocated.map((item, index) => ({
          allocationId: index + 1,
          email: getdata.Email,
          package: item.PackageName || "N/A",
          amount: parseFloat(item.Amount),
          date: item.StartTime,
        }));

        setAllocation(formatted);
      } else {
        setAllocation([]);
      }
    } catch (error) {
      console.error("User allocation fetch error:", error);
      setAllocation([]);
    }
  };

  const handleShowDescription = (description) => {
    if (Array.isArray(description)) {
      setModalContent(description);
    } else {
      setModalContent([{ text: description }]);
    }
    setModalTitle(t("packageDescription"));
    setShowModal(true);
  };

  const handleShowUserAddress = (address) => {
    setModalContent([{ text: address }]);
    setModalTitle("Address");
    setShowModal(true);
  };

  useEffect(() => {
    userData();
    getUserPackage();
    getUserAllocation();
  }, []);

  const tableConfig = {
    Users: {
      columns: [
        {
          name: t("userdetails"),
          selector: (row) => row.userId,
          sortable: true,
        },
        { name: t("email"), selector: (row) => row.email, sortable: true },
        { name: t("mobile"), selector: (row) => row.mobile },
        {
          name: t("address"),
          cell: (row) => (
            <span className={styles.cardText}>
              {row.address && row.address.length > 12 ? (
                <>
                  {row.address.slice(0, 12) + "..."}
                  <IoEye
                    onClick={() =>
                      handleShowUserAddress(row.address || "No address")
                    }
                    style={{
                      marginLeft: "10px",
                      cursor: "pointer",
                      color: "white",
                    }}
                  />
                </>
              ) : (
                row.address || "N/A"
              )}
            </span>
          ),
        },
        // {
        //   name: t("dates"),
        //   selector: (row) => {
        //     const formattedDate =
        //       moment.utc(row.date).format("YYYY-MM-DD hh:mm:ss") +
        //       (moment.utc(row.date).hour() >= 12 ? " AM" : " PM");

        //     return <div>{formattedDate}</div>;
        //   },
        //   sortable: true,
        // },

        //         {
        //   name: t("dates"),
        //   selector: (row) => {
        //     const formattedDate = moment
        //       .utc(row.date)
        //       .format("MMMM Do YYYY, h:mm:ss a") + " (UTC)";

        //     return <div>{formattedDate}</div>;
        //   },
        //   sortable: true,
        // }

        {
          name: t("dates"),
          selector: (row) => {
            const [date, time] = row.date.split("T");
            const utc = new Date(row.date);
            const UTCDate = utc.getUTCDate();
            const UTCMonth = utc.getUTCMonth() + 1; 
            const UTCYear = utc.getUTCFullYear();
            const UTCHours = String(
              utc.getUTCHours() % 12 === 0 ? 12 : utc.getUTCHours() % 12
            ).padStart(2, "0");
            const UTCMinutes = utc.getUTCMinutes();
            const UTCSeconds = utc.getUTCSeconds();
            const formattedDate = `${UTCYear}-${String(UTCMonth).padStart(
              2,
              "0"
            )}-${String(UTCDate).padStart(2, "0")} ${String(UTCHours).padStart(
              2,
              "0"
            )}:${String(UTCMinutes).padStart(2, "0")}:${String(
              UTCSeconds
            ).padStart(2, "0")} ${String(
              utc.getUTCHours() >= 12 ? "AM" : "PM"
            )}`;
            return (
              <>
                <div>{formattedDate}</div>
              </>
            );
          },
          sortable: true,
        },
      ],
      data: users,
    },

    Packages: {
      columns: [
        {
          name: t("sno"),
          selector: (row) => row.packageId,
          sortable: true,
          width: "90px",
        },
        { name: t("packageName"), selector: (row) => row.name },
        {
          name: t("description"),
          cell: (row) => (
            <span className={styles.cardText}>
              {row.description.length > 12 ? (
                <div style={{ whiteSpace: "nowrap" }}>
                  {row.description.slice(0, 12) + "..."}
                  <IoEye
                    onClick={() => handleShowDescription(row.Descript)}
                    style={{
                      marginLeft: "10px",
                      cursor: "pointer",
                      color: "white",
                    }}
                  />
                </div>
              ) : (
                row.description
              )}
            </span>
          ),
        },
        { name: t("expectedReturns"), selector: (row) => row.expectedReturns },
        {
          name: t("duration"),
          selector: (row) => row.Duration,
          width: "100px",
        },
        {
          name: t("riskScore"),
          selector: (row) => row.riskScore,
          width: "120px",
        },
        {
          name: t("createdAt"),
          selector: (row) => {
            const [date, time] = row.StartTime.split("T");
            const utc = new Date(row.StartTime);
            const UTCDate = utc.getUTCDate();
            const UTCMonth = utc.getUTCMonth() + 1;
            const UTCYear = utc.getUTCFullYear();
            const UTCHours = String(
              utc.getUTCHours() % 12 === 0 ? 12 : utc.getUTCHours() % 12
            ).padStart(2, "0");
            const UTCMinutes = utc.getUTCMinutes();
            const UTCSeconds = utc.getUTCSeconds();
            const formattedDate = `${UTCYear}-${String(UTCMonth).padStart(
              2,
              "0"
            )}-${String(UTCDate).padStart(2, "0")} ${String(UTCHours).padStart(
              2,
              "0"
            )}:${String(UTCMinutes).padStart(2, "0")}:${String(
              UTCSeconds
            ).padStart(2, "0")} ${String(
              utc.getUTCHours() >= 12 ? "AM" : "PM"
            )}`;
            return (
              <>
                <div>{formattedDate}</div>
              </>
            );
          },
          width: "200px",
        },
        {
          name: t("updateAt"),
          selector: (row) => {
            if (!row.UpdateDate)
              return <div style={{ textAlign: "center" }}>-</div>;
            const [date, time] = row.UpdateDate.split("T");

            const utc = new Date(row.UpdateDate);
            const UTCDate = utc.getUTCDate();
            const UTCMonth = utc.getUTCMonth() + 1;
            const UTCYear = utc.getUTCFullYear();
            const UTCHours = String(
              utc.getUTCHours() % 12 === 0 ? 12 : utc.getUTCHours() % 12
            ).padStart(2, "0");
            const UTCMinutes = utc.getUTCMinutes();
            const UTCSeconds = utc.getUTCSeconds();
            const formattedDate = `${UTCYear}-${String(UTCMonth).padStart(
              2,
              "0"
            )}-${String(UTCDate).padStart(2, "0")} ${String(UTCHours).padStart(
              2,
              "0"
            )}:${String(UTCMinutes).padStart(2, "0")}:${String(
              UTCSeconds
            ).padStart(2, "0")} ${String(
              utc.getUTCHours() >= 12 ? "AM" : "PM"
            )}`;
            return (
              <>
                <div>{formattedDate}</div>
              </>
            );
          },
          width: "200px",
        },
      ],
      data: userPackage,
    },

    Allocations: {
      columns: [
        { name: t("sno"), selector: (row) => row.allocationId, sortable: true },
        { name: t("email"), selector: (row) => row.email },
        { name: t("package"), selector: (row) => row.package },
        { name: t("amount"), selector: (row) => row.amount },
        {
          name: t("dates"),
          selector: (row) => {
            if (!row.date) return <div style={{ textAlign: "center" }}>-</div>;
            // const [date, time] = row.date.split("T");
            const utc = new Date(row.date);
            const UTCDate = utc.getUTCDate();
            const UTCMonth = utc.getUTCMonth() + 1;
            const UTCYear = utc.getUTCFullYear();
            const UTCHours = String(
              utc.getUTCHours() % 12 === 0 ? 12 : utc.getUTCHours() % 12
            ).padStart(2, "0");
            const UTCMinutes = utc.getUTCMinutes();
            const UTCSeconds = utc.getUTCSeconds();
            const formattedDate = `${UTCYear}-${String(UTCMonth).padStart(
              2,
              "0"
            )}-${String(UTCDate).padStart(2, "0")} ${String(UTCHours).padStart(
              2,
              "0"
            )}:${String(UTCMinutes).padStart(2, "0")}:${String(
              UTCSeconds
            ).padStart(2, "0")} ${String(utc.getHours() >= 12 ? "AM" : "PM")}`;
            return (
              <>
                <div>{formattedDate}</div>
              </>
            );
          },
        },
      ],
      data: allocation,
    },
  };
  const customStyles = {
    headCells: {
      style: {
        color: "white",
        fontSize: "14px",
        fontWeight: "bold",
        padding: "20px 15px",
      },
    },
    rows: {
      style: {
        backgroundColor: "#21222d",
        color: "white",
      },
    },
    headRow: {
      style: {
        backgroundColor: "#282934",
      },
    },
    cells: {
      style: {
        color: "white",
        padding: "20px 15px",
      },
    },
    pagination: {
      style: {
        backgroundColor: "transparent",
        color: "white",
      },
    },
    noData: {
      style: {
        backgroundColor: "transparent",
        color: "white",
        padding: "20px 15px",
      },
    },
    noData: {
      style: {
        backgroundColor: "#21222d",
        color: "#FFF",
        padding: "20px",
        fontSize: "16px",
        textAlign: "center",
      },
    },
  };
  return (
    <>
      <section className={`py-4 ${styles.HistoryPageMain}`}>
        <Container>
          <Row>
            <Col>
              <h1 className="mb-5 text-center">{t("history")}</h1>
              <Tab.Container
                activeKey={activeTab}
                onSelect={(key) => setActiveTab(key)}
              >
                <Nav className={styles.btnVarient + " mb-4"}>
                  <Nav.Item>
                    <Nav.Link eventKey="Users">{t("users")}</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="Packages">{t("package")}</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="Allocations">
                      {t("allocations")}
                    </Nav.Link>
                  </Nav.Item>
                </Nav>
              </Tab.Container>

              <DataTable
                key={activeTab}
                customStyles={customStyles}
                columns={tableConfig[activeTab].columns}
                data={tableConfig[activeTab].data}
                pagination
                fixedHeader
                fixedHeaderScrollHeight="400px"
                persistTableHead
                noDataComponent={<p>{t("norecords")}</p>}
              />
            </Col>
          </Row>
        </Container>
        <p className="mt-5" style={{ textAlign: "center" }}>
          © 2025 AMCT. All rights reserved.
        </p>
      </section>
      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        centered
        className={styles.popUpModal}
      >
        <Modal.Header closeButton>
          <Modal.Title>{modalTitle}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modalTitle === "Address" ? (
            <p>{modalContent[0]?.text || "N/A"}</p>
          ) : (
            modalContent.map((item, index) => (
              <div key={index} className="mb-3">
                <p>
                  <strong>{t("description", { index: index + 1 })}</strong>:{" "}
                  {item.text}
                </p>
                {item.link && (
                  <p className="d-flex align-items-center">
                    <strong>Link:</strong>{" "}
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "#0d6efd", wordBreak: "break-all" }}
                    >
                      {item.link}
                    </a>
                  </p>
                )}
                {index < modalContent.length - 1 && <hr />}
              </div>
            ))
          )}
        </Modal.Body>
      </Modal>
    </>
  );
}

export default History;
