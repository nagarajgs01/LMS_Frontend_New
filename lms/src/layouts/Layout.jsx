import React from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { Outlet, useLocation } from "react-router-dom";
import './Layout.scss';
// export const SearchContext = createContext();
import { useAuth } from "../contexts/AuthContext"

const Layout = () => {
  const {user} = useAuth();
  const location = useLocation();

  console.log('user:', user)
  // Hide layout only for course content pages
  const hideLayout = /^\/(course\/\d+\/\d+|post\/\d+|course\/add-content|create\/[a-zA-Z]+|roster\/?|roster\/create)$/.test(location.pathname);
  // const [searchTerm, setSearchTerm] = useState("");
  return (
    
    <div className="layout-container">
        {!hideLayout && <Sidebar />}
      <div className="content-area">
        {!hideLayout && <Header />}
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
export default Layout;
