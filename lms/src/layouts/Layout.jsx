import React, { useEffect } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import './Layout.scss';
// export const SearchContext = createContext();
import { useAuth } from "../contexts/AuthContext"

const Layout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const location = useLocation();
  useEffect(() => {
    if( !user ) {
      alert('Please login to continue');
      navigate('/login');
    }
  }, [user, navigate]);
  
  // Hide layout only for course content pages
  const hideLayout = /^\/(course\/\d+\/\d+|course\/\d+|post\/\d+|course\/add-content(\/\d+)?|create\/[a-zA-Z]+|roster+|roster\/[0-9]+|roster\/create|course\/\d+\/file-management)$/.test(location.pathname);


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
