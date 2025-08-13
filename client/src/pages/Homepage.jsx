import { BookOpen, Heart, Calendar, Star, ArrowRight, Sun, Moon, Feather } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-br from-amber-200/30 to-orange-200/30 rounded-full blur-xl"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-gradient-to-br from-rose-200/30 to-pink-200/30 rounded-full blur-xl"></div>
        <div className="absolute bottom-40 left-20 w-28 h-28 bg-gradient-to-br from-orange-200/30 to-amber-200/30 rounded-full blur-xl"></div>
      </div>

      {/* Hero Section */}
      <div className="relative flex flex-col items-center justify-center text-center pt-20 pb-16 px-6">
        {/* Floating Icon */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-amber-300/50 to-orange-300/50 rounded-full blur-lg animate-pulse"></div>
          <div className="relative inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-white to-amber-50 rounded-full shadow-2xl border border-amber-100">
            <BookOpen className="w-12 h-12 text-amber-600" />
          </div>
        </div>

        <h1 className="text-6xl font-light text-gray-800 mb-6 leading-tight tracking-wide">
          Your Sacred
          <span className="block font-medium bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 bg-clip-text text-transparent">
            Devotional Space
          </span>
        </h1>
        
        <p className="max-w-3xl text-xl text-gray-600/80 mb-12 leading-relaxed font-light">
          Create a beautiful sanctuary for your spiritual journey. Nurture your faith with 
          gentle reminders, heartfelt reflections, and meaningful connections to scripture 
          that inspire growth and peace in your daily walk.
        </p>

        {/* Elegant CTA */}
        <div className="flex flex-col sm:flex-row gap-6 mb-16">
          <button className="group relative overflow-hidden bg-gradient-to-r from-amber-500 to-orange-500 text-white px-10 py-5 rounded-full font-medium text-lg shadow-2xl hover:shadow-amber-200/50 transition-all duration-500 transform hover:scale-105">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-rose-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <span className="relative flex items-center">
              Begin Your Journey
              <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
            </span>
          </button>
          
          <button className="group bg-white/70 backdrop-blur-sm text-amber-700 px-10 py-5 rounded-full font-medium text-lg shadow-xl border border-white/50 hover:bg-white/90 hover:shadow-2xl transition-all duration-300">
            <span className="flex items-center">
              Explore Features
              <Sun className="ml-3 w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
            </span>
          </button>
        </div>

        {/* Soft Trust Indicators */}
        <div className="flex flex-col items-center gap-3 text-gray-500/70 mb-20">
          <div className="flex text-amber-400/80">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-5 h-5 fill-current drop-shadow-sm" />
            ))}
          </div>
          <span className="text-sm font-light">Cherished by thousands in their daily devotions</span>
        </div>
      </div>

      {/* Features Section with Warm Cards */}
      <div className="relative max-w-7xl mx-auto px-6 pb-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-light text-gray-800 mb-6">
            Gentle Tools for 
            <span className="font-medium text-amber-700"> Spiritual Growth</span>
          </h2>
          <p className="text-lg text-gray-600/80 max-w-3xl mx-auto font-light leading-relaxed">
            Thoughtfully designed features that support and nurture your personal relationship 
            with God, creating space for reflection, prayer, and deeper understanding.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Feature 1 - Scripture */}
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-100/50 to-orange-100/50 rounded-3xl blur-xl transform group-hover:scale-110 transition-transform duration-500"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-3xl p-10 shadow-xl border border-white/50 hover:bg-white/90 transition-all duration-500">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300">
                <BookOpen className="w-8 h-8 text-amber-600" />
              </div>
              <h3 className="text-2xl font-medium text-gray-800 mb-4">Sacred Reading</h3>
              <p className="text-gray-600/80 leading-relaxed font-light">
                Discover scripture with personalized reading plans that adapt to your rhythm. 
                Track your journey through God's word with gentle progress reminders.
              </p>
            </div>
          </div>

          {/* Feature 2 - Reflection */}
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-br from-rose-100/50 to-pink-100/50 rounded-3xl blur-xl transform group-hover:scale-110 transition-transform duration-500"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-3xl p-10 shadow-xl border border-white/50 hover:bg-white/90 transition-all duration-500">
              <div className="w-16 h-16 bg-gradient-to-br from-rose-100 to-pink-100 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300">
                <Feather className="w-8 h-8 text-rose-600" />
              </div>
              <h3 className="text-2xl font-medium text-gray-800 mb-4">Heart Reflections</h3>
              <p className="text-gray-600/80 leading-relaxed font-light">
                Pour out your heart in a private, sacred space. Capture divine insights, 
                moments of clarity, and spiritual revelations as they unfold.
              </p>
            </div>
          </div>

          {/* Feature 3 - Prayer */}
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-100/50 to-amber-100/50 rounded-3xl blur-xl transform group-hover:scale-110 transition-transform duration-500"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-3xl p-10 shadow-xl border border-white/50 hover:bg-white/90 transition-all duration-500">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-100 to-amber-100 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300">
                <Heart className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-2xl font-medium text-gray-800 mb-4">Prayer Garden</h3>
              <p className="text-gray-600/80 leading-relaxed font-light">
                Tend to your prayer life with gentle reminders and answered prayer celebrations. 
                Watch God's faithfulness unfold through your documented journey.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Testimonial - Soft and Warm */}
      <div className="relative bg-gradient-to-r from-amber-100/30 via-orange-100/30 to-rose-100/30 py-20">
        <div className="absolute inset-0 bg-white/40 backdrop-blur-sm"></div>
        <div className="relative max-w-5xl mx-auto px-6 text-center">
          <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/50">
            <div className="w-20 h-20 bg-gradient-to-br from-amber-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-8">
              <Moon className="w-10 h-10 text-amber-600" />
            </div>
            
            <div className="flex justify-center text-amber-400/80 mb-6">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-6 h-6 fill-current drop-shadow-sm" />
              ))}
            </div>
            
            <blockquote className="text-2xl text-gray-700/80 italic mb-8 font-light leading-relaxed">
              "This beautiful space has become my daily sanctuary. The gentle design 
              and thoughtful features create such a peaceful environment for connecting 
              with God. It truly feels like a sacred companion on my spiritual journey."
            </blockquote>
            
            <div className="flex items-center justify-center">
              <div className="w-16 h-16 bg-gradient-to-br from-rose-100 to-pink-100 rounded-full flex items-center justify-center mr-6 shadow-lg">
                <Heart className="w-8 h-8 text-rose-500" />
              </div>
              <div className="text-left">
                <p className="font-medium text-gray-800 text-lg">Sarah Grace</p>
                <p className="text-gray-600/80 text-sm font-light">Daily Devotion Keeper</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA - Warm and Inviting */}
      <div className="relative py-24 bg-gradient-to-br from-amber-600 via-orange-600 to-rose-600 text-white text-center overflow-hidden">
        {/* Soft overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        
        {/* Floating elements */}
        <div className="absolute top-10 left-1/4 w-20 h-20 bg-white/10 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute bottom-10 right-1/4 w-16 h-16 bg-white/10 rounded-full blur-xl animate-pulse delay-1000"></div>
        
        <div className="relative max-w-5xl mx-auto px-6">
          <h2 className="text-5xl font-light mb-6 tracking-wide">Ready to Begin?</h2>
          <p className="text-2xl text-white/90 mb-12 font-light leading-relaxed">
            Step into your personal sanctuary and discover the joy of 
            <br className="hidden sm:block" />
            intentional spiritual growth
          </p>
          
          <button className="group relative overflow-hidden bg-white/90 backdrop-blur-sm text-amber-700 px-12 py-6 rounded-full font-medium text-xl shadow-2xl hover:bg-white hover:shadow-white/20 transition-all duration-500 transform hover:scale-105">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-50 to-orange-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <span className="relative">Create Your Sacred Space - Free Forever</span>
          </button>
          
          <p className="text-white/80 text-sm mt-6 font-light">
            No commitments • Begin your journey in moments • Always private and secure
          </p>
        </div>
      </div>
    </div>
  );
}