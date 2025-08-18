export default function NewEntry() {
  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">New Devotional Entry</h2>
      <form className="space-y-4">
        <input
          type="text"
          placeholder="Scripture verse (e.g. John 3:16)"
          className="w-full p-2 border rounded"
        />
        <textarea
          placeholder="Reflection..."
          className="w-full p-2 border rounded h-28"
        />
        <textarea
          placeholder="Prayer..."
          className="w-full p-2 border rounded h-20"
        />
        <button className="bg-green-600 text-white px-4 py-2 rounded w-full">
          Save Entry
        </button>
      </form>
    </div>
  );
}
