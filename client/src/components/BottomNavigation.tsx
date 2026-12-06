import { Link, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { Home, CreditCard, Plus, PieChart, Users } from "lucide-react";
import { pop, snappy } from "../lib/motion";

const MotionLink = motion.create(Link);

const ICON = { size: 20, strokeWidth: 1.75, "aria-hidden": true } as const;

const navItems = [
  { path: "/dashboard", label: "Home", icon: <Home {...ICON} /> },
  { path: "/expenses", label: "Expenses", icon: <CreditCard {...ICON} /> },
  { path: "/add-transaction", label: "Add", isCenter: true },
  { path: "/budgets", label: "Budgets", icon: <PieChart {...ICON} /> },
  { path: "/groups", label: "Groups", icon: <Users {...ICON} /> },
];

export default function BottomNavigation() {
  const location = useLocation();

  return (
    <nav className="bottom-nav hide-from-md" aria-label="Bottom Navigation">
      {navItems.map((item) => {
        const isActive =
          item.path === location.pathname ||
          (item.path === "/groups" && location.pathname.startsWith("/groups"));

        if (item.isCenter) {
          return (
            <MotionLink
              key={item.path}
              to={item.path}
              className={`bottom-nav-item bottom-nav-center ${isActive ? "active-center" : ""}`}
              aria-label="Add transaction"
              aria-current={isActive ? "page" : undefined}
              initial="rest"
              whileHover="hover"
              whileTap="press"
              animate={isActive ? "active" : "rest"}
              variants={{
                rest: { scale: 1 },
                active: { scale: 1.05 },
                hover: { scale: 1.06 },
                press: { scale: 0.92 },
              }}
              transition={pop}
            >
              <motion.span
                className="bottom-nav-center-icon"
                variants={{ rest: { rotate: 0 }, active: { rotate: 0 }, hover: { rotate: 90 }, press: { rotate: 90 } }}
                transition={snappy}
              >
                <Plus size={22} strokeWidth={2.25} aria-hidden="true" />
              </motion.span>
            </MotionLink>
          );
        }

        return (
          <Link
            key={item.path}
            to={item.path}
            className={`bottom-nav-item ${isActive ? "active" : ""}`}
            aria-current={isActive ? "page" : undefined}
          >
            <span className="bottom-nav-icon">
              {isActive && (
                <motion.span layoutId="bottom-nav-pill" className="bottom-nav-pill" transition={snappy} aria-hidden="true" />
              )}
              <motion.span
                className="bottom-nav-glyph"
                animate={{ y: isActive ? -1 : 0, scale: isActive ? 1.06 : 1 }}
                transition={snappy}
              >
                {item.icon}
              </motion.span>
            </span>
            <span className="bottom-nav-label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
