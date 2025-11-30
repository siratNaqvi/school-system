export default function DummyPage({ title }) {
  return (
    <div className="bg-white shadow rounded p-6 text-gray-800 min-h-[80vh]">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-4 text-gray-600">
        This is a placeholder page for the <strong>{title}</strong> module.
      </p>
    </div>
  );
}
