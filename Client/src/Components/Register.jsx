import React, { useState } from "react";
import "../Components/Register.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Register = () => {
  const [data, setDate] = useState({
    email: "",
    password: "",
  });

  const navication = useNavigate();

  const handleClick = (e) => {
    const { name, value } = e.target;
    setDate({ ...data, [name]: value });
  };
  const url = "http://localhost:4000/api/register";
  const handleSubmit = async (e) => {
    e.preventDefault();
    const response = await axios.post(url, data);
    console.log({ response, data });

    navication("/verifyOtp", { state: { email: data.email } });
  };

  return (
    <div className="mb-5 col bg-danger p-3 w-100 h-75">
      <h1 className="registerComponents">Register User</h1>
      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input
          className="form-control"
          type="text"
          name="email"
          placeholder="Enter your Email"
          value={setDate.email}
          onChange={handleClick}
        />
        <br />
        <label>Password</label>
        <input
          className="form-control"
          type="password"
          placeholder="Enter Your password"
          name="password"
          value={setDate.password}
          onChange={handleClick}
        />
        <br />
        <button type="submit"> Submit</button>
      </form>
    </div>
  );
};

export default Register;
