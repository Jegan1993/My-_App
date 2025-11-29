import React, { useEffect, useRef, useState } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { LazyLoadImage } from "react-lazy-load-image-component";
import Logo from "@/assets/images/logo-w.png";
import OtpInput from "react-otp-input";
import styles from "./Otp.module.scss";
import { useFormik } from "formik";
import * as yup from "yup";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { makeApiRequest } from "../../Config/ApiCall";
import CryptoJS from "crypto-js";
function Otp() {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const email = localStorage.getItem("loginEmail");

  const [resendDisabled, setResendDisabled] = useState(true);
  // const [count, setCount] = useState(
  //   localStorage.getItem("count") ? localStorage.getItem("count") : 10
  // );

  const [count, setCount] = useState(() => {
    const savedCount = parseInt(localStorage.getItem("count"), 10);
    return isNaN(savedCount) ? 120 : savedCount;
  });

  const intervalRef = useRef(null);

  const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

  const encryptData = (data) => {
    const ciphertext = CryptoJS.AES.encrypt(
      JSON.stringify(data),
      SECRET_KEY
    ).toString();
    return ciphertext;
  };

  function decryptData(ciphertext) {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    return decryptedData;
  }

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const startTimer = () => {
    clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setCount((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          ResetPassword();
          setResendDisabled(false);
          //  localStorage.removeItem("count");
          localStorage.setItem("count", 0);
          return 0;
        }
        localStorage.setItem("count", prev - 1);
        return prev - 1;
      });
    }, 1000);
  };

  const stopTimer = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  };

  useEffect(() => {
    if (count > 0) {
      setResendDisabled(true);
      startTimer();
    } else {
      setResendDisabled(false);
    }

    return stopTimer;
  }, []);

  // useEffect(() => {
  //   startTimer();
  //   return stopTimer;
  // }, []);

  const ResetPassword = async (values) => {
    const payload = {
      AdminEmail: email,
    };
    try {
      const encryptedPayload = encryptData(payload);
      const params = {
        url: "user/ResetOtp",
        method: "POST",
        data: {
          data: encryptedPayload,
        },
      };

      const FetchData = await makeApiRequest(params);
      const response = decryptData(FetchData.data);

      if (response.status) {
        // toast.success(response.message);
      } else {
        toast.warn(response.message);
      }
    } catch (error) {
      console.log("ErrorMessage :", error.message);
    }
  };

  const handleResendOtp = async () => {
    if (!email) {
      toast.warn("Email not found. Please login again.");
      return;
    }

    try {
      const payload = { Email: email };
      const encryptedPayload = encryptData(payload);
      const params = {
        url: "user/resendOtp",
        method: "POST",
        data: { data: encryptedPayload },
      };

      const FetchData = await makeApiRequest(params);
      const response = decryptData(FetchData.data);

      if (response.status) {
        toast.success(response.message);
        setResendDisabled(true);

        setCount(120);
        startTimer();
      } else {
        toast.warn(response.message || "Failed to resend OTP.");
      }
    } catch (error) {
      console.error("Resend OTP error:", error);
    }
  };

  const formik = useFormik({
    initialValues: {
      otp: "",
    },
    validationSchema: yup.object().shape({
      otp: yup
        .string()
        .length(6, "OTP must be exactly 6 digits")
        .required("Enter your OTP"),
    }),
    onSubmit: async (values, { resetForm }) => {
      setIsLoading(true);
      try {
        const payload = {
          Email: email,
          otp: values.otp,
        };

        const encryptedPayload = encryptData(payload);

        const params = {
          url: "user/verifyOtp",
          method: "POST",
          data: {
            data:   encryptedPayload,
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
          localStorage.setItem("userId", response.userId);
          localStorage.setItem("token", response.token);

          setTimeout(() => {
            navigate("/dashboard");
          }, 1000);
          resetForm();
        } else {
          resetForm();
          toast.warn(response.message);
        }
      } catch (error) {
        console.error("OTP Verify Error:", error);
        toast.error("OTP verification failed. Please try again.");
      } finally {
        setTimeout(() => {
          setIsLoading(false);
        }, 1000);
      }
    },
  });

  return (
    <div className={styles.otpPageMain}>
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
            <div className={styles.otpCard} data-aos="fade-up">
              <h5 className="text-center mb-4">Enter OTP received to mail</h5>

              <OtpInput
                numInputs={6}
                inputType="tel"
                containerStyle="otp-container"
                inputStyle="otp-input"
                renderSeparator={<span className="mx-2">-</span>}
                renderInput={(props) => <input {...props} />}
                name="otp"
                value={formik.values.otp}
                onChange={(value) => formik.setFieldValue("otp", value)}
                onBlur={formik.handleBlur}
              />
              {formik.touched.otp && formik.errors.otp && (
                <div className="text-danger mt-2">{formik.errors.otp}</div>
              )}

              <div className="text-end">
                <button
                  className="mb-2 mt-2 bg-transparent border-0 text-white fs-14"
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendDisabled}
                >
                  {resendDisabled ? (
                    <>OTP Expires In {formatTime(count)}</>
                  ) : (
                    "Resend OTP"
                  )}
                </button>
              </div>

              <button
                className={styles.otpButton}
                onClick={formik.handleSubmit}
              >
                {isLoading ? (
                  <span
                    className="spinner-border spinner-border-sm"
                    role="status"
                    aria-hidden="true"
                  ></span>
                ) : (
                  "Verify OTP"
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

export default Otp;
