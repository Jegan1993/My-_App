
import React, { useState } from 'react';
import Offcanvas from 'react-bootstrap/Offcanvas';
import styles from './EditPopup.module.scss';
import { RxCross2 } from 'react-icons/rx';
import { LuPencilLine } from 'react-icons/lu';
import { FiTrash } from 'react-icons/fi';
import { Form, InputGroup } from 'react-bootstrap';
import { VscLockSmall } from 'react-icons/vsc';
import { IoEye, IoEyeOff } from 'react-icons/io5';
import { toast } from 'react-toastify';
import API from "../../../ConfigFiles/Methods";
import { GoPerson } from "react-icons/go";
import config from "../../../ConfigFiles/Urls";
import { Formik } from 'formik';
import * as Yup from 'yup';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.css';

function EditPopup({ showCanvas, handleCloseCanvas, data }) {
  const [showPassword, setShowPassword] = useState(false);

  const validationSchema = Yup.object().shape({
    name: Yup.string().required('User name is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    //  number: Yup.string().matches(/^\d{10}$/, 'Mobile number must be 10 digits').required('Mobile number is required'),
    number: Yup.string().required('Mobile number is required'),
    address: Yup.string().required('Address is required'),
    password: Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
  });

  return (
    <Offcanvas
      className={styles.offcanvasRightLgSec}
      show={showCanvas}
      onHide={handleCloseCanvas}
      placement="end"
    >

      <Offcanvas.Header className="flex-wrap gap-2">
        <Offcanvas.Title className='d-flex align-items-center flex-wrap w-100'>
          <button className={styles.crossClose}><RxCross2 onClick={handleCloseCanvas} /></button>
          <div className='d-flex flex-row align-items-center gap-2'>
            <span className='icon-badge gray'><GoPerson /></span>
            <div>
              <p className='mb-0 fs-14'>User Details</p>
            </div>
          </div>
        </Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body>
        <Formik
          enableReinitialize
          initialValues={{
            name: data?.UserName || '',
            email: data?.Email || '',
            number: data?.MobileNumber || '',
            address: data?.Address || '',
            password: data?.Password || '',
          }}
          validationSchema={validationSchema}
          onSubmit={async (values) => {
            try {
              const response = await API({
                url: `${config.ADMIN_URL}UserEdit`,
                method: "POST",
                headers: { "Content-Type": "application/json" },
                data: {
                  id: data._id,
                  UserName: values.name,
                  Email: values.email,
                  MobileNumber: values.number,
                  Address: values.address,
                  Password: values.password,
                },
              });

              console.log("Response :", response)

              if (response.status) {

                setTimeout(() => {
                  toast.success('User Updated');
                }, 500);

                handleCloseCanvas();
              }
            } catch (error) {

              setTimeout(() => {
                toast.error(response.ErrorMessage);
              }, 500);

            }
          }}
        >
          {({ values, errors, touched, handleChange, handleBlur, handleSubmit, validateForm }) => (
            <Form noValidate onSubmit={handleSubmit}>
              <Form.Group className="mb-2">
                <Form.Label>User Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={values.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  isInvalid={touched.name && !!errors.name}
                />
                <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-2">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  isInvalid={touched.email && !!errors.email}
                  readOnly
                />
                <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-2">
                <Form.Label>Mobile Number</Form.Label>
                <Form.Control
                  type="text"
                  name="number"
                  value={values.number}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  isInvalid={touched.number && !!errors.number}
                />
                <Form.Control.Feedback type="invalid">{errors.number}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-2">
                <Form.Label>Address</Form.Label>
                <Form.Control
                  type="text"
                  name="address"
                  value={values.address}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  isInvalid={touched.address && !!errors.address}
                />
                <Form.Control.Feedback type="invalid">{errors.address}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-2">
                <Form.Label>Encrypt Password</Form.Label>
                <InputGroup>
                  <InputGroup.Text><VscLockSmall /></InputGroup.Text>
                  <Form.Control
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    isInvalid={touched.password && !!errors.password}
                    readOnly
                  />
                  <InputGroup.Text onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <IoEye /> : <IoEyeOff />}
                  </InputGroup.Text>
                </InputGroup>
                <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
                <Form.Label><small>User can change this password after login</small></Form.Label>
              </Form.Group>

              <div className="d-flex gap-2 mt-3">
                <button className="btn-cancel-off" type="submit"><LuPencilLine className='me-1' />Edit</button>
                <button
                  className="btn-delete-off"
                  type="button"
                  onClick={async () => {
                    try {
                      const formErrors = await validateForm();

                      if (Object.keys(formErrors).length !== 0) {

                        setTimeout(() => {
                          toast.error("Please fix the form errors before deleting");
                        }, 500);

                        return;
                      }

                      const swalResult = await Swal.fire({
                        title: "Are you sure you want to delete?",
                        icon: "question",
                        iconHtml: "?",
                        confirmButtonText: "Yes",
                        cancelButtonText: "No",
                        showCancelButton: true,
                        showCloseButton: true,
                      });

                      if (swalResult.isConfirmed) {
                        const response = await API({
                          url: `${config.ADMIN_URL}userDelete`,
                          method: "POST",
                          headers: {
                            "Content-Type": "application/json",
                          },
                          data: { id: data._id },
                        });

                        console.log("response :", response)

                        if (response.status) {
                          setTimeout(() => {
                            toast.success("User Deleted");
                          }, 500);

                          handleCloseCanvas();
                        } else {
                          setTimeout(() => {
                            toast.error("User delete failed");
                          }, 500);

                        }
                      }
                    } catch (error) {
                      console.error(error);
                      setTimeout(() => {
                        toast.error("User delete failed due to an unexpected error");
                      }, 500);

                    }
                  }}
                >
                  <FiTrash className="me-1 mb-1" />
                  Delete
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </Offcanvas.Body>
    </Offcanvas>
  );
}

export default EditPopup;

