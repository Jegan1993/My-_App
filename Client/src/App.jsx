import React from "react";

import "./App.css";
//import Header from "./Components/Header";
import Register from "./Components/Register";
import Login from "./Components/Login";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import VerifyOtp from "./Components/VerifyOtp";
import Home from "./Components/Home";
import PasswordReset from "./Components/PasswordReset";
import VerifyEmail from "./Components/VerifyEmail";
import ImageComponents from "./Components/ImageComponents";
import UpdateImage from "./Components/UpdateImage";
import CreateImage from "./Components/CreateImage";

function App() {
  return (
    <>
      <Router>
        <Routes>
          <Route exact path="/" element={<Register />}></Route>
          <Route exact path="/verifyOtp" element={<VerifyOtp />}></Route>
          <Route exact path="/login" element={<Login />}></Route>
          <Route exact path="/verifyEmail" element={<VerifyEmail />}></Route>
          <Route
            exact
            path="/passwordreset/:token"
            element={<PasswordReset />}
          ></Route>
          <Route exact path="/home" element={<Home />}></Route>
          <Route exact path="/image" element={<ImageComponents />}></Route>
          <Route exact path="/createImage" element={<CreateImage />}></Route>
          <Route
            exact
            path="/updateImage/:id"
            element={<UpdateImage />}
          ></Route>
        </Routes>
      </Router>
    </>
  );
}

export default App;
