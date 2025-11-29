import styles from "./BecomeanInvestor.module.scss";
import { Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import HomeFooter from "../../components/HomeFooter/HomeFooter";
import HomeNavbar from "../../components/Navbar/Navbar";
import { useFormik } from "formik";
import * as yup from "yup";
import { makeApiRequest } from "../../Config/ApiCall";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "react-phone-input-2/lib/style.css";
import PhoneInput from "react-phone-input-2";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import dialCodeToIso from "../../../dialCodeToIso.json";
import CryptoJS from "crypto-js";

function BecomeanInvestor() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const germanRegex = /^\+49(15|16|17)\d{7,9}$/;

  const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

  // ✅ Encrypt Function
  const encryptData = (data) => {
    const ciphertext = CryptoJS.AES.encrypt(
      JSON.stringify(data),
      SECRET_KEY
    ).toString();

    return ciphertext;
  };

  // ✅ Decrypt Function
  function decryptData(ciphertext) {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    return decryptedData;
  }

  const formik = useFormik({
    initialValues: {
      Name: "",
      Mail: "",
      MobileNumber: "",
      CountryCode: "",
      Address: "",
    },

    validationSchema: yup.object().shape({
      Name: yup
        .string()
        .required("Name is required")
        .matches(
          /^[A-Za-z\s]+$/,
          "Name cannot contain numbers or special characters"
        ),
      Mail: yup
        .string()
        .required("Email is required")
        .matches(
          /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|in)$/,
          "Only .com or .in email addresses are allowed"
        ),
      CountryCode: yup.string().required("Country code is required"),
      MobileNumber: yup
        .string()
        .required("Mobile number is required")
        .test(
          "is-valid-phone",
          "Invalid phone number for selected country",
          function (value) {
            const { CountryCode } = this.parent;
            if (!value || !CountryCode) return false;

            try {
              const fullNumber = value.startsWith("+") ? value : `+${value}`;

              if (CountryCode.toUpperCase() === "DE") {
                return germanRegex.test(fullNumber);
              }

              const phoneNumber = parsePhoneNumberFromString(fullNumber);
              if (!phoneNumber) return false;
              if (phoneNumber.country !== CountryCode.toUpperCase()) {
                return false;
              }
              return phoneNumber.isValid();
            } catch {
              return false;
            }
          }
        ),
      Address: yup.string().required("Address is required"),
    }),

    onSubmit: async (values, { resetForm }) => {
      try {
        const encryptedPayload = encryptData(values);
        const params = {
          url: "user/userInvestor",
          method: "POST",
          data: { data: encryptedPayload },
        };

        const FetchData = await makeApiRequest(params);

        const response = FetchData.data
          ? decryptData(FetchData.data)
          : FetchData;

        if (response.status) {
          toast.success(response.message);
          navigate("/");
          resetForm();
        } else {
          toast.warning(response.message);
        }
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
  });

  return (
    <>
      <HomeNavbar />

      <section className={`py-5 ${styles.InvestorPageMain}`}>
        <Container>
          <h2 className="text-center">{t("home2")}</h2>
          <Row className="g-4 justify-content-center">
            <Col lg={7}>
              <Card className={styles.card}>
                <Card.Body>
                  <Form onSubmit={formik.handleSubmit}>
                    {/* Name */}
                    <Form.Group className="mb-2">
                      <Form.Label>{t("name")}</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder={t("enterName")}
                        name="Name"
                        value={formik.values.Name}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isInvalid={formik.touched.Name && !!formik.errors.Name}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formik.errors.Name}
                      </Form.Control.Feedback>
                    </Form.Group>

                    {/* Email */}
                    <Form.Group className="mb-2">
                      <Form.Label>{t("mail")}</Form.Label>
                      <Form.Control
                        type="email"
                        placeholder={t("enterEmail")}
                        name="Mail"
                        value={formik.values.Mail}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isInvalid={formik.touched.Mail && !!formik.errors.Mail}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formik.errors.Mail}
                      </Form.Control.Feedback>
                    </Form.Group>

                    {/* Mobile */}
                    <Form.Group className="mb-2">
                      <Form.Label style={{ color: "white" }}>
                        {t("mobileNumber")}
                      </Form.Label>
                      <PhoneInput
                        country={"de"}
                        value={formik.values.MobileNumber}
                        onChange={(phone, country) => {
                          formik.setFieldValue("MobileNumber", phone);

                          formik.setFieldValue(
                            "CountryCode",
                            country.countryCode.toUpperCase()
                          );

                          if (!formik.touched.MobileNumber) {
                            formik.setFieldTouched("MobileNumber", true, false);
                          }
                          setTimeout(() => {
                            formik.validateField("MobileNumber");
                          }, 0);
                        }}
                        onBlur={() => {
                          formik.setFieldTouched("MobileNumber", true, true);
                          formik.validateField("MobileNumber");
                        }}
                        inputProps={{
                          name: "MobileNumber",
                        }}
                      />

                      {formik.touched.MobileNumber &&
                        formik.errors.MobileNumber && (
                          <div className="text-danger">
                            {formik.errors.MobileNumber}
                          </div>
                        )}
                    </Form.Group>

                    {/* Address */}
                    <Form.Group className="mb-2">
                      <Form.Label>{t("address")}</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        placeholder={t("enterAddress")}
                        name="Address"
                        value={formik.values.Address}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isInvalid={
                          formik.touched.Address && !!formik.errors.Address
                        }
                      />
                      <Form.Control.Feedback type="invalid">
                        {formik.errors.Address}
                      </Form.Control.Feedback>
                    </Form.Group>

                    {/* Submit */}
                    <div className="d-flex justify-content-end gap-3 mt-5">
                      <Button className={styles.btnSubmit} type="submit">
                        {t("submit")}
                      </Button>
                    </div>
                  </Form>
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

export default BecomeanInvestor;
