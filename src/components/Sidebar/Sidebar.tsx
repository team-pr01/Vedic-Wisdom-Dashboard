/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-refresh/only-export-components */
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Headphones,
  Landmark,
  HelpCircle,
  Compass,
  ShoppingBag,
  Briefcase,
  Leaf,
  GraduationCap,
  Video,
  Utensils,
  Settings,
  LogOut,
  Siren,
  Newspaper,
  Expand,
  HeartHandshake,
  User,
  CreditCard,
  File,
  ChevronDown,
  Package,
  Store,
  Library,
} from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { IMAGES } from "../../assets";

export type TNavChild = {
  path: string;
  label: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
};

export type TNavItem = {
  path?: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  children?: TNavChild[];
};

export const navItems: TNavItem[] = [
  { path: "/dashboard/home", label: "Dashboard", icon: LayoutDashboard },
  { path: "/dashboard/users", label: "Users", icon: Users },
  { path: "/dashboard/data-center", label: "Data Center", icon: File },
{
    // path: "/dashboard/books",
    label: "Books",
    icon: Library,
    children: [
      { path: "/dashboard/books", label: "Vedic Books", icon: BookOpen },
      { path: "/dashboard/audio-books", label: "Audio Books", icon: Headphones },
    ],
  },
  { path: "/dashboard/temple", label: "Temple", icon: Landmark },
  { path: "/dashboard/quiz", label: "Quiz", icon: HelpCircle },
  {
    // path: "/dashboard/shop",
    label: "Shop",
    icon: ShoppingBag,
    children: [
      {
        path: "/dashboard/shop/products",
        label: "Products",
        icon: Package,
      },
      {
        path: "/dashboard/shop/vendors",
        label: "Vendors",
        icon: Store,
      },
    ],
  },
  
  { path: "/dashboard/job", label: "Job", icon: Briefcase },
  { path: "/dashboard/emergency", label: "Emergency", icon: Siren },
  {
    path: "/dashboard/subscriptions",
    label: "Subscriptions",
    icon: CreditCard,
  },
  { path: "/dashboard/news", label: "News", icon: Newspaper },
  { path: "/dashboard/vastu", label: "Vastu", icon: Compass },
  { path: "/dashboard/consultants", label: "Consultants", icon: User },
  { path: "/dashboard/consultations", label: "Consultations", icon: Briefcase },
  { path: "/dashboard/ayurveda", label: "Ayurveda", icon: Leaf },
  { path: "/dashboard/course", label: "Course", icon: GraduationCap },
  { path: "/dashboard/video", label: "Video", icon: Video },
  { path: "/dashboard/food", label: "Food", icon: Utensils },
  { path: "/dashboard/popup", label: "Popup", icon: Expand },
  {
    path: "/dashboard/projects",
    label: "Projects",
    icon: HeartHandshake,
  },
];

const Sidebar = () => {
  const pathname = useLocation().pathname;

  // Track open dropdowns by parent label/path
  const [openDropdowns, setOpenDropdowns] = useState<string[]>([]);

  // Helper: check if a child path is active (supports nested sub-routes)
  const isChildActive = (childPath: string) =>
    pathname === childPath || pathname.startsWith(`${childPath}/`);

  // Auto-expand any dropdown that has an active child on load / route change
  useEffect(() => {
    const activeParents = navItems
      .filter(
        (item) =>
          item.children?.some((child) => isChildActive(child.path)) ||
          (item.path &&
            item.children &&
            pathname.startsWith(`${item.path}/`))
      )
      .map((item) => item.path || item.label);

    if (activeParents.length > 0) {
      setOpenDropdowns((prev) => {
        const merged = new Set([...prev, ...activeParents]);
        return Array.from(merged);
      });
    }
  }, [pathname]);

  const toggleDropdown = (key: string) => {
    setOpenDropdowns((prev) =>
      prev.includes(key)
        ? prev.filter((item) => item !== key)
        : [...prev, key] // Change to `[key]` if you want only one dropdown open at a time
    );
  };

  const renderNavItem = (item: TNavItem) => {
    const Icon = item.icon;
    const hasChildren = !!item.children && item.children.length > 0;
    const dropdownKey = item.path || item.label;

    // Parent is active if its own path matches OR any child is active
    const isParentOwnActive = item.path ? pathname === item.path : false;
    const isAnyChildActive =
      hasChildren && item.children!.some((child) => isChildActive(child.path));
    const isParentActive = isParentOwnActive || isAnyChildActive;

    const isOpen = openDropdowns.includes(dropdownKey);

    if (hasChildren) {
      return (
        <div key={dropdownKey} className="space-y-1">
          <div
            className={`w-full flex items-center rounded-lg transition-all duration-200 group ${
              isParentActive
                ? "bg-gradient-primary text-white"
                : "text-neutral-20 hover:bg-neutral-50/50"
            }`}
          >
            {/* Main clickable area: navigates (if path) + expands */}
            {item.path ? (
              <Link
                to={item.path}
                onClick={() => {
                  if (!isOpen) toggleDropdown(dropdownKey);
                }}
                className="flex-1 flex items-center space-x-3 px-3 py-2.5 min-w-0"
              >
                <Icon
                  size={20}
                  className={`shrink-0 transition-colors duration-200 ${
                    isParentActive
                      ? "text-white"
                      : "text-neutral-45 group-hover:text-neutral-20"
                  }`}
                />
                <span
                  className={`text-sm font-medium truncate ${
                    isParentActive ? "text-white" : "text-neutral-20"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => toggleDropdown(dropdownKey)}
                className="flex-1 flex items-center space-x-3 px-3 py-2.5 min-w-0 text-left"
              >
                <Icon
                  size={20}
                  className={`shrink-0 transition-colors duration-200 ${
                    isParentActive
                      ? "text-white"
                      : "text-neutral-45 group-hover:text-neutral-20"
                  }`}
                />
                <span
                  className={`text-sm font-medium truncate ${
                    isParentActive ? "text-white" : "text-neutral-20"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            )}

            {/* Chevron toggle button */}
            <button
              type="button"
              aria-expanded={isOpen}
              aria-label={`Toggle ${item.label} submenu`}
              onClick={() => toggleDropdown(dropdownKey)}
              className={`px-2.5 py-2.5 shrink-0 rounded-r-lg transition-colors ${
                isParentActive
                  ? "text-white/90 hover:text-white"
                  : "text-neutral-45 hover:text-neutral-20"
              }`}
            >
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${
                  isOpen ? "rotate-180" : "rotate-0"
                }`}
              />
            </button>
          </div>

          {/* Nested Children */}
          <div
            className={`overflow-hidden transition-all duration-300 ease-in-out ${
              isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
            }`}
          >
            <div className="ml-4 pl-3 border-l border-neutral-100 space-y-1 py-1">
              {item.children!.map((child) => {
                const ChildIcon = child.icon;
                const isChildItemActive = isChildActive(child.path);

                return (
                  <Link
                    key={child.path}
                    to={child.path}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200 group ${
                      isChildItemActive
                        ? "bg-primary-10/10 text-primary-10 font-semibold"
                        : "text-neutral-45 hover:bg-neutral-50/50 hover:text-neutral-20"
                    }`}
                  >
                    {ChildIcon && (
                      <ChildIcon
                        size={16}
                        className={`shrink-0 transition-colors duration-200 ${
                          isChildItemActive
                            ? "text-primary-10"
                            : "text-neutral-45 group-hover:text-neutral-20"
                        }`}
                      />
                    )}
                    <span className="text-sm truncate">{child.label}</span>

                    {isChildItemActive && (
                      <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-10" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // Regular link item (no children)
    const isActive = item.path ? pathname === item.path : false;
    const to = item.path || "#";

    return (
      <Link
        key={to}
        to={to}
        className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
          isActive
            ? "bg-gradient-primary text-white"
            : "text-neutral-20 hover:bg-neutral-50/50"
        }`}
      >
        <Icon
          size={20}
          className={`transition-colors duration-200 ${
            isActive
              ? "text-white"
              : "text-neutral-45 group-hover:text-neutral-20"
          }`}
        />
        <span
          className={`text-sm font-medium ${
            isActive ? "text-white" : "text-neutral-20"
          }`}
        >
          {item.label}
        </span>

        {isActive && (
          <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />
        )}
      </Link>
    );
  };

  const isSettingsActive = pathname === "/settings";

  return (
    <div className="w-72 h-screen top-0 left-0 bg-white border-r border-neutral-55 flex flex-col font-Inter">
      {/* Logo Section */}
      <div className="p-6 border-b border-neutral-55">
        <div className="flex items-center space-x-2">
          <img src={IMAGES.logo} alt="Logo" className="w-11" />
          <span className="text-xl font-bold text-neutral-10 mt-2">
            Vedic Wisdom
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-4 px-3">
        <nav className="space-y-1">
          {navItems.map((item) => renderNavItem(item))}
        </nav>
      </div>

      {/* Settings and Logout Section */}
      <div className="p-4 border-t border-neutral-55 space-y-1">
        {/* Settings Link */}
        <Link
          to="/settings"
          className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
            isSettingsActive
              ? "bg-gradient-primary text-white"
              : "text-neutral-20 hover:bg-neutral-50/50"
          }`}
        >
          <Settings
            size={20}
            className={`transition-colors duration-200 ${
              isSettingsActive
                ? "text-white"
                : "text-neutral-45 group-hover:text-neutral-20"
            }`}
          />
          <span
            className={`text-sm font-medium ${
              isSettingsActive ? "text-white" : "text-neutral-20"
            }`}
          >
            Settings
          </span>
          {isSettingsActive && (
            <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />
          )}
        </Link>

        {/* Logout Button */}
        <button
          onClick={() => {
            console.log("Logout clicked");
          }}
          className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-neutral-20 hover:bg-red-50 group"
        >
          <LogOut
            size={20}
            className="text-neutral-45 group-hover:text-red-500 transition-colors duration-200"
          />
          <span className="text-sm font-medium group-hover:text-red-500 transition-colors duration-200">
            Logout
          </span>
        </button>

        {/* User Profile Summary */}
        <div className="mt-4 pt-4 border-t border-neutral-55">
          <div className="flex items-center space-x-3 px-3">
            <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
              <span className="text-white text-sm font-medium">AD</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-neutral-10 truncate">
                Admin User
              </p>
              <p className="text-xs text-neutral-45 truncate">
                admin@example.com
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;