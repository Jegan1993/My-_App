import React from "react";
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
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import API from "../../ConfigFiles/Methods";
import config from "../../ConfigFiles/Urls";
function ForgotPassword() {
  const navigate = useNavigate();
  const formik = useFormik({
    initialValues: {
      Email: "",
    },

    validationSchema: yup.object().shape({
      Email: yup.string()
        .matches(
          /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
          "Enter a valid email address"
        )
        .required("Enter your Email"),

    }),
    onSubmit: async (values) => {
      try {
        const params = {
          url: `${config.ADMIN_URL}forgotPassword`,
          method: "POST",
          data: {
            AdminEmail: values.Email,
          },
        };

        const response = await API(params);
        if (response.status) {
          toast.success(response.message);
          setTimeout(() => {
            localStorage.setItem("loginEmail", values.Email);
            navigate("/");
          }, 1000);
        } else {
          toast.error(response.message);
        }
      } catch (error) {
        console.log("error--", error);
        toast.error("Password reset failed. Please try again.");
      }
    },
  });

  const handleNavigate = () => {
    navigate("/")
  }

  return (
    <div className={styles.forgotPageMain}>
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} md={5}>
            <LazyLoadImage
              alt={Logo}
              src={Logo}
              data-aos="fade"
              className={styles.logoImage}
              onClick={handleNavigate}
            />
            <div className={styles.forgotCard} data-aos="fade-up">
              <h5 className="text-center mb-2">Forgot Password</h5>
              <p className="text-center mb-4 fs-14">
                Enter your Email to reset it
              </p>

              <Form onSubmit={formik.handleSubmit}>
                <InputGroup data-aos="fade-up" className="mb-4">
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
                    isInvalid={formik.touched.Email && !!formik.errors.Email}
                  />
                </InputGroup>
                {formik.touched.Email && formik.errors.Email && (
                  <div className="text-danger mt-1">{formik.errors.Email}</div>
                )}
                <button
                  type="submit"
                  className={styles.forgotButton}
                  data-aos="fade-up"
                >
                  Confirm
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

export default ForgotPassword;
