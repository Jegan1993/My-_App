import axios from "axios";
import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function PasswordReset() {
  const navigate = useNavigate();
  const { token } = useParams();
  const [data, setData] = useState([
    {
      newpassword: "",
      confrimpassword: " ",
    },
  ]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: value });
  };

  const url = `http://localhost:4000/api/passwordreset/${token}`;
  const handleSubmit = async (e) => {
    e.preventDefault();
    const response = await axios.post(url, data);
    console.log(response.data);
    navigate("/login");
  };
  return (
    <div>
      <h1>Password Reset</h1>
      <form onSubmit={handleSubmit}>
        <label>New Password :</label>
        <input
          type="password"
          placeholder="Enter Your New Password"
          name="newpassword"
          value={data.newpassword}
          onChange={handleChange}
        />
        <br />
        <br />
        <label>Confirm Password :</label>
        <input
          type="password"
          placeholder="Enter Your Confirm Password"
          name="confrimpassword"
          value={data.confrimpassword}
          onChange={handleChange}
        />
        <br />
        <br />
        <button type="submit">Submit</button>
      </form>
    </div>
  );
}

export default PasswordReset;
