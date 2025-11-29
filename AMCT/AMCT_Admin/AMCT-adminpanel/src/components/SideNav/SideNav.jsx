import { NavLink } from "react-router-dom";
import { LuPackage } from "react-icons/lu";
import styles from "./SideNav.module.scss";
import { PiUsers } from "react-icons/pi";
import { RiFundsBoxLine } from "react-icons/ri";
import { MdBallot } from "react-icons/md";
import { BsPersonCheck } from "react-icons/bs";

function SideNav() {
  const navItems = [
     { path: '/investor', icon: <BsPersonCheck />, label: 'Investor' },
    { path: '/users', icon: <PiUsers />, label: 'Users' },
    { path: '/fund-manage', icon: <RiFundsBoxLine />, label: 'Fund Management' },
    { path: '/package', icon: <LuPackage />, label: 'Package Managemeny' },
    { path: '/fund-allocate', icon: <MdBallot />, label: 'Fund Allocation' },
   

  ];

  return (
    <div className={styles.sidenav}>
      {navItems.map((item, index) => (
        <div
          className={styles.tooltipWrapper}
          key={index}
          data-aos="fade-right"
        >
          <NavLink
            to={item.path}
            className={({ isActive }) =>
              `${styles.navIcon} ${isActive ? `${styles.active}` : ""}`
            }
          >
            {item.icon}
          </NavLink>
          <span className={styles.tooltipText}>{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export default SideNav;
