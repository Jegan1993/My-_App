import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";
import { useEffect } from "react";
import Login from "@/pages/Login/Login";
import ForgotPassword from "@/pages/ForgotPassword/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword/ResetPassword";
import Otp from "@/pages/Otp/Otp";
import MainLayout from "@/components/MainLayout/MainLayout";
import Users from "@/pages/Users/Users";
import Package from "@/pages/Package/Package";
import FundManage from "@/pages/FundManage/FundManage";
import FundAllocate from "@/pages/FundAllocate/FundAllocate";
import Auth from "./AuthPageSetup/Auth";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Investor from "./pages/Investor/Investor";
import NotFound from "./pages/NotFound";
function App() {
  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
    });
  }, []);

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <Auth authType="guest">
              <Login />
            </Auth>
          }
        />

        <Route
          path="/forgot-password"
          element={
            <Auth authType="guest">
              <ForgotPassword />
            </Auth>
          }
        />

        <Route
          path="/reset-password"
          element={
            <Auth authType="guest">
              <ResetPassword />
            </Auth>
          }
        />

        <Route
          path="/verify"
          element={
            <Auth authType="guest">
              <Otp />
            </Auth>
          }
        />

        <Route element={<MainLayout />}>
          <Route
            path="/users"
            element={
              <Auth authType="protected">
                <Users />
              </Auth>
            }
          />
          <Route
            path="/fund-manage"
            element={
              <Auth authType="protected">
                <FundManage />
              </Auth>
            }
          />
          <Route
            path="/package"
            element={
              <Auth authType="protected">
                <Package />
              </Auth>
            }
          />
          <Route
            path="/fund-allocate"
            element={
              <Auth authType="protected">
                <FundAllocate />
              </Auth>
            }
          />
          <Route
            path="/investor"
            element={
              <Auth authType="protected">
                <Investor />
              </Auth>
            }
          />
        </Route>

        <Route path="*" element={<NotFound/>} /> 

      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </Router>
  );
}

export default App;
