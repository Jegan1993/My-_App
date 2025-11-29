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
import { useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import * as yup from "yup";
import { toast } from "react-toastify";
import { makeApiRequest } from "../../Config/ApiCall";
import CryptoJS from "crypto-js";
function ResetPassword() {
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const { token } = useParams();
  const [isLoading, setIsLoading] = useState(false);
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
      ConfirmPassword: yup.string().required("Confirm your new password"),
      // .oneOf([yup.ref("NewPassword")], "Passwords do not match"),
    }),
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        const encryptedPayload = encryptData(values);
        const params = {
          url: `user/resetPassword/${token}`,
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
          toast.success(response.message);
          setTimeout(() => {
            navigate("/");
          }, 1000);
        } else {
          toast.warning(response.message);
          navigate("/forgot-password");
        }
      } catch (error) {
        console.error("Reset password error", error);
        toast.error("Something went wrong. Please try again.");
      } finally {
        setTimeout(() => {
          setIsLoading(false);
        }, 1000);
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

              {/* New Password */}
              <InputGroup>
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
                  // isInvalid={
                  //   formik.touched.NewPassword && !!formik.errors.NewPassword
                  // }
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

              {/* Confirm Password */}
              <InputGroup className="mt-3">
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
                  // isInvalid={
                  //   formik.touched.ConfirmPassword &&
                  //   !!formik.errors.ConfirmPassword
                  // }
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

              {/* Submit Button */}
              <div className="mt-3">
                <button
                  className={styles.resetButton}
                  onClick={formik.handleSubmit}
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
