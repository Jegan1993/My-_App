import { Col, Container, Row } from "react-bootstrap";
import styles from "./Portfolio.module.scss";
import DataTable from "react-data-table-component";
import { useEffect, useState } from "react";
import { makeApiRequest } from "../../Config/ApiCall";
import { useTranslation } from "react-i18next";
import CryptoJS from "crypto-js";
function Portfolio() {
  const [datas, setDatas] = useState([]);
  const id = localStorage.getItem("userId");
  const { t } = useTranslation();

  const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

  function decryptData(ciphertext) {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    // console.log('✅ Decrypted data:', decryptedData);
    return decryptedData;
  }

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
        const formatted = allocated.map((item, index) => {
          const amount = parseFloat(item.Amount);
          const expectedReturns = parseFloat(item.ExpectedReturns);
          const actualProfit = parseFloat(item.Profit || 0);
          const expectedProfit = (amount * expectedReturns) / 100;

          const profitStatus = actualProfit >= expectedProfit ? "+" : "-";

          return {
            userId: index + 1,
            packageName: item.PackageName,
            Date: item.StartTime,
            amount,
            expectedReturns,
            profit: expectedProfit,
            status: profitStatus,
            title: "Investment Plan",
            description: item.Description || "",
          };
        });

        setDatas(formatted);
      } else {
        setDatas([]);
      }
    } catch (error) {
      console.error("User package fetch error:", error);
      setDatas([]);
    }
  };

  useEffect(() => {
    getUserPackage();
  }, []);

  const columns = [
    { name: t("sno"), selector: (row) => row.userId, sortable: true },
    {
      name: t("packageName"),
      selector: (row) => row.packageName,
      sortable: true,
    },
    // {
    //   name: "Investment Date & Time",
    //   selector: (row) => row.Date,
    //   sortable: true,
    // },
    {
      name: t("investmentDateTime"),
      selector: (row) => {
        if (!row.Date) {
          return <div style={{ textAlign: "center" }}>-</div>;
        }
        const [date, time] = row.Date.split("T");
        const utc = new Date(row.Date);
        const UTCDate = utc.getUTCDate();
        const UTCMonth = utc.getUTCMonth() + 1; // Months are zero-based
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
        )}:${String(UTCMinutes).padStart(2, "0")}:${String(UTCSeconds).padStart(
          2,
          "0"
        )} ${String(utc.getUTCHours() >= 12 ? "PM" : "AM")}`;
        // const formattedTime = utc.toTimeString().split(" ")[0]; // Get time in HH:MM
        return (
          <div>
            <div>{formattedDate}</div>
            {/* <div>
              {t("time")}: {time}
            </div> */}
          </div>
        );
      },
      width: "240px",
    },
    {
      name: t("fundAllocated"),
      selector: (row) => row.amount,
    },
    {
      name: t("expectedROI"),
      selector: (row) => row.expectedReturns,
    },
    {
      name: t("pl"),
      selector: (row) => "-",
      // selector: (row) => ` ${row.profit} `,
    },
    // {
    //   name: "Latest Updated On",
    //   selector: (row) => ` ${row.profit} `,
    // },
  ];

  const customStyles = {
    tableWrapper: {
      style: {
        overflow: "auto",
      },
    },
    table: {
      style: {
        backgroundColor: "transparent",
      },
    },
    headCells: {
      style: {
        color: "white",
        fontSize: "14px",
        fontWeight: "bold",
        padding: "20px 15px",
        whiteSpace: "nowrap",
        borderBottom: "1px solid rgba(238, 238, 238, 0.07)",
      },
    },
    header: {
      style: {
        minHeight: "60px",
      },
    },
    rows: {
      style: {
        fontSize: "14px",
        backgroundColor: "#21222d",
        transition: "all 0.25s ease-in-out",
        "&:hover": {
          backgroundColor: "#282934",
        },
      },
    },
    headRow: {
      style: {
        backgroundColor: "#282934",
        color: "#fff",
      },
    },
    cells: {
      style: {
        fontSize: "13px",
        color: "white",
        padding: "20px 15px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        borderBottom: "1px solid rgba(238, 238, 238, 0.06)",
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
  };

  return (
    <>
      <section className={`py-4 ${styles.PortfolioPageMain}`}>
        <Container>
          <Row>
            <Col>
              <h1 className="mb-5 text-center" data-aos="fade-up">
                {t("portfolio")}
              </h1>
              <div className={styles.containerMain} data-aos="fade-up">
                <h5 className="mb-4 mt-4">{t("details")}</h5>
                <DataTable
                  customStyles={customStyles}
                  columns={columns}
                  data={datas}
                  pagination
                  fixedHeader
                  fixedHeaderScrollHeight="400px"
                  persistTableHead
                  noDataComponent={<p>{t("norecords")}</p>}
                />
              </div>
            </Col>
          </Row>
          <br />
          <p style={{ textAlign: "center" }}>
            © 2025 AMCT. All rights reserved.
          </p>
        </Container>
      </section>
    </>
  );
}

export default Portfolio;
