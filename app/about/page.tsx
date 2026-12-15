export default function AboutPage() {
  return (
    <main className="flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-xl shadow-md p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-3">About This App</h1>
        <p className="text-gray-600 leading-relaxed mb-4">
          This is a simple task tracker built with Next.js App Router and
          Tailwind CSS.
        </p>
        <p className="text-sm text-gray-500">
          Notice how the navigation bar at the top stays intact when switching
          between pages!
        </p>
      </div>
    </main>
  );
}
