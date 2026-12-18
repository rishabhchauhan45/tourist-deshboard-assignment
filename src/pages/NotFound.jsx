import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-[#D9EEFC] text-[#17466B] dark:bg-[#17466B] dark:text-[#D9EEFC]">
        <Compass className="h-7 w-7" />
      </div>
      <h1 className="font-display text-2xl font-bold text-[#263746] dark:text-white">Route Not Found</h1>
      <p className="mt-1.5 max-w-md text-sm text-[#52657A] dark:text-[#B5CDE0]">
        The trail you are looking for does not exist in the Aorbo Treks Admin console.
      </p>
      <Link
        to="/vendors"
        className="mt-5 rounded-lg bg-[#1E6FA8] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#17466B]"
      >
        Return to Vendor Management
      </Link>
    </div>
  );
}
