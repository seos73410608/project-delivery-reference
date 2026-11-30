
import {
  LayoutDashboard,
  FolderKanban,
  Building2,
  Network,
  FileText,
  Settings,
  Activity,
  Database,
  ClipboardList,
  ListTodo,
  CalendarDays,
  CircleAlert,
  ShieldAlert,
  Paperclip,
  BarChart3,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react';

import {
  NavLink,
  useLocation,
} from 'react-router-dom';

import './Sidebar.css';

interface MenuItem {
  label: string;
  path: string;
  icon: LucideIcon;
  matchPaths?: string[];
}

interface MenuGroup {
  title?: string;
  items: MenuItem[];
}

const menuGroups: MenuGroup[] = [
  {
    items: [
      {
        label: 'Dashboard',
        path: '/',
        icon: LayoutDashboard,
      },
      {
        label: 'Project',
        path: '/project',
        icon: FolderKanban,
      },
    ],
  },
  {
    title: '기준정보 관리',
    items: [
      {
        label: 'Company',
        path: '/company',
        icon: Building2,
      },
      {
        label: 'Organization',
        path: '/organization',
        icon: Network,
        matchPaths: ['/company/'],
      },
      {
        label: 'Contract',
        path: '/contract',
        icon: FileText,
      },
    ],
  },
  {
    title: '운영 관리',
    items: [
      {
        label: 'Operation',
        path: '/operation',
        icon: Activity,
      },
      {
        label: 'CMDB',
        path: '/cmdb',
        icon: Database,
      },
    ],
  },
  {
    title: '프로젝트 수행 관리',
    items: [
      {
        label: 'WBS',
        path: '/wbs',
        icon: ClipboardList,
      },
      {
        label: 'Task',
        path: '/task',
        icon: ListTodo,
      },
      {
        label: 'Schedule',
        path: '/schedule',
        icon: CalendarDays,
      },
      {
        label: 'Issue',
        path: '/issue',
        icon: CircleAlert,
      },
      {
        label: 'Risk',
        path: '/risk',
        icon: ShieldAlert,
      },
      {
        label: 'Evidence',
        path: '/evidence',
        icon: Paperclip,
      },
    ],
  },
  {
    items: [
      {
        label: 'Report',
        path: '/report',
        icon: BarChart3,
      },
      {
        label: 'Admin',
        path: '/admin',
        icon: Settings,
      },
    ],
  },
];

function Sidebar() {
  const location = useLocation();

  const isMenuActive = (menu: MenuItem): boolean => {
    if (menu.path === '/') {
      return location.pathname === '/';
    }

    if (
      location.pathname === menu.path ||
      location.pathname.startsWith(`${menu.path}/`)
    ) {
      return true;
    }

    return (
      menu.matchPaths?.some((path) =>
        location.pathname.startsWith(path),
      ) ?? false
    );
  };

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {menuGroups.map((group, groupIndex) => (
          <div
            key={group.title ?? `group-${groupIndex}`}
            className="sidebar-group"
          >
            {group.title && (
              <div className="sidebar-group-title">
                {group.title}
              </div>
            )}

            <ul className="sidebar-menu">
              {group.items.map((menu) => {
                const Icon = menu.icon;
                const active = isMenuActive(menu);

                return (
                  <li
                    key={menu.path}
                    className="sidebar-menu-item"
                  >
                    <NavLink
                      to={menu.path}
                      end={menu.path === '/'}
                      className={({ isActive }) =>
                        `sidebar-link ${
                          active || isActive ? 'active' : ''
                        }`
                      }
                    >
                      <Icon
                        size={18}
                        strokeWidth={1.8}
                        className="sidebar-icon"
                      />

                      <span className="sidebar-label">
                        {menu.label}
                      </span>

                      {active && (
                        <ChevronRight
                          size={15}
                          className="sidebar-active-indicator"
                        />
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
