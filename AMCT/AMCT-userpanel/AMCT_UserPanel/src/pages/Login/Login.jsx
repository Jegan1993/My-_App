import React, { useState } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { LazyLoadImage } from "react-lazy-load-image-component";
import Logo from "@/assets/images/logo-w.png";
import { Form, InputGroup } from "react-bootstrap";
import { MdPerson } from "react-icons/md";
import { IoMdLock } from "react-icons/io";
import { IoEye, IoEyeOff } from "react-icons/io5";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Login.module.scss";
import { makeApiRequest } from "../../Config/ApiCall";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as yup from "yup";
import CryptoJS from "crypto-js";

function Login() {
  localStorage.removeItem("count");

  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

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
      Email: "",
      Password: "",
    },
    validationSchema: yup.object().shape({
      Email: yup
        .string()
        .email("Invalid Email..")
        .matches(
          /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|in)$/,
          "Invalid Email Address"
        )
        .required("Enter your Email"),
      Password: yup
        .string()
        .required("Enter your Password")
        .min(8, "Password must be at least 8 characters long")
        .matches(/[a-z]/, "At least one lowercase letter required")
        .matches(/[A-Z]/, "At least one uppercase letter required")
        .matches(/\d/, "At least one number required")
        .matches(
          /[!@#$%^&*(),.?":{}|<>]/,
          "At least one special character required"
        ),
    }),
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        const encryptedPayload = encryptData(values);
        const params = {
          url: "user/login",
          method: "POST",
          data: { data: encryptedPayload },
        };
        const FetchData = await makeApiRequest(params);
        let response;
        if (FetchData.data) {
          response = decryptData(FetchData.data);
        } else {
          response = FetchData;
        }
        if (response.status) {
          setIsLoading(false);
          toast.success(response.message);
          setTimeout(() => {
            localStorage.setItem("loginEmail", values.Email);
            navigate("/verify");
          }, 1000);
        } else {
          setIsLoading(false);
          toast.warn(response.message);
        }
      } catch (error) {
        setIsLoading(false);
        toast.error("Login failed. Please try again.");
      }
    },
  });

  return (
    <div className={styles.loginPageMain}>
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} md={5}>
            <Link to={"/"}>
              <LazyLoadImage
                alt="Logo"
                src={Logo}
                data-aos="fade"
                className={styles.logoImage}
              />
            </Link>
            <div className={styles.loginCard} data-aos="fade-up">
              <h5 className="text-center mb-4">Sign in to your account</h5>

              {/* Email Field */}
              <InputGroup data-aos="fade-up">
                <InputGroup.Text id="inputGroupPrepend">
                  <MdPerson />
                </InputGroup.Text>
                <Form.Control
                  type="email"
                  placeholder="Email address"
                  aria-describedby="inputGroupPrepend"
                  name="Email"
                  value={formik.values.Email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </InputGroup>
              {formik.touched.Email && formik.errors.Email && (
                <div className="text-danger mt-1">{formik.errors.Email}</div>
              )}

              {/* Password Field */}
              <InputGroup className="mt-4" data-aos="fade-up">
                <InputGroup.Text id="inputGroupPrepend">
                  <IoMdLock />
                </InputGroup.Text>
                <Form.Control
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  aria-describedby="inputGroupPrepend"
                  name="Password"
                  value={formik.values.Password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                <InputGroup.Text
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ cursor: "pointer" }}
                >
                  {showPassword ? <IoEye /> : <IoEyeOff />}
                </InputGroup.Text>
              </InputGroup>

              {formik.touched.Password && formik.errors.Password && (
                <div className="text-danger mt-1">{formik.errors.Password}</div>
              )}

              <div
                className="d-flex justify-content-end mt-4"
                data-aos="fade-up"
              >
                <Link to="/forgot-password" className={styles.forgotLink}>
                  Forgot password?
                </Link>
              </div>

              <button
                className={styles.loginButton}
                data-aos="fade-up"
                onClick={formik.handleSubmit}
              >
                {isLoading ? (
                  <span className="spinner-border spinner-border-sm" />
                ) : (
                  "Login"
                )}
              </button>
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

export default Login;
