import { 
  BookOpen, Home, LayoutDashboard, PenTool, UserPlus, User, Menu, X, Eye 
} from "lucide-react";
import { useState, useEffect } from "react";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem("currentUser");
    if (userData) {
      setCurrentUser(JSON.parse(userData));
    }
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="relative bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 text-white shadow-2xl">
      {/* Soft overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent"></div>

      <div className="relative max-w-7xl mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <a 
            href="/"
            className="group flex items-center space-x-3 font-medium text-xl tracking-wide hover:scale-105 transition-all duration-300"
          >
            <div className="p-2 bg-white/20 backdrop-blur-sm rounded-full group-hover:bg-white/30 transition-colors duration-300">
              <BookOpen className="w-6 h-6" />
            </div>
            <span className="hidden sm:block bg-gradient-to-r from-white to-amber-100 bg-clip-text text-transparent font-light">
              Devotional Journal
            </span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            <a 
              href="/"
              className="group flex items-center space-x-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all duration-300"
            >
              <Home className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
              <span className="font-light">Home</span>
            </a>
            
            <a 
              href="/dashboard"
              className="group flex items-center space-x-2 px-4 py-2 rounded-full hover:bg-white/20 transition-all duration-300"
            >
              <LayoutDashboard className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
              <span className="font-light">Dashboard</span>
            </a>
            
            <a 
              href="/new"
              className="group flex items-center space-x-2 px-4 py-2 rounded-full hover:bg-white/20 transition-all duration-300"
            >
              <PenTool className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
              <span className="font-light">New Entry</span>
            </a>

            <a 
              href="/view"
              className="group flex items-center space-x-2 px-4 py-2 rounded-full hover:bg-white/20 transition-all duration-300"
            >
              <Eye className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
              <span className="font-light">View Entry</span>
            </a>

            {/* Conditionally render Register or Profile */}
            {currentUser ? (
              <a 
                href="/profile"
                className="group flex items-center space-x-2 px-6 py-2 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 border border-white/30 hover:border-white/50 transition-all duration-300 ml-4"
              >
                <User className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
                <span className="font-light">Profile</span>
              </a>
            ) : (
              <a 
                href="/register"
                className="group flex items-center space-x-2 px-6 py-2 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 border border-white/30 hover:border-white/50 transition-all duration-300 ml-4"
              >
                <UserPlus className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
                <span className="font-light">Register</span>
              </a>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className="md:hidden p-2 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors duration-300"
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-gradient-to-b from-amber-600 to-orange-600 shadow-2xl border-t border-white/20 z-50">
            <div className="px-6 py-4 space-y-2">
              <a href="/" onClick={toggleMenu} className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all duration-300">
                <Home className="w-5 h-5" />
                <span className="font-light">Home</span>
              </a>
              
              <a href="/dashboard" onClick={toggleMenu} className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl hover:bg-white/20 transition-all duration-300">
                <LayoutDashboard className="w-5 h-5" />
                <span className="font-light">Dashboard</span>
              </a>
              
              <a href="/new" onClick={toggleMenu} className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl hover:bg-white/20 transition-all duration-300">
                <PenTool className="w-5 h-5" />
                <span className="font-light">New Entry</span>
              </a>

              <a href="/view" onClick={toggleMenu} className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl hover:bg-white/20 transition-all duration-300">
                <Eye className="w-5 h-5" />
                <span className="font-light">View Entry</span>
              </a>

              {/* Conditionally render Register or Profile */}
              {currentUser ? (
                <a href="/profile" onClick={toggleMenu} className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 hover:bg-white/30 transition-all duration-300 mt-2">
                  <User className="w-5 h-5" />
                  <span className="font-light">Profile</span>
                </a>
              ) : (
                <a href="/register" onClick={toggleMenu} className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 hover:bg-white/30 transition-all duration-300 mt-2">
                  <UserPlus className="w-5 h-5" />
                  <span className="font-light">Register</span>
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Subtle bottom glow */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
    </nav>
  );
}

export default Navbar;
