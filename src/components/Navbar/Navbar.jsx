import { useState, useEffect } from "react";
import { 
  FaUserCircle, 
  FaBell, 
  FaSearch, 
  FaCog, 
  FaMoon, 
  FaSun,
  FaChevronDown,
  FaSignOutAlt,
  FaUser,
  FaQuestionCircle
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { auth } from "../../api/firebase";
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState(3);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [unreadNotifications, setUnreadNotifications] = useState([
    { id: 1, title: "Transaksi Baru", message: "User melakukan transaksi baru", time: "5 menit lalu", read: false },
    { id: 2, title: "Jadwal Pengambilan", message: "Jadwal pengambilan besok", time: "1 jam lalu", read: true },
    { id: 3, title: "Poin Target", message: "Poin user mencapai target", time: "2 jam lalu", read: false },
  ]);

  useEffect(() => {
    // Load user data from localStorage or API
    const userData = JSON.parse(localStorage.getItem("userData"));
    if (userData) {
      setUser(userData);
    }

    // Check system dark mode preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDarkMode(prefersDark);
    
    // Apply theme based on preference
    if (prefersDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const handleLogout = async () => {
    try {
      await auth.signOut();
      localStorage.removeItem("userData");
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('darkMode', !isDarkMode);
  };

  const markAllNotificationsAsRead = () => {
    setUnreadNotifications(notifications => 
      notifications.map(notif => ({ ...notif, read: true }))
    );
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      console.log("Searching for:", searchQuery);
      // Implement search logic here
    }
  };

  const getUnreadCount = () => {
    return unreadNotifications.filter(notif => !notif.read).length;
  };

  return (
    <nav className="navbar">
      {/* Left Section - Brand & Search */}
      <div className="navbar-left">
        <div className="navbar-brand">
          <div className="brand-logo">
            <div className="logo-dot red"></div>
            <div className="logo-dot orange"></div>
            <div className="logo-dot yellow"></div>
          </div>
          <h1 className="brand-text">
            Bank <span className="brand-highlight">Sampah</span>
            <span className="brand-subtitle">Admin Panel</span>
          </h1>
        </div>

      </div>

      {/* Right Section - Actions */}
      <div className="navbar-right">

        {/* Profile */}
        <div className="profile-wrapper">
          <button 
            className="profile-button"
            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
          >
            <div className="profile-avatar">
              {user?.photoURL ? (
                <img 
                  src={user.photoURL} 
                  alt={user.displayName || "Admin"}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://api.dicebear.com/7.x/avataaars/svg?seed=" + (user.displayName || "admin");
                  }}
                />
              ) : (
                <FaUserCircle />
              )}
            </div>
            <div className="profile-info">
              <span className="profile-name">{user?.displayName || "Administrator"}</span>
              <span className="profile-role">Super Admin</span>
            </div>
            <FaChevronDown className={`dropdown-arrow ${showProfileDropdown ? 'rotate' : ''}`} />
          </button>

          {/* Profile Dropdown */}
          {showProfileDropdown && (
            <>
              <div 
                className="dropdown-overlay"
                onClick={() => setShowProfileDropdown(false)}
              />
              <div className="profile-dropdown">
                <div className="dropdown-header">
                  <div className="dropdown-profile">
                    <div className="dropdown-avatar">
                      {user?.photoURL ? (
                        <img 
                          src={user.photoURL} 
                          alt={user.displayName || "Admin"}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://api.dicebear.com/7.x/avataaars/svg?seed=" + (user.displayName || "admin");
                          }}
                        />
                      ) : (
                        <FaUserCircle />
                      )}
                    </div>
                    <div className="dropdown-profile-info">
                      <h4 className="dropdown-name">{user?.displayName || "Administrator"}</h4>
                      <span className="dropdown-email">{user?.email || "admin@banksampah.com"}</span>
                      <span className="dropdown-role">Super Administrator</span>
                    </div>
                  </div>
                </div>

                <div className="dropdown-menu">

                  <div className="dropdown-divider"></div>

                  <button 
                    className="dropdown-item logout"
                    onClick={handleLogout}
                  >
                    <FaSignOutAlt />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}