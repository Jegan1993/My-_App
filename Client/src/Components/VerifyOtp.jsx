import axios from "axios";
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
function VerifyOtp() {
  const navication = useNavigate();
  const [otp, setOtp] = useState("");
  
  const location = useLocation();
  const email = location.state?.email;
  console.log("email", email);
  const handleChance = (e) => {
    const { value } = e.target;
    setOtp(value);
  };
  const url = "http://localhost:4000/api/verifyOTP";
  const handleSubmit = async (e) => {
    e.preventDefault();
    let payload = {
      email: email,
      otp: otp,
    };
    const result = await axios.post(url, payload);
    console.log(result);
    navication("/login");
  };
  return (
    <div>
      <h1>VERIFY OTP</h1>
      <h1>hai</h1>
      <form onSubmit={handleSubmit}>
        <label>OTP</label>
        <input
          type="text"
          name="otp"
          placeholder="Enter Your OTP"
          value={setOtp.otp}
          onChange={handleChance}
        />
        <br />
        <br />
        <button type="submit">Submit</button>
      </form>
    </div>
  );
}

export default VerifyOtp;
