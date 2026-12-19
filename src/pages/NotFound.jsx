import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#3B5BDB] dark:bg-[#3B5BDB]/25 dark:text-[#C7D2FE]">
        <Compass className="h-7 w-7" />
      </div>
      <h1 className="font-display text-2xl font-bold text-[#0F172A] dark:text-white">Route Not Found</h1>
      <p className="mt-1.5 max-w-md text-sm text-[#52627A] dark:text-[#CBD5E1]">
        The trail you are looking for does not exist in the Aorbo Treks Admin console.
      </p>
      <Link
        to="/vendors"
        className="btn-alpine-primary mt-5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition"
      >
        Return to Vendor Management
      </Link>
    </div>
  );
}
