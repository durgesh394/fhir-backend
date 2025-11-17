import AuthTest from '@/components/AuthTest';
import PatientSearch from '@/components/PatientSearch';

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black font-sans">
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Epic FHIR Patient Portal
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Access and view comprehensive patient information from Epic FHIR
          </p>
        </div>

        <div className="space-y-6">
          <AuthTest />
          <PatientSearch />
        </div>
      </main>
    </div>
  );
}
