import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import Login from "@/pages/Login/Login";
import ForgotPassword from "@/pages/ForgotPassword/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword/ResetPassword";
import Otp from "@/pages/Otp/Otp";
import Dashboard from "@/pages/Dashboard/Dashboard";
import History from "@/pages/History/History";
import Portfolio from "@/pages/Portfolio/Portfolio";
import ProtectedRoute from "./Auth/ProtectedRoute";
import MainLayout from "./Auth/MainLayout";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Home from "./pages/Home/Home";
import AllPackages from "./pages/AllPackages/AllPackages";
import Privacy from "./pages/Privacy/Privacy";
import Terms from "./pages/Terms/Terms";
import ScrollToTop from "./components/ScrollToTop";
import BecomeanInvestor from "./pages/BecomeanInvestor/BecomeanInvestor";
import Disclaimer from "./pages/Disclaimer/Disclaimer";
import NotFound from "./pages/NotFound";


function App() {
  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
  }, []);

  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        {/* <Route path="/allpackages" element={<AllPackages />} /> */}
        {/* <Route path="/privacy-policy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} /> */}
        <Route path="/disclaimer" element={<Disclaimer />} />
        <Route path="/become-an-investor" element={<BecomeanInvestor />} />

        <Route
          path="/login"
          element={
            <ProtectedRoute authType="guest">
              <Login />
            </ProtectedRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <ProtectedRoute authType="guest">
              <ForgotPassword />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reset-password/:token"
          element={
            <ProtectedRoute authType="guest">
              <ResetPassword />
            </ProtectedRoute>
          }
        />
        <Route
          path="/verify"
          element={
            <ProtectedRoute authType="guest">
              <Otp />
            </ProtectedRoute>
          }
        />
        <Route element={<MainLayout />}>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute authType="protected">
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute authType="protected">
                <History />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portfolio"
            element={
              <ProtectedRoute authType="protected">
                <Portfolio />
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={
                <NotFound />
            }
          />
        </Route>
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
    </Router>
  );
}

export default App;
