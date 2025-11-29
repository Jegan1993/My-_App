import { useEffect } from "react";
import Offcanvas from "react-bootstrap/Offcanvas";
import styles from "./EditPopup.module.scss";
import { RxCross2 } from "react-icons/rx";
import { LuPackage, LuPencilLine } from "react-icons/lu";
import { FiTrash } from "react-icons/fi";
import { Form, Button } from "react-bootstrap";
import { toast } from "react-toastify";
import API from "../../../ConfigFiles/Methods";
import config from "../../../ConfigFiles/Urls";
import { Formik, FieldArray, ErrorMessage } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.css";

function EditPopup({ show, handleClose, data, action }) {
  const isDelete = action === "delete";

  const validationSchema = Yup.object().shape({
    PackageName: Yup.string().required("Package name is required"),
    RiskScore: Yup.string().required("Risk score is required"),
    ExpectedReturns: Yup.number()
      .typeError("Must be a number")
      .required("Expected returns is required"),
    Duration: Yup.string().required("Duration is required"),
    Description: Yup.array()
      .of(
        Yup.object().shape({
          text: Yup.string().required("Text is required"),
          link: Yup.string().url("Must be a valid URL").nullable(),
        })
      )
      .min(1, "At least one description is required"),
  });

  return (
    <Offcanvas
      className={styles.offcanvasRightLgSec}
      show={show}
      onHide={handleClose}
      placement="end"
    >
      <Offcanvas.Header>
        <Offcanvas.Title className="d-flex align-items-center gap-2">
          <button className={styles.crossClose}>
            <RxCross2 onClick={handleClose} />
          </button>
          <span className="icon-badge gray">
            <LuPackage />
          </span>
          <div>
            <p className="mb-0 fs-14">Package {isDelete ? "Delete" : "Edit"}</p>
          </div>
        </Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body>
        <Formik
          enableReinitialize
          initialValues={{
            PackageName: data?.PackageName || "",
            RiskScore: data?.RiskScore || "",
            ExpectedReturns: data?.ExpectedReturns || "",
            Duration: data?.PackDuration || "",
            Description: data?.Description || [{ text: "", link: "" }],
          }}
          validationSchema={validationSchema}
          onSubmit={async (values) => {
            try {

              const payload = {
                id: data._id,
                PackageName: values.PackageName,
                RiskScore: values.RiskScore,
                ExpectedReturns: values.ExpectedReturns,
                Duration: values.Duration,
                Description: values.Description,
              };

              const editRes = await API({
                url: `${config.ADMIN_URL}PackageEdit`,
                method: "POST",
                headers: { "Content-Type": "application/json" },
                data: payload,
              });

              console.log("Edit response:", editRes);

              if (editRes?.status == true) {
                setTimeout(() => {
                  toast.success(
                    editRes.message || "Package updated successfully"
                  );
                }, 500);

                handleClose();
              } else {
                setTimeout(() => {
                  toast.error(editRes?.message || "Update failed");
                }, 500);

              }
            } catch (error) {
              setTimeout(() => {
                toast.error("Something went wrong");
              }, 500);
              console.error("API error:", error);

            }
          }}


        >
          {({ values, handleChange, handleSubmit }) => (
            <Form noValidate onSubmit={handleSubmit}>
              <Form.Group className="mb-2">
                <Form.Label>Package Name</Form.Label>
                <Form.Control
                  type="text"
                  name="PackageName"
                  value={values.PackageName}
                  onChange={handleChange}
                  disabled={isDelete}
                />
                <ErrorMessage
                  name="PackageName"
                  component="div"
                  className="text-danger"
                />
              </Form.Group>

              <Form.Group className="mb-2">
                <Form.Label>Risk Score</Form.Label>
                <Form.Select
                  name="RiskScore"
                  value={values.RiskScore}
                  onChange={handleChange}
                  disabled={isDelete}
                >
                  <option value="">-- Select Risk --</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </Form.Select>
                <ErrorMessage
                  name="RiskScore"
                  component="div"
                  className="text-danger"
                />
              </Form.Group>

              <FieldArray name="Description">
                {({ push, remove }) => (
                  <div>
                    <Form.Label>Description</Form.Label>
                    {values.Description.map((item, index) => (
                      <div key={index} className="row mb-2">
                        <div className="col-md-6">
                          <Form.Control
                            name={`Description[${index}].text`}
                            as="textarea"
                            placeholder="Enter description"
                            value={item.text}
                            onChange={handleChange}
                            rows={2}
                            disabled={isDelete}
                          />
                          <ErrorMessage
                            name={`Description[${index}].text`}
                            component="div"
                            className="text-danger"
                          />
                        </div>
                        <div className="col-md-5">
                          <Form.Control
                            name={`Description[${index}].link`}
                            type="text"
                            placeholder="Enter link"
                            value={item.link}
                            onChange={handleChange}
                            disabled={isDelete}
                          />
                          <ErrorMessage
                            name={`Description[${index}].link`}
                            component="div"
                            className="text-danger"
                          />
                        </div>
                        <div className="col-md-1 d-flex gap-1">
                          {!isDelete &&
                            index === values.Description.length - 1 && (
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => push({ text: "", link: "" })}
                              >
                                +
                              </Button>
                            )}
                          {!isDelete && index > 0 && (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => remove(index)}
                            >
                              ×
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </FieldArray>

              <Form.Group className="mb-2">
                <Form.Label>Expected Returns</Form.Label>
                <Form.Control
                  type="number"
                  name="ExpectedReturns"
                  value={values.ExpectedReturns}
                  onChange={handleChange}
                  disabled={isDelete}
                />
                <ErrorMessage
                  name="ExpectedReturns"
                  component="div"
                  className="text-danger"
                />
              </Form.Group>

              <Form.Group className="mb-2">
                <Form.Label>Duration</Form.Label>
                <Form.Control
                  type="text"
                  name="Duration"
                  value={values.Duration}
                  onChange={handleChange}
                  disabled={isDelete}
                />
                <ErrorMessage
                  name="Duration"
                  component="div"
                  className="text-danger"
                />
              </Form.Group>

              <div className="d-flex gap-2 mt-3">
                {/* Edit Button */}
                <button className="btn-cancel-off" type="submit">
                  <LuPencilLine className="me-1" /> Edit
                </button>

                {/* Delete Button */}
                <button
                  className="btn-delete-off"
                  type="button"
                  onClick={async () => {
                    const id = data._id;

                    const swalResult = await Swal.fire({
                      title: "Are you sure you want to delete?",
                      icon: "warning",
                      showCancelButton: true,
                      confirmButtonText: "Yes, delete it!",
                      cancelButtonText: "Cancel",
                    });

                    if (swalResult.isConfirmed) {
                      try {
                        const response = await API({
                          url: `${config.ADMIN_URL}packageDelete`,
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          data: { id },
                        });

                        if (response.status == true) {
                          setTimeout(() => {
                            toast.success("Package Delete successs");
                          }, 500);

                          handleClose();

                        } else {
                          setTimeout(() => {
                            toast.error(response.ErrorMessage || "Package Delete");
                          }, 500);

                          console.log("enter the else")

                        }
                      } catch (error) {
                        setTimeout(() => {
                          toast.error(response.ErrorMessage || "Package Delete Failed");
                        }, 500);
                        console.error("error :", error);


                      }
                    }
                  }}
                >
                  <FiTrash className="me-1 mb-1" /> Delete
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

