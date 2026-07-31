import React from "react";
import { useContext } from "react";
import { RouterProvider } from "react-router-dom";
import { myRoute } from "./routes/Routing";
import { Toaster } from "react-hot-toast";
import { AuthContext } from "./context/AuthContext";

const App = () => {
  const { loading } = useContext(AuthContext);

  //~ hold the router back until we know if there is a logged in user,
  //~ otherwise protected pages flash the login screen on every refresh
  if (loading) {
    return (
      <div className="flex flex-col gap-4 justify-center items-center h-screen bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="w-12 h-12 rounded-full border-4 border-green-200 border-t-green-600 animate-spin" />
        <p className="text-gray-600 font-medium">Loading WriteHub...</p>
      </div>
    );
  }

  return (
    <>
      <RouterProvider router={myRoute} />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: { borderRadius: "12px", fontWeight: 500 },
        }}
      />
    </>
  );
};

export default App;
