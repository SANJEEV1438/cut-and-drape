import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#12080B] px-5 text-center text-[#F5EBD7]">
      <p className="text-xs uppercase tracking-[0.24em] text-[#C9A227]">Cut &amp; Drape</p>
      <h1 className="font-display mt-3 text-5xl font-medium">Page Not Found</h1>
      <p className="mt-3 max-w-md text-sm text-[#F5EBD7]/70">
        The garment or page you are looking for could not be found.
      </p>
      <Link
        href="/"
        className="mt-7 rounded-full bg-[#C9A227] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#12080B]"
      >
        Return Home
      </Link>
    </div>
  );
}
