export const dynamic = "force-static";

export default function HealthPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-green-600 mb-2">✓ Healthy</h1>
        <p className="text-slate-500">Creative Focus OS is running</p>
      </div>
    </div>
  );
}
