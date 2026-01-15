import React, {useEffect, useMemo} from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import {Outlet, useLocation, useNavigate} from "react-router-dom";
import './Layout.scss';
import {useAuth} from "@/contexts/AuthContext"

const Layout: React.FC = () => {
  const navigate = useNavigate();
  const {user} = useAuth();
  const location = useLocation();
  useEffect(() => {
    if (!user) {
      alert('Please login to continue');
      navigate('/login');
    }
  }, [user, navigate]);
  
  const hideLayout = useMemo(() => {
    return /^\/(course\/\d+\/\d+|course\/\d+|post\/\d+|course\/add-content(\/\d+)?|create\/[a-zA-Z]+|roster+|roster\/[0-9]+|roster\/create|course\/\d+\/file-management)$/.test(location.pathname);
  }, [location]);
  
  return (
    <div className="layout-container">
      {!hideLayout && <Sidebar/>}
      <div className="content-area">
        {!hideLayout && <Header/>}
        <main className="main-content">
          <Outlet/>
        </main>
      </div>
    </div>
  );
}
export default Layout;
