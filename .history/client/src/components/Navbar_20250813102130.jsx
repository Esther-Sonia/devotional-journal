import { BookOpen, Home, LayoutDashboard, PenTool, UserPlus, Menu, X } from "lucide-react";
import { useState } from "react";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleNavClick = (path) => {
    // In a real app, you would use react-router-dom's Link component
    // For now, this is a placeholder that shows the intended behavior
    console.log(`Navigate to: ${path}`);
    setIsMenuOpen(false);
  };

  return (
    <nav className="relative bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 text-white shadow-2xl">
      {/* Soft overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent"></div>
      
      <div className="relative max-w-7xl mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <button 
            onClick={() => handleNavClick('/')}
            className="group flex items-center space-x-3 font-medium text-xl tracking-wide hover:scale-105 transition-all duration-300"
          >
            <div className="p-2 bg-white/20 backdrop-blur-sm rounded-full group-hover:bg-white/30 transition-colors duration-300">
              <BookOpen className="w-6 h-6" />
            </div>
            <span className="hidden sm:block bg-gradient-to-r from-white to-amber-100 bg-clip-text text-transparent font-light">
              Sacred Journal
            </span>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            <button 
              onClick={() => handleNavClick('/')}
              className="group flex items-center space-x-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all duration-300"
            >
              <Home className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
              <span className="font-light">Home</span>
            </button>
            
            <button 
              onClick={() => handleNavClick('/dashboard')}
              className="group flex items-center space-x-2 px-4 py-2 rounded-full hover:bg-white/20 transition-all duration-300"
            >
              <LayoutDashboard className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
              <span className="font-light">Dashboard</span>
            </button>
            
            <button 
              onClick={() => handleNavClick('/new')}
              className="group flex items-center space-x-2 px-4 py-2 rounded-full hover:bg-white/20 transition-all duration-300"
            >
              <PenTool className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
              <span className="font-light">New Entry</span>
            </button>
            
            <button 
              onClick={() => handleNavClick('/register')}
              className="group flex items-center space-x-2 px-6 py-2 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 border border-white/30 hover:border-white/50 transition-all duration-300 ml-4"
            >
              <UserPlus className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
              <span className="font-light">Get Started</span>
            </button>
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
              <button 
                onClick={() => handleNavClick('/')}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all duration-300"
              >
                <Home className="w-5 h-5" />
                <span className="font-light">Home</span>
              </button>
              
              <button 
                onClick={() => handleNavClick('/dashboard')}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl hover:bg-white/20 transition-all duration-300"
              >
                <LayoutDashboard className="w-5 h-5" />
                <span className="font-light">Dashboard</span>
              </button>
              
              <button 
                onClick={() => handleNavClick('/new')}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl hover:bg-white/20 transition-all duration-300"
              >
                <PenTool className="w-5 h-5" />
                <span className="font-light">New Entry</span>
              </button>
              
              <button 
                onClick={() => handleNavClick('/register')}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 hover:bg-white/30 transition-all duration-300 mt-2"
              >
                <UserPlus className="w-5 h-5" />
                <span className="font-light">Get Started</span>
              </button>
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