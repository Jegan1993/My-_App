import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Modal, Button } from "react-bootstrap";
import styles from "./Dashboard.module.scss";
import { makeApiRequest } from "../../Config/ApiCall";
import { IoEye } from "react-icons/io5";
import BannerImg from "../../assets/images/dashBanner.png";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { useTranslation } from "react-i18next";
import InvestmentPlans from "../../components/InvestmentPlans/InvestmentPlans";
import MyPackages from "../../components/MyPackages/MyPackages";
import CryptoJS from "crypto-js";
function Dashboard() {
  const [allPackages, setAllPackages] = useState([]);
  const [userPackages, setUserPackages] = useState([]);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState([]);
  const { t } = useTranslation();

  const id = localStorage.getItem("userId");

  const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

  function decryptData(ciphertext) {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    // console.log('✅ Decrypted data:', decryptedData);
    return decryptedData;
  }

  const getAllPackages = async () => {
    try {
      const FetchData = await makeApiRequest({
        url: `admin/packageList`,
        method: "GET",
      });
      const response = await decryptData(FetchData.encryptedPassword);
      if (response && Array.isArray(response.package)) {
        setAllPackages(response.package);
      }
    } catch (error) {
      console.error("Fetch all package error:", error);
    }
  };

  const getUserPackage = async () => {
    try {
      const FetchData = await makeApiRequest({
        url: `user/getUserDataId/${id}`,
        method: "GET",
      });
      const response = await decryptData(FetchData.encryptedPassword);
      const getdata = response.userDataId;
      const allocated = getdata.Allocate;

      if (Array.isArray(allocated)) {
        const formatted = allocated.map((item) => ({
          packageId: item._id,
          packageName: item.PackageName,
          description: item.Description?.[0]?.text || "N/A",
          expectedReturns: item.ExpectedReturns,
          riskScore: item.RiskScore,
          totalProfit: item.Profit || "0",
          Duration: item.Duration,
          descrip: item.Description,
        }));

        setUserPackages(formatted);
      } else {
        setUserPackages([]);
      }
    } catch (error) {
      console.error("User package fetch error:", error);
      setUserPackages([]);
    }
  };

  const userData = async () => {
    try {
      const params = {
        url: "user/getUserData",
        method: "GET",
      };
      const FetchData = await makeApiRequest(params);

      const response = await decryptData(FetchData.encryptedPassword);

      if (response.status && Array.isArray(response.getData)) {
        const formattedUsers = response.getData.map((item) => ({
          profit: item.Profit,
        }));

        setUsers(formattedUsers);
      }
    } catch (error) {
      console.error("Fetch user data error:", error);
    }
  };

  useEffect(() => {
    userData();
    getAllPackages();
    getUserPackage();
  }, []);

  const handleShowDescription = (description) => {
    setModalContent(description);
    setShowModal(true);
  };

  return (
    <>
      <section className={`py-5 ${styles.HomeMainNw}`}>
        <Container>
          <Row className={styles.HomeMainNwrow}>
            <Col lg={6}>
              <h1>
                {t("homeTitle")}
                <br />
                {t("homeTitle1")}
              </h1>
            </Col>
          </Row>
        </Container>
      </section>

      <InvestmentPlans />

      <MyPackages userPackages={userPackages} />
      <p style={{ textAlign: "center" }}>© 2025 . {t("rightsReserved")}</p>
    </>
  );
}

export default Dashboard;
