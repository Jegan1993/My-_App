import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "@/components/Navbar/Navbar";
import styles from "./MainLayout.module.scss";
import SideNav from "@/components/SideNav/SideNav";

const MainLayout = () => {
  return (
    <div className={styles.topOverralDashSec}>
      <div className={styles.dashLeftSidenav}>
        <SideNav />
      </div>
      <div className={styles.dashRightSectionTop}>
        <Navbar />
        <Outlet />
      </div>
    </div>
  );
};

export default MainLayout;
