import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  // State variables
  const [userData, setUserData] = useState({
    email: "",
    username: "",
    subscribe: false
  });
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const response = await axios.get("http://localhost:5000/loggedin", {
          withCredentials: true,
        });
        const { username, subscribe, email } = response.data.data;
        setUserData({ username, subscribe, email });
        setIsUserLoggedIn(true);
      } catch (error) {
        console.error("Error fetching user data:", error);
        setIsUserLoggedIn(false);
      }
    })();
  }, []);

  return (
    <AppContext.Provider value={{ userData, isUserLoggedIn, setIsUserLoggedIn }}>
      {children}
    </AppContext.Provider>
  );
};
