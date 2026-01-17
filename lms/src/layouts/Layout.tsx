import React, {useEffect, useMemo} from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import {Outlet, useLocation, useNavigate} from "react-router-dom";
import styles from './Layout.module.scss';
import {useAuth} from "@/contexts/AuthContext"
import {SIDEBAR_CONFIGS} from "@/configs/routes.config";

const Layout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const {user} = useAuth();
  useEffect(() => {
    if (!user) {
      alert('Please login to continue');
      navigate('/login');
    }
  }, [user, navigate]);
  
  const showLayout = useMemo(() =>
      SIDEBAR_CONFIGS.some(c => c.path === location.pathname),
    [location]);
  
  return (
    <div className={styles.layoutContainer}>
      {showLayout && <Sidebar/>}
      <div className={styles.contentArea}>
        {showLayout && <Header/>}
        <main className={styles.mainContent}>
          <Outlet/>
        </main>
      </div>
    </div>
  );
}
export default Layout;
