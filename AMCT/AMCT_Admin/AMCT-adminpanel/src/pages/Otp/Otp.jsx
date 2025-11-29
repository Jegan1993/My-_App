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
import { useNavigate } from "react-router-dom";
import API from "../../ConfigFiles/Methods";
import configs from "../../ConfigFiles/Urls";
function Otp() {
  const [resendDisabled, setResendDisabled] = useState(true);
  const [countdown, setCountdown] = useState(0);
  const [count, setcount] = useState(30)
  const navigate = useNavigate();
  const email = localStorage.getItem("loginEmail");
  const intervalRef = useRef(null)

  const startTimer = () => {

    clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setcount((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          ResetPassword();
          setResendDisabled(false)
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const stopTimer = () => {
    clearInterval(intervalRef.current);
  };


  useEffect(() => {
    startTimer();
    return stopTimer;
  }, []);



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
    onSubmit: async (values) => {
      try {
        const params = {
          url: `${configs.ADMIN_URL}verifyOtp`,
          method: "POST",
          data: {
            AdminEmail: email,
            otp: values.otp,
          },
        };

        const response = await API(params);
        if (response.status) {
          toast.success(response.message);
          localStorage.setItem("token", response.token);
          values.otp = ""
          setcount(0)
          setTimeout(() => {
            navigate("/users");
          }, 1000);
        } else {
          toast.error(response.message);
          values.otp = ""
        }
      } catch (error) {
        console.log("error--", error);
        toast.error("OTP verification failed. Please try again.");
      }
    },
  });


  const ResetPassword = async () => {

    try {
      const params = {
        url: `${configs.ADMIN_URL}ResetOtp`,
        method: "POST",
        data: {
          AdminEmail: email,
        },
      };

      const response = await API(params);
      if (response.status) {
        // toast.success(response.message);
        console.log('responsemessage', response.message)
      } else {
        toast.error(response.message);
      }


    } catch (error) {
      console.log("ErrorMessage :", error.message)
    }

  }

  const handleResendOtp = async () => {
    console.log('handleResentOtp')
    if (!email) {
      toast.error("Email not found. Please login again.");
      return;
    }

    try {
      const params = {
        url: `${configs.ADMIN_URL}resendOtp`,
        method: "POST",
        data: { AdminEmail: email },
      };

      const response = await API(params);
      console.log("responseResendOtp=============", response);
      if (response.status) {
        setTimeout(() => {
          toast.success(response.message || "OTP resent successfully.");
        }, 500);

        setResendDisabled(true);
        setcount(30);
        startTimer()
      } else {
        setTimeout(() => {
          toast.error(response.message || "Failed to resend OTP.");
        }, 500);

      }
    } catch (error) {
      console.error("Resend OTP error:", error);
      toast.error("Error resending OTP.");
    }
  };


  return (
    <div className={styles.otpPageMain}>
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} md={5}>
            <LazyLoadImage
              alt="Logo"
              src={Logo}
              data-aos="fade"
              className={styles.logoImage}
            />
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
                  {resendDisabled
                    ? `PasswordExpired : ${count}`
                    : "Resend OTP"
                  }
                </button>
              </div>
              <button
                className={styles.otpButton}
                onClick={formik.handleSubmit}
              >
                Submit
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
