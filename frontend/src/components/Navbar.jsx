import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Avatar, Dropdown, Space, Menu, Button, Drawer } from 'antd';
import { 
  UserOutlined, 
  LogoutOutlined, 
  DashboardOutlined, 
  HeartOutlined,
  GiftOutlined,
  SettingOutlined,
  MenuOutlined,
  HomeOutlined,
  TrophyOutlined
} from '@ant-design/icons';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const userMenuItems = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      icon: <DashboardOutlined />,
      onClick: () => navigate('/dashboard'),
    },
    {
      key: 'profile',
      label: 'Profile Settings',
      icon: <UserOutlined />,
      onClick: () => navigate('/profile'),
    },
    {
      key: 'subscription',
      label: 'Subscription',
      icon: <SettingOutlined />,
      onClick: () => navigate('/subscription'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      label: 'Logout',
      icon: <LogoutOutlined />,
      onClick: handleLogout,
      danger: true,
    },
  ];

  const isAdmin = user?.email === 'admin@example.com';

  const mobileMenuItems = [
    { key: 'home', label: 'Home', icon: <HomeOutlined />, path: '/' },
    { key: 'charities', label: 'Charities', icon: <HeartOutlined />, path: '/charities' },
    ...(isAuthenticated ? [
      { key: 'dashboard', label: 'Dashboard', icon: <DashboardOutlined />, path: '/dashboard' },
      { key: 'scores', label: 'Scores', icon: <TrophyOutlined />, path: '/scores' },
      { key: 'draws', label: 'Draws', icon: <GiftOutlined />, path: '/draws' },
      { key: 'profile', label: 'Profile', icon: <UserOutlined />, path: '/profile' },
    ] : [
      { key: 'login', label: 'Login', icon: <UserOutlined />, path: '/login' },
      { key: 'register', label: 'Join Now', icon: <HeartOutlined />, path: '/register' },
    ]),
  ];

  return (
    <>
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-lg' : 'bg-white/95 shadow-md'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 group">
              <span className="text-3xl group-hover:scale-110 transition-transform">⛳</span>
              <span className="font-bold text-xl bg-gradient-to-r from-green-600 to-green-500 bg-clip-text text-transparent">
                Golf Charity
              </span>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/charities" className="text-gray-700 hover:text-green-600 transition font-medium">
                <HeartOutlined className="mr-1" /> Charities
              </Link>
              
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="text-gray-700 hover:text-green-600 transition font-medium">
                    Dashboard
                  </Link>
                  <Link to="/scores" className="text-gray-700 hover:text-green-600 transition font-medium">
                    Scores
                  </Link>
                  <Link to="/draws" className="text-gray-700 hover:text-green-600 transition font-medium">
                    <GiftOutlined className="mr-1" /> Draws
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="text-red-600 hover:text-red-700 transition font-medium">
                      Admin
                    </Link>
                  )}
                  <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
                    <Space className="cursor-pointer">
                      <Avatar icon={<UserOutlined />} className="bg-green-500" />
                      <span className="text-gray-700">{user?.email?.split('@')[0]}</span>
                    </Space>
                  </Dropdown>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-gray-700 hover:text-green-600 transition font-medium">
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="bg-green-500 text-white px-5 py-2 rounded-lg hover:bg-green-600 transition shadow-md hover:shadow-lg"
                  >
                    Join Now
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <Button
              className="md:hidden"
              type="text"
              icon={<MenuOutlined />}
              onClick={() => setMobileMenuOpen(true)}
            />
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <Drawer
        title="Menu"
        placement="right"
        onClose={() => setMobileMenuOpen(false)}
        open={mobileMenuOpen}
      >
        <div className="flex flex-col space-y-4">
          {mobileMenuItems.map((item) => (
            <Link
              key={item.key}
              to={item.path}
              className="flex items-center space-x-3 p-3 hover:bg-gray-100 rounded-lg transition"
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
          {isAuthenticated && (
            <button
              onClick={handleLogout}
              className="flex items-center space-x-3 p-3 text-red-600 hover:bg-red-50 rounded-lg transition"
            >
              <LogoutOutlined />
              <span>Logout</span>
            </button>
          )}
        </div>
      </Drawer>
    </>
  );
};

export default Navbar;