import React from "react";
import { Navigate } from "react-router-dom";

function Auth({ authType, children }) {
  const token = localStorage.getItem("token");

  //eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4NWJlZmU0YjE1NjMxNDYxOGZmNmQzNyIsIkFkbWluRW1haWwiOiJwb25uaXZlZGl0YUBjbGFyaXNjb3NvbHV0aW9ucy5jb20iLCJpYXQiOjE3NTEzNTQyMTQsImV4cCI6MTc1MTQ0MDYxNH0.jaOEPGmlkGX9-81FcEjRTLqz1lDgurKrXyOENXzCwlM
  if (authType === "guest") {
    if (token && token !== "undefined") {
      return <Navigate to="/users" replace />;
    }
  }

  if (authType === "protected") {
    if (!token || token === "undefined") {
      return <Navigate to="/" replace />;
    }
  }

  return children;
}
export default Auth;
