import axios from "axios";
import React, { useState } from "react";

function VerifyEmail() {
  const [email, setEmail] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await axios.post(
      "http://localhost:4000/api/password-reset",
      email
    );
    console.log(result);
  };
  return (
    <div>
      <h1>Verify Email</h1>
      <form onSubmit={handleSubmit}>
        <label>Email :</label>
        <input
          type="text"
          placeholder="Enter your email"
          value={email.email}
          onChange={(e) => {
            setEmail({
              ...email,
              email: e.target.value,
            });
          }}
        />
        <br />

        <button type="submit">Submit</button>
      </form>
    </div>
  );
}

export default VerifyEmail;
