import { Link, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "../hooks/useAuth";
import { useAppDispatch, useAppSelector, selectNotifications, selectUnreadCount } from "../store/hooks";
import { markAllRead } from "../store/notificationsSlice";
import "../styles/navbar.css";
import { Menu, Settings } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import NudgeBell from "./ui/NudgeBell";
import { smooth, snappy } from "../lib/motion";

const NAV_LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/add-transaction", label: "Add" },
  { to: "/expenses", label: "Expenses" },
  { to: "/recurring", label: "Recurring" },
  { to: "/budgets", label: "Budgets" },
  { to: "/groups", label: "Groups", matchPrefix: true },
];

function Navbar() {
  const location = useLocation();

  const { user } = useAuth();

  const notifications = useAppSelector(selectNotifications);
  const unreadCount = useAppSelector(selectUnreadCount);
  const dispatch = useAppDispatch();
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleBellClick = () => {
    setShowDropdown(!showDropdown);
    if (!showDropdown && unreadCount > 0) {
      dispatch(markAllRead()).unwrap().catch(() => console.error("Failed to mark notifications as read"));
    }
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <nav className="navbar hide-below-md">
      <div className="navbar-inner">
        <div className="nav-left">
          <div className="logo">SE</div>
          <Link to="/" className="brand">SmartExpense</Link>
        </div>

        {user ? (
          <>
            <div className={`nav-links ${mobileMenuOpen ? 'active' : ''}`}>
              {NAV_LINKS.map(({ to, label, matchPrefix }) => {
                const active = matchPrefix ? location.pathname.startsWith(to) : location.pathname === to;
                return (
                  <Link
                    key={to}
                    to={to}
                    className={active ? "active" : ""}
                    aria-current={active ? "page" : undefined}
                    onClick={closeMobileMenu}
                  >
                    {active && (
                      <motion.span layoutId="nav-pill" className="nav-pill" transition={snappy} aria-hidden="true" />
                    )}
                    <span className="nav-link-label">{label}</span>
                  </Link>
                );
              })}
            </div>

            <button
              className="menu-toggle"
              onClick={toggleMobileMenu}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu size={20} aria-hidden="true" />
            </button>

            <div className="nav-right">
              <div className="notification-wrapper" ref={dropdownRef}>
                <button
                  className="notification-bell"
                  onClick={handleBellClick}
                  aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
                  aria-expanded={showDropdown}
                >
                  <NudgeBell count={unreadCount} badgeClassName="notification-badge" />
                </button>

                <AnimatePresence>
                  {showDropdown && (
                    <motion.div
                      key="notification-dropdown"
                      className="notification-dropdown"
                      style={{ originX: 1, originY: 0 }}
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1, transition: smooth }}
                      exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12 } }}
                    >
                      <div className="dropdown-header">Notifications</div>
                      <div className="dropdown-list">
                        {notifications.length === 0 ? (
                          <div className="empty-state">No new notifications</div>
                        ) : (
                          notifications.map((n) => (
                            <div key={n._id} className={`dropdown-item ${n.isRead ? 'read' : 'unread'}`}>
                              {n.message}
                              <span className="notification-time">
                                {new Date(n.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Swap the logout button for a link to the new settings page */}
              <Link
                to="/settings"
                className={`nav-auth-link nav-settings-link ${location.pathname === "/settings" ? "active" : ""}`}
                aria-current={location.pathname === "/settings" ? "page" : undefined}
              >
                <Settings size={16} aria-hidden="true" /> Settings
              </Link>
            </div>
          </>
        ) : (
          <div className="nav-right">
            <Link to="/login" className="nav-auth-link login">Login</Link>
            <Link to="/signup" className="nav-auth-link signup">Signup</Link>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;