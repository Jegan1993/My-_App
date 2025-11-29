import React from "react";
import { Outlet } from "react-router-dom";
import NavbarTop from "../components/Navbar/Navbar";

const MainLayout = () => {
  return (
    <div>
      <NavbarTop showRight={true} />
      <Outlet />
    </div>
  );
};

export default MainLayout;
