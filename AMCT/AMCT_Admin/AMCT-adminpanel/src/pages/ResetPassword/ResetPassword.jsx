import React, { useState } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { LazyLoadImage } from "react-lazy-load-image-component";
import Logo from "@/assets/images/logo-w.png";
import { Form, InputGroup } from "react-bootstrap";
import { IoMdLock } from "react-icons/io";
import { IoEye, IoEyeOff } from "react-icons/io5";
import styles from "./ResetPassword.module.scss";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useFormik } from "formik";
import * as yup from "yup";
import { toast } from "react-toastify";
import configs from "../../ConfigFiles/Urls";
import API from "../../ConfigFiles/Methods";
function ResetPassword() {
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const token = window.location.href.split("?")[1];

  const adminToken = decodeURIComponent(token);
  console.log("TOKEN FROM PARAMS:", adminToken);
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      NewPassword: "",
      ConfirmPassword: "",
    },
    validationSchema: yup.object().shape({
      NewPassword: yup
        .string()
        .required("Enter your new password")
        .min(8, "Password must be at least 8 characters long")
        .matches(/[a-z]/, "At least one lowercase letter required")
        .matches(/[A-Z]/, "At least one uppercase letter required")
        .matches(/\d/, "At least one number required")
        .matches(
          /[!@#$%^&*(),.?":{}|<>]/,
          "At least one special character required"
        ),
      ConfirmPassword: yup
        .string()
        .required("Confirm your new password")
        .oneOf([yup.ref("NewPassword")], "Passwords do not match"),
    }),
    onSubmit: async (values) => {
      try {
        const params = {
          url: `${configs.ADMIN_URL}resetPassword/${token}`,
          method: "POST",
          data: values,
        };
        console.log("params", params);
        const response = await API(params);
        console.log("response----", response);

        if (response.status) {
          toast.success(response.message);
          setTimeout(() => {
            navigate("/");
          }, 1000);
        } else {
          toast.error(response.message);
        }
      } catch (error) {
        console.error("Reset password error", error);
        toast.error("Something went wrong. Please try again.");
      }
    },
  });

  return (
    <div className={styles.resetPageMain}>
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} md={5}>
            <LazyLoadImage
              alt="Logo"
              src={Logo}
              data-aos="fade"
              className={styles.logoImage}
            />
            <div className={styles.resetCard} data-aos="fade-up">
              <h5 className="text-center mb-2">Reset Password</h5>
              <p className="text-center mb-4 fs-14">Enter your New Password</p>

              <InputGroup className="mb-3">
                <InputGroup.Text>
                  <IoMdLock />
                </InputGroup.Text>
                <Form.Control
                  type={showPassword ? "text" : "password"}
                  placeholder="New Password"
                  name="NewPassword"
                  value={formik.values.NewPassword}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  isInvalid={
                    formik.touched.NewPassword && !!formik.errors.NewPassword
                  }
                />
                <InputGroup.Text
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ cursor: "pointer" }}
                >
                  {showPassword ? <IoEye /> : <IoEyeOff />}
                </InputGroup.Text>
              </InputGroup>
              {formik.touched.NewPassword && formik.errors.NewPassword && (
                <div className="text-danger mb-2">
                  {formik.errors.NewPassword}
                </div>
              )}

              <InputGroup className="mb-3">
                <InputGroup.Text>
                  <IoMdLock />
                </InputGroup.Text>
                <Form.Control
                  type={showPassword2 ? "text" : "password"}
                  placeholder="Confirm Password"
                  name="ConfirmPassword"
                  value={formik.values.ConfirmPassword}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  isInvalid={
                    formik.touched.ConfirmPassword &&
                    !!formik.errors.ConfirmPassword
                  }
                />
                <InputGroup.Text
                  onClick={() => setShowPassword2(!showPassword2)}
                  style={{ cursor: "pointer" }}
                >
                  {showPassword2 ? <IoEye /> : <IoEyeOff />}
                </InputGroup.Text>
              </InputGroup>
              {formik.touched.ConfirmPassword &&
                formik.errors.ConfirmPassword && (
                  <div className="text-danger mb-2">
                    {formik.errors.ConfirmPassword}
                  </div>
                )}

              <button
                className={styles.resetButton}
                onClick={formik.handleSubmit}
              >
                Confirm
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

export default ResetPassword;
