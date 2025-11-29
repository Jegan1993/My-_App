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
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as yup from "yup";
import API from "../../ConfigFiles/Methods";
import config from "../../ConfigFiles/Urls";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      Email: "",
      Password: "",
    },
    validationSchema: yup.object().shape({
      // Email: yup
      //   .string()
      //   .email("Invalid Email..")
      //   .required("Enter your Email..."),
      Email: yup.string()
        .matches(
          /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
          "Enter a valid email address"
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
      try {
        const params = {
          url: `${config.ADMIN_URL}login`,
          method: "POST",
          data: {
            AdminEmail: values.Email,
            AdminPassword: values.Password,
          },
        };
        console.log("params", params);
        const response = await API(params);
        console.log('response :', response)
         
        if (response.status == true) {
          toast.success(response.message);
          setTimeout(() => {
            localStorage.setItem("loginEmail", values.Email);
            localStorage.setItem("userId", response.id);
            console.log("navigating to verify");
            navigate("/verify");
          }, 1000);
        } else {
          toast.error(response.message);
        }
      } catch (error) {
        console.error("Login error:", error);
        toast.error("Login failed. Please try again.");
      }
    },
  });

  return (
    <div className={styles.loginPageMain}>
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} md={5}>
            <LazyLoadImage
              alt="Logo"
              src={Logo}
              data-aos="fade"
              className={styles.logoImage}
            />
            <div className={styles.loginCard} data-aos="fade-up">
              <h5 className="text-center mb-4">Sign in to your account</h5>

              <Form onSubmit={formik.handleSubmit}>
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
                    isInvalid={formik.touched.Email && formik.errors.Email}
                  />
                </InputGroup>
                {formik.touched.Email && formik.errors.Email && (
                  <div className="text-danger mt-1">{formik.errors.Email}</div>
                )}

                <InputGroup className="mt-4 mb-3" data-aos="fade-up">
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
                    isInvalid={
                      formik.touched.Password && formik.errors.Password
                    }
                  />
                  <InputGroup.Text
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ cursor: "pointer" }}
                  >
                    {showPassword ? <IoEye /> : <IoEyeOff />}
                  </InputGroup.Text>
                </InputGroup>
                {formik.touched.Password && formik.errors.Password && (
                  <div className="text-danger mt-1">
                    {formik.errors.Password}
                  </div>
                )}

                <div
                  className="d-flex justify-content-between"
                  data-aos="fade-up"
                >
                  <Form.Group className="position-relative mb-3">
                    {/* <Form.Check
                      required
                      name="terms"
                      label="Remember me"
                      feedbackTooltip
                    /> */}
                  </Form.Group>
                  <Link to="/forgot-password" className={styles.forgotLink}>
                    Forgot password?
                  </Link>
                </div>

                <button
                  className={styles.loginButton}
                  data-aos="fade-up"
                  type="submit"
                >
                  Sign In
                </button>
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

export default Login;
