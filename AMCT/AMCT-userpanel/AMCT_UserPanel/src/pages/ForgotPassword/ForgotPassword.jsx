import React, { useState } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { LazyLoadImage } from "react-lazy-load-image-component";
import Logo from "@/assets/images/logo-w.png";
import { Form, InputGroup } from "react-bootstrap";
import { MdPerson } from "react-icons/md";
import styles from "./ForgotPassword.module.scss";
import * as yup from "yup";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { makeApiRequest } from "../../Config/ApiCall";
import { useFormik } from "formik";
import CryptoJS from "crypto-js";
function ForgotPassword() {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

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
      Email: "",
    },
    validationSchema: yup.object().shape({
      Email: yup
        .string()
        .email("Invalid Email")
        .matches(
          /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|in)$/,
          "Invalid Email Address"
        )
        .required("Enter Your Email"),
    }),
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        const payload = {
          Email: values.Email,
        };
        const encryptedPayload = encryptData(payload);
        const params = {
          url: "user/forgotPassword",
          method: "POST",
          data: {
            data: encryptedPayload,
          },
        };

        const FetchData = await makeApiRequest(params);

        let response;
        if (FetchData.data) {
          response = decryptData(FetchData.data);
        } else {
          response = FetchData;
        }

        if (response.status) {
          toast.success(response.message);
          setTimeout(() => {
            localStorage.setItem("loginEmail", values.Email);
            navigate("/");
          }, 1000);
        } else {
          toast.warn(response.message);
        }
      } catch (error) {
        toast.warn("Password reset failed. Please try again.");
      } finally {
        setTimeout(() => {
          setIsLoading(false);
        }, 1000);
      }
    },
  });

  return (
    <div className={styles.forgotPageMain}>
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} md={5}>
            <Link to={"/"}>
              <LazyLoadImage
                alt={Logo}
                src={Logo}
                data-aos="fade"
                className={styles.logoImage}
              />
            </Link>
            <div className={styles.forgotCard} data-aos="fade-up">
              <h5 className="text-center mb-2">Forgot Password</h5>
              <p className="text-start mb-2 fs-14">
                Enter your Email to reset it
              </p>

              <Form onSubmit={formik.handleSubmit}>
                <InputGroup data-aos="fade-up">
                  <InputGroup.Text id="inputGroupPrepend">
                    <MdPerson />
                  </InputGroup.Text>
                  <Form.Control
                    className="no-validation-icon"
                    type="email"
                    placeholder="Email address"
                    aria-describedby="inputGroupPrepend"
                    name="Email"
                    value={formik.values.Email}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    // isInvalid={formik.touched.Email && !!formik.errors.Email}
                  />
                </InputGroup>
                {formik.touched.Email && formik.errors.Email && (
                  <div className="text-danger mt-1">{formik.errors.Email}</div>
                )}
                <div className="mt-4">
                  <button
                    type="submit"
                    className={styles.forgotButton}
                    data-aos="fade-up"
                  >
                    {isLoading ? (
                      <span
                        className="spinner-border spinner-border-sm"
                        role="status"
                        aria-hidden="true"
                      ></span>
                    ) : (
                      "Reset Password"
                    )}
                  </button>
                </div>
              </Form>
            </div>

            <p className="text-center mt-4 opacity-75" data-aos="fade-up">
              © 2025 AMCT. All rights reserved.
            </p>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default ForgotPassword;
