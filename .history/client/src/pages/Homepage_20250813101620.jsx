export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center text-center mt-20 p-6">
      <h1 className="text-4xl font-bold text-blue-700 mb-4">Welcome to Devotional Journal</h1>
      <p className="max-w-xl text-gray-600 mb-6">
        Keep track of your daily Bible readings, reflections, and prayers in one place.
        Build a personal spiritual record that you can revisit anytime.
      </p>
      <a
        href="/register"
        className="bg-blue-600 text-white px-6 py-3 rounded shadow hover:bg-blue-700"
      >
        Get Started
      </a>
    </div>
  );
}
