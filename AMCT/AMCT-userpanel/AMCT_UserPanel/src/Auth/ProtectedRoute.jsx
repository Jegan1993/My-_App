import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { makeApiRequest } from "../Config/ApiCall";
import CryptoJS from "crypto-js";

const ProtectedRoute = ({ authType, children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isValidUser, setIsValidUser] = useState(false);

  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");

  const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

  function decryptData(ciphertext) {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    // console.log('✅ Decrypted data:', decryptedData);
    return decryptedData;
  }

  useEffect(() => {
    const fetchUser = async () => {
      if (
        !token ||
        token === "undefined" ||
        !userId ||
        userId === "undefined"
      ) {
        setIsValidUser(false);
        setIsLoading(false);
        return;
      }

      try {
        const params = {
          url: "user/getUserData",
          method: "GET",
        };

        // const response = await makeApiRequest(params);
        const FetchData = await makeApiRequest(params);
        const response = await decryptData(FetchData.encryptedPassword);

        const users = Array.isArray(response?.getData)
          ? response.getData
          : [response?.getData].filter(Boolean);

        const matchedUser = users.find(
          (user) => String(user._id).trim() === String(userId).trim()
        );

        if (!matchedUser) {
          localStorage.removeItem("token");
          localStorage.removeItem("loginEmail");
          localStorage.removeItem("userId");
          setIsValidUser(false);
        } else {
          setIsValidUser(true);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
        setIsValidUser(false);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, []);

  if (isLoading) return null;

  if (authType === "guest" && token && token !== "undefined") {
    return <Navigate to="/dashboard" replace />;
  }

  if (
    authType === "protected" &&
    (!token ||
      token === "undefined" ||
      !userId ||
      userId === "undefined" ||
      !isValidUser)
  ) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;

// import React from "react";
// import { Navigate } from "react-router-dom";

// const ProtectedRoute = ({ authType, children }) => {
//   const token = localStorage.getItem("token");

//   if (authType === "guest") {
//     if (token && token !== "undefined") {
//       return <Navigate to="/dashboard" replace />;
//     }
//   }

//   if (authType === "protected") {
//     if (!token || token === "undefined") {
//       return <Navigate to="/" replace />;
//     }
//   }

//   return children;
// };


// export default ProtectedRoute;
