import { BookOpen, Heart, Send, Calendar, ArrowLeft } from 'lucide-react';

export default function ViewEntry() {
  // Mock data - replace with actual props or state
  const entry = {
    scripture: "John 3:16",
    reflection: "This verse reminds me of God's incredible love for humanity. The word 'whoever' is so powerful - it means that no matter who I am, where I come from, or what I've done, God's love is available to me. The sacrifice of Jesus wasn't just for some people, but for everyone who believes. Today I'm reflecting on what it truly means to believe and how that belief should transform my daily life.",
    prayer: "Dear Heavenly Father, thank You for Your amazing love that You demonstrated through Jesus. Help me to truly understand the depth of Your sacrifice and to live each day in gratitude for the gift of eternal life. I pray for those in my life who don't yet know You, that they would come to understand this same love. Guide me to be a reflection of Your love to others. Amen.",
    date: "November 15, 2024"
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 py-12 px-6">
      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-32 left-20 w-20 h-20 bg-gradient-to-br from-amber-200/20 to-orange-200/20 rounded-full blur-xl"></div>
        <div className="absolute bottom-40 right-20 w-16 h-16 bg-gradient-to-br from-rose-200/20 to-pink-200/20 rounded-full blur-xl"></div>
      </div>

      <div className="relative max-w-3xl mx-auto">
        {/* Back Button */}
        <button className="group mb-6 flex items-center text-gray-600 hover:text-amber-700 transition-colors duration-300">
          <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
          <span className="font-medium">Back to Entries</span>
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-white to-amber-50 rounded-full shadow-xl border border-amber-100 mb-4">
            <BookOpen className="w-8 h-8 text-amber-600" />
          </div>
          <h1 className="text-4xl font-light text-gray-800 mb-2">
            Sacred <span className="font-medium text-amber-700">Entry</span>
          </h1>
          <div className="flex items-center justify-center text-gray-600/80 font-light">
            <Calendar className="w-4 h-4 mr-2" />
            {entry.date}
          </div>
        </div>

        {/* Entry Container */}
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/50">
          <div className="space-y-8">
            {/* Scripture Section */}
            <div className="group">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center mr-4">
                  <BookOpen className="w-5 h-5 text-amber-700" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-800">Scripture</h2>
              </div>
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-2xl border border-amber-100">
                <p className="text-xl font-medium text-amber-800 text-center italic">
                  "{entry.scripture}"
                </p>
              </div>
            </div>

            {/* Reflection Section */}
            <div className="group">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-rose-100 to-rose-200 rounded-full flex items-center justify-center mr-4">
                  <Heart className="w-5 h-5 text-rose-700" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-800">Reflection</h2>
              </div>
              <div className="bg-gradient-to-r from-rose-50 to-pink-50 p-6 rounded-2xl border border-rose-100">
                <p className="text-gray-700 leading-relaxed">
                  {entry.reflection}
                </p>
              </div>
            </div>

            {/* Prayer Section */}
            <div className="group">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-100 to-orange-200 rounded-full flex items-center justify-center mr-4">
                  <Send className="w-5 h-5 text-orange-700" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-800">Prayer</h2>
              </div>
              <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-6 rounded-2xl border border-orange-100">
                <p className="text-gray-700 leading-relaxed">
                  {entry.prayer}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <button className="group flex-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 px-6 rounded-2xl font-medium shadow-lg hover:shadow-amber-200/50 transition-all duration-300 transform hover:scale-105">
              <span className="flex items-center justify-center">
                Edit Entry
                <BookOpen className="ml-2 w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
              </span>
            </button>
            <button className="group flex-1 bg-white/80 text-gray-700 py-3 px-6 rounded-2xl font-medium shadow-lg border border-gray-200 hover:bg-gray-50 transition-all duration-300">
              <span className="flex items-center justify-center">
                Share Entry
                <Send className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </span>
            </button>
          </div>

          {/* Inspirational Quote */}
          <div className="mt-8 text-center">
            <p className="text-gray-500/80 italic text-sm font-light">
              "Your word is a lamp for my feet, a light on my path." — Psalm 119:105
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}