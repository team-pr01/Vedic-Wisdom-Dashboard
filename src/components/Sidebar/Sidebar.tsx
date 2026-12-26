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
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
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
    label: "Shop",
    icon: ShoppingBag,
    children: [
      { path: "/dashboard/shop/products", label: "Products", icon: Package },
      { path: "/dashboard/shop/vendors", label: "Vendors", icon: Store },
    ],
  },
  { path: "/dashboard/job", label: "Job", icon: Briefcase },
  { path: "/dashboard/emergency", label: "Emergency", icon: Siren },
  { path: "/dashboard/subscriptions", label: "Subscriptions", icon: CreditCard },
  { path: "/dashboard/news", label: "News", icon: Newspaper },
  { path: "/dashboard/vastu", label: "Vastu", icon: Compass },
  { path: "/dashboard/consultants", label: "Consultants", icon: User },
  { path: "/dashboard/consultations", label: "Consultations", icon: Briefcase },
  { path: "/dashboard/ayurveda", label: "Ayurveda", icon: Leaf },
  { path: "/dashboard/course", label: "Course", icon: GraduationCap },
  { path: "/dashboard/video", label: "Video", icon: Video },
  { path: "/dashboard/food", label: "Food", icon: Utensils },
  { path: "/dashboard/popup", label: "Popup", icon: Expand },
  { path: "/dashboard/projects", label: "Projects", icon: HeartHandshake },
];

const SECTIONS = [
  {
    title: "Overview",
    items: [
      { path: "/dashboard/home", label: "Dashboard", icon: LayoutDashboard },
      { path: "/dashboard/users", label: "Users", icon: Users },
      { path: "/dashboard/data-center", label: "Data Center", icon: File },
    ],
  },
  {
    title: "Content",
    items: [
      {
        label: "Books",
        icon: Library,
        children: [
          { path: "/dashboard/books", label: "Vedic Books", icon: BookOpen },
          {
            path: "/dashboard/audio-books",
            label: "Audio Books",
            icon: Headphones,
          },
        ],
      },
      { path: "/dashboard/news", label: "News", icon: Newspaper },
      { path: "/dashboard/quiz", label: "Quiz", icon: HelpCircle },
      { path: "/dashboard/course", label: "Course", icon: GraduationCap },
      { path: "/dashboard/video", label: "Video", icon: Video },
      { path: "/dashboard/ayurveda", label: "Ayurveda", icon: Leaf },
      { path: "/dashboard/food", label: "Food", icon: Utensils },
      { path: "/dashboard/vastu", label: "Vastu", icon: Compass },
      { path: "/dashboard/popup", label: "Popup", icon: Expand },
    ],
  },
  {
    title: "Commerce",
    items: [
      {
        label: "Shop",
        icon: ShoppingBag,
        children: [
          { path: "/dashboard/shop/products", label: "Products", icon: Package },
          { path: "/dashboard/shop/vendors", label: "Vendors", icon: Store },
        ],
      },
      {
        path: "/dashboard/subscriptions",
        label: "Subscriptions",
        icon: CreditCard,
      },
      { path: "/dashboard/job", label: "Job", icon: Briefcase },
    ],
  },
  {
    title: "Services",
    items: [
      { path: "/dashboard/temple", label: "Temple", icon: Landmark },
      { path: "/dashboard/consultants", label: "Consultants", icon: User },
      {
        path: "/dashboard/consultations",
        label: "Consultations",
        icon: Briefcase,
      },
      { path: "/dashboard/projects", label: "Projects", icon: HeartHandshake },
      { path: "/dashboard/emergency", label: "Emergency", icon: Siren },
    ],
  },
];

const Sidebar = () => {
  const pathname = useLocation().pathname;

  // Persisted collapse state
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem("sidebar-collapsed") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("sidebar-collapsed", String(collapsed));
    } catch {
      /* ignore */
    }
  }, [collapsed]);

  // Accordion: only one dropdown open in expanded mode
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  // Rail-mode flyout dropdown state
  const [hoveredFlyout, setHoveredFlyout] = useState<string | null>(null);
  const flyoutTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isChildActive = (childPath: string) =>
    pathname === childPath || pathname.startsWith(`${childPath}/`);

  // Auto-open the parent containing the active route
  useEffect(() => {
    const activeParent = navItems.find(
      (item) =>
        item.children?.some((child) => isChildActive(child.path)) ||
        (item.path && item.children && pathname.startsWith(`${item.path}/`))
    );

    if (activeParent && !collapsed) {
      setOpenDropdown(activeParent.path || activeParent.label);
    }
  }, [pathname, collapsed]);

  const toggleDropdown = (key: string) => {
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  const openFlyout = (key: string) => {
    if (flyoutTimer.current) clearTimeout(flyoutTimer.current);
    setHoveredFlyout(key);
  };

  const closeFlyout = () => {
    flyoutTimer.current = setTimeout(() => setHoveredFlyout(null), 150);
  };

  const renderNavItem = (item: TNavItem) => {
    const Icon = item.icon;
    const hasChildren = !!item.children && item.children.length > 0;
    const dropdownKey = item.path || item.label;

    const isParentOwnActive = item.path ? pathname === item.path : false;
    const isAnyChildActive =
      hasChildren && item.children!.some((child) => isChildActive(child.path));
    const isParentActive = isParentOwnActive || isAnyChildActive;
    const isOpen = openDropdown === dropdownKey;

    // ---------------- COLLAPSED (RAIL) MODE ----------------
    if (collapsed) {
      return (
        <div
          key={dropdownKey}
          className="relative"
          onMouseEnter={() => hasChildren && openFlyout(dropdownKey)}
          onMouseLeave={closeFlyout}
        >
          {item.path ? (
            <Link
              to={item.path}
              className={`group relative flex items-center justify-center w-11 h-11 mx-auto rounded-xl transition-all duration-200 ${
                isParentActive
                  ? "bg-gradient-to-br from-primary-10 to-primary-10/70 text-white shadow-lg shadow-primary-10/30"
                  : "text-neutral-400 hover:bg-white/[0.08] hover:text-white"
              }`}
              aria-label={item.label}
            >
              <Icon size={19} />
              {isParentActive && (
                <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-primary-10" />
              )}
              {/* Tooltip */}
              <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-neutral-900 text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all duration-200 z-50 shadow-xl border border-white/10">
                {item.label}
              </span>
            </Link>
          ) : (
            <button
              type="button"
              className={`group relative flex items-center justify-center w-11 h-11 mx-auto rounded-xl transition-all duration-200 ${
                isParentActive
                  ? "bg-gradient-to-br from-primary-10 to-primary-10/70 text-white shadow-lg shadow-primary-10/30"
                  : "text-neutral-400 hover:bg-white/[0.08] hover:text-white"
              }`}
              aria-label={item.label}
            >
              <Icon size={19} />
              {isParentActive && (
                <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-primary-10" />
              )}
              {/* Tooltip */}
              <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-neutral-900 text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all duration-200 z-50 shadow-xl border border-white/10">
                {item.label}
              </span>
            </button>
          )}

          {/* Flyout submenu on hover */}
          {hasChildren && hoveredFlyout === dropdownKey && (
            <div
              className="absolute left-full top-0 ml-2 w-52 rounded-xl bg-[#111827] border border-white/10 shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-left-2 duration-150"
              onMouseEnter={() => openFlyout(dropdownKey)}
              onMouseLeave={closeFlyout}
            >
              <p className="px-2.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-neutral-500">
                {item.label}
              </p>
              {item.children!.map((child) => {
                const ChildIcon = child.icon;
                const isChildItemActive = isChildActive(child.path);
                return (
                  <Link
                    key={child.path}
                    to={child.path}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition-colors ${
                      isChildItemActive
                        ? "bg-primary-10/20 text-primary-10 font-medium"
                        : "text-neutral-300 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    {ChildIcon && <ChildIcon size={14} />}
                    {child.label}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    // ---------------- EXPANDED MODE ----------------
    if (hasChildren) {
      return (
        <div key={dropdownKey}>
          <div
            className={`group relative flex items-center rounded-xl transition-all duration-200 ${
              isParentActive
                ? "bg-gradient-to-r from-primary-10 to-primary-10/80 text-white shadow-lg shadow-primary-10/20"
                : "text-neutral-300 hover:bg-white/[0.06] hover:text-white"
            }`}
          >
            {isParentActive && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-white/90" />
            )}

            {item.path ? (
              <Link
                to={item.path}
                onClick={() => {
                  if (!isOpen) toggleDropdown(dropdownKey);
                }}
                className="flex-1 flex items-center gap-3 px-3.5 py-2.5 min-w-0"
              >
                <Icon
                  size={18}
                  className={`shrink-0 transition-colors ${
                    isParentActive
                      ? "text-white"
                      : "text-neutral-400 group-hover:text-white"
                  }`}
                />
                <span className="text-[13.5px] font-medium truncate">
                  {item.label}
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => toggleDropdown(dropdownKey)}
                className="flex-1 flex items-center gap-3 px-3.5 py-2.5 min-w-0 text-left"
              >
                <Icon
                  size={18}
                  className={`shrink-0 transition-colors ${
                    isParentActive
                      ? "text-white"
                      : "text-neutral-400 group-hover:text-white"
                  }`}
                />
                <span className="text-[13.5px] font-medium truncate">
                  {item.label}
                </span>
              </button>
            )}

            <button
              type="button"
              aria-expanded={isOpen}
              aria-label={`Toggle ${item.label} submenu`}
              onClick={() => toggleDropdown(dropdownKey)}
              className={`px-2.5 py-2.5 shrink-0 rounded-r-xl transition-colors ${
                isParentActive
                  ? "text-white/90 hover:text-white"
                  : "text-neutral-500 hover:text-white"
              }`}
            >
              <ChevronDown
                size={15}
                className={`transition-transform duration-300 ${
                  isOpen ? "rotate-180" : "rotate-0"
                }`}
              />
            </button>
          </div>

          {/* Accordion submenu */}
          <div
            className={`overflow-hidden transition-all duration-300 ease-in-out ${
              isOpen ? "max-h-96 opacity-100 mt-1" : "max-h-0 opacity-0"
            }`}
          >
            <div className="ml-5 pl-3 border-l border-white/10 space-y-0.5 py-1">
              {item.children!.map((child) => {
                const ChildIcon = child.icon;
                const isChildItemActive = isChildActive(child.path);

                return (
                  <Link
                    key={child.path}
                    to={child.path}
                    className={`group flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all duration-200 ${
                      isChildItemActive
                        ? "bg-white/[0.08] text-white font-medium"
                        : "text-neutral-400 hover:bg-white/[0.04] hover:text-neutral-200"
                    }`}
                  >
                    {ChildIcon && (
                      <ChildIcon
                        size={14}
                        className={`shrink-0 transition-colors ${
                          isChildItemActive
                            ? "text-primary-10"
                            : "text-neutral-500 group-hover:text-neutral-300"
                        }`}
                      />
                    )}
                    <span className="text-[13px] truncate">{child.label}</span>
                    {isChildItemActive && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-10" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    const isActive = item.path ? pathname === item.path : false;
    const to = item.path || "#";

    return (
      <Link
        key={to}
        to={to}
        className={`group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 ${
          isActive
            ? "bg-gradient-to-r from-primary-10 to-primary-10/80 text-white shadow-lg shadow-primary-10/20"
            : "text-neutral-300 hover:bg-white/[0.06] hover:text-white"
        }`}
      >
        {isActive && (
          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-white/90" />
        )}
        <Icon
          size={18}
          className={`shrink-0 transition-colors ${
            isActive ? "text-white" : "text-neutral-400 group-hover:text-white"
          }`}
        />
        <span className="text-[13.5px] font-medium truncate">{item.label}</span>
        {isActive && (
          <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/90" />
        )}
      </Link>
    );
  };

  const isSettingsActive = pathname === "/settings";

  return (
    <aside
      className={`relative h-screen sticky top-0 flex flex-col bg-[#1C2542] text-white font-Inter border-r border-white/[0.06] transition-[width] duration-300 ease-in-out shrink-0 ${
        collapsed ? "w-[76px]" : "w-[272px]"
      }`}
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 bg-primary-10/20 blur-[80px] rounded-full" />

      {/* Brand + Collapse Toggle */}
      <div
        className={`relative flex items-center ${
          collapsed ? "flex-col gap-3 px-3 py-4" : "justify-between px-5 pt-5 pb-4"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
            <img src={IMAGES.logo} alt="Logo" className="w-8 h-8 object-contain" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-[15px] font-semibold tracking-tight truncate">
                Vedic Wisdom
              </p>
              <p className="text-[11px] text-neutral-50 flex items-center gap-1">
                <Sparkles size={10} className="text-primary-10" />
                Admin Console
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.08] transition-colors shrink-0"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      <div className="mx-4 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Navigation */}
      <div
        className={`flex-1 overflow-y-auto sidebar-scroll py-4 space-y-5 ${
          collapsed ? "px-2" : "px-3"
        }`}
      >
        {SECTIONS.map((section) => (
          <div key={section.title}>
            {!collapsed && (
              <p className="px-3.5 mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-neutral-50/70">
                {section.title}
              </p>
            )}
            {collapsed && (
              <div className="mx-auto w-6 h-px bg-white/10 mb-2" />
            )}
            <nav className={collapsed ? "space-y-1.5" : "space-y-1"}>
              {section.items.map((item) => renderNavItem(item))}
            </nav>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="relative border-t border-white/[0.06] p-3 space-y-1">
        <Link
          to="/settings"
          className={`group relative flex items-center rounded-xl transition-all duration-200 ${
            collapsed ? "justify-center w-11 h-11 mx-auto" : "gap-3 px-3.5 py-2.5"
          } ${
            isSettingsActive
              ? "bg-gradient-to-r from-primary-10 to-primary-10/80 text-white shadow-lg shadow-primary-10/20"
              : "text-neutral-300 hover:bg-white/[0.06] hover:text-white"
          }`}
          aria-label="Settings"
        >
          <Settings
            size={18}
            className={`transition-colors ${
              isSettingsActive
                ? "text-white"
                : "text-neutral-400 group-hover:text-white"
            }`}
          />
          {!collapsed && <span className="text-[13.5px] font-medium">Settings</span>}
        </Link>

        {/* Profile + Logout */}
        {collapsed ? (
          <div className="flex flex-col items-center gap-2 mt-2">
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-10 to-primary-10/60 flex items-center justify-center text-white text-xs font-semibold">
                AD
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0B0F1A]" />
            </div>
            <button
              onClick={() => console.log("Logout clicked")}
              title="Logout"
              className="p-2 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <div className="mt-2 p-2 rounded-xl bg-white/[0.04] border border-white/[0.06]">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-10 to-primary-10/60 flex items-center justify-center text-white text-xs font-semibold">
                  AD
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0B0F1A]" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-white truncate">
                  Admin User
                </p>
                <p className="text-[11px] text-neutral-500 truncate">
                  admin@example.com
                </p>
              </div>

              <button
                onClick={() => console.log("Logout clicked")}
                title="Logout"
                className="p-2 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;