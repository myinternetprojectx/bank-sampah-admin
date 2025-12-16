import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaUsers,
  FaTrashAlt,
  FaCalendarAlt,
  FaExchangeAlt,
  FaCog,
  FaBell,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaChartLine,
  FaHome,
  FaWallet,
} from "react-icons/fa";
import { useState, useEffect } from "react";
import { auth } from "../../api/firebase";
import "./Sidebar.css";

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState(null);
  const [userData, setUserData] = useState(null);
  const [notifications, setNotifications] = useState([
    { id: 1, message: "Transaksi baru ditambahkan", time: "5 menit lalu", read: false },
    { id: 2, message: "Jadwal pengambilan besok", time: "1 jam lalu", read: true },
    { id: 3, message: "Poin user telah mencapai target", time: "2 hari lalu", read: true },
  ]);

  // Menu utama dengan submenu
  const menu = [
    { 
      name: "Dashboard", 
      icon: <FaTachometerAlt />, 
      path: "/",
    },
    { 
      name: "Users", 
      icon: <FaUsers />, 
      path: "/users",
    },
    { 
      name: "Jenis Sampah", 
      icon: <FaTrashAlt />, 
      path: "/trash-types",
    },
    { 
      name: "Jadwal", 
      icon: <FaCalendarAlt />, 
      path: "/schedules",
    },
    { 
      name: "Reward", 
      icon: <FaExchangeAlt />, 
      path: "/reward",
    },
  ];

  // Cek ukuran layar
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth < 768) {
        setIsCollapsed(true);
      }
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    // Ambil data user dari localStorage atau API
    const user = JSON.parse(localStorage.getItem("userData"));
    if (user) {
      setUserData(user);
    }

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Toggle sidebar
  const toggleSidebar = () => {
    if (isMobile) {
      setMobileMenuOpen(!mobileMenuOpen);
    } else {
      setIsCollapsed(!isCollapsed);
    }
  };

  // Toggle submenu
  const toggleSubmenu = (menuName) => {
    if (activeSubmenu === menuName) {
      setActiveSubmenu(null);
    } else {
      setActiveSubmenu(menuName);
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await auth.signOut();
      localStorage.removeItem("userData");
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Mark notification as read
  const markAsRead = (id) => {
    setNotifications(notifications.map(notif => 
      notif.id === id ? { ...notif, read: true } : notif
    ));
  };

  // Check if path is active or parent of active
  const isActive = (path, submenuItems = []) => {
    if (location.pathname === path) return true;
    return submenuItems.some(item => location.pathname === item.path);
  };

  // Get active menu name
  const getActiveMenuName = () => {
    const activeMenu = menu.find(item => 
      item.path === location.pathname || 
      item.submenu?.some(sub => sub.path === location.pathname)
    );
    return activeMenu?.name || "Dashboard";
  };

  return (
    <>
      {/* Mobile Menu Toggle */}
      {isMobile && (
        <div className="mobile-header">
          <button 
            className="mobile-menu-toggle"
            onClick={toggleSidebar}
          >
            <FaBars />
          </button>
          <div className="mobile-title">
            <span className="mobile-menu-name">{getActiveMenuName()}</span>
            <span className="mobile-app-name">Bank Sampah</span>
          </div>
          <div className="mobile-notifications">
            <button className="notification-badge">
              <FaBell />
              {notifications.filter(n => !n.read).length > 0 && (
                <span className="badge-count">
                  {notifications.filter(n => !n.read).length}
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Sidebar Overlay (Mobile) */}
      {(mobileMenuOpen && isMobile) && (
        <div 
          className="sidebar-overlay"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <div 
        className={`sidebar-container ${isCollapsed ? 'collapsed' : ''} ${isMobile ? 'mobile' : ''} ${mobileMenuOpen ? 'mobile-open' : ''}`}
      >
        {/* Sidebar Header */}
        <div className="sidebar-header">
          {!isCollapsed && (
            <div className="logo-container">
              <div className="logo-icon">
                <div className="logo-circle red">
                  <div className="logo-circle orange">
                    <div className="logo-circle yellow"></div>
                  </div>
                </div>
              </div>
              <div className="logo-text">
                <h1 className="app-name">Bank Sampah</h1>
                <p className="app-tagline">Admin Panel</p>
              </div>
            </div>
          )}
          
          {isCollapsed && !isMobile && (
            <div className="collapsed-logo">
              <div className="logo-circle red">
                <div className="logo-circle orange">
                  <div className="logo-circle yellow"></div>
                </div>
              </div>
            </div>
          )}

          {/* Toggle Button */}
          <button 
            className="sidebar-toggle"
            onClick={toggleSidebar}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <FaChevronRight /> : <FaChevronLeft />}
          </button>
        </div>

        {/* User Profile */}
        {!isCollapsed && (
          <div className="user-profile">
            <div className="user-avatar">
              <img 
                src={userData?.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=admin"} 
                alt="User Avatar"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://api.dicebear.com/7.x/avataaars/svg?seed=admin";
                }}
              />
              <div className="user-status"></div>
            </div>
            <div className="user-info">
              
              <p className="user-role">Super Admin</p>
            </div>
            <button className="notification-button">
              <FaBell />
              {notifications.filter(n => !n.read).length > 0 && (
                <span className="notification-dot"></span>
              )}
            </button>
          </div>
        )}

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          <ul className="nav-menu">
            {menu.map((item, index) => {
              const active = isActive(item.path, item.submenu);
              
              return (
                <li 
                  key={index}
                  className={`nav-item ${active ? 'active' : ''} ${item.submenu ? 'has-submenu' : ''}`}
                >
                  <Link 
                    to={item.submenu ? '#' : item.path}
                    className="nav-link"
                    onClick={(e) => {
                      if (item.submenu) {
                        e.preventDefault();
                        toggleSubmenu(item.name);
                        if (isMobile) {
                          // Auto close mobile menu when selecting submenu item on mobile
                        }
                      } else if (isMobile) {
                        setMobileMenuOpen(false);
                      }
                    }}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {!isCollapsed && (
                      <>
                        <span className="nav-text">{item.name}</span>
                        <div className="nav-badges">
                          {item.badge && (
                            <span className="nav-badge">{item.badge}</span>
                          )}
                          {item.count !== undefined && (
                            <span className="nav-count">{item.count}</span>
                          )}
                          {item.submenu && (
                            <span className="submenu-arrow">
                              {activeSubmenu === item.name ? <FaChevronLeft /> : <FaChevronRight />}
                            </span>
                          )}
                        </div>
                      </>
                    )}
                  </Link>

                  {/* Submenu */}
                  {item.submenu && !isCollapsed && activeSubmenu === item.name && (
                    <ul className="submenu">
                      {item.submenu.map((subItem, subIndex) => (
                        <li key={subIndex}>
                          <Link 
                            to={subItem.path}
                            className={`submenu-link ${location.pathname === subItem.path ? 'active' : ''}`}
                            onClick={() => {
                              if (isMobile) {
                                setMobileMenuOpen(false);
                              }
                            }}
                          >
                            <span className="submenu-icon">•</span>
                            {subItem.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Quick Stats (Visible only when expanded) */}
       

        {/* Footer with Logout */}
        <div className="sidebar-footer">
          <button 
            className="logout-button"
            onClick={handleLogout}
          >
            <span className="logout-icon">
              <FaSignOutAlt />
            </span>
            {!isCollapsed && <span className="logout-text">Keluar</span>}
          </button>
          
          {!isCollapsed && (
            <div className="version-info">
              <span className="version">v2.1.0</span>
              <span className="copyright">© 2024 Bank Sampah</span>
            </div>
          )}
        </div>

        {/* Collapsed Tooltips */}
        {isCollapsed && !isMobile && (
          <div className="collapsed-tooltips">
            {menu.map((item, index) => (
              <div 
                key={index}
                className="tooltip-item"
                data-tooltip={item.name}
              >
                <span className="tooltip-icon">{item.icon}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}