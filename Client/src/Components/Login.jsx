import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
function Login() {
  const navigate = useNavigate();
  const [data, setDate] = useState({
    email: "",
    password: "",
  });
  const handleClick = (e) => {
    const { name, value } = e.target;
    setDate({ ...data, [name]: value });
  };
  const url = "http://localhost:4000/api/login";
  const handleSubmit = async (e) => {
    e.preventDefault();
    const response = await axios.post(url, data);
    console.log(response);
    const token = response.data.data;

    navigate("/home");
    localStorage.setItem("token", token);
  };
  return (
    <div className="registerHaderComponents">
      <h1 className="registerComponents">Login User</h1>
      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input
          type="text"
          name="email"
          placeholder="Enter your Email"
          value={setDate.email}
          onChange={handleClick}
        />
        <br />
        <label>Password</label>
        <input
          type="password"
          placeholder="Enter Your password"
          name="password"
          value={setDate.password}
          onChange={handleClick}
        />
        <br />
        <Link to={"/verifyEmail"}>
          <h3> Reset Password</h3>
        </Link>

        <br />
        <button
          type="submit"
          className="btn btn-outline-primary text-black m-2"
        >
          {" "}
          Submit
        </button>
      </form>
    </div>
  );
}

export default Login;
