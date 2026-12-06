import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-3xl font-semibold text-primary">Page not found</h1>
      <p className="mt-2 text-muted-foreground">That page may have moved.</p>
      <Link href="/" className="mt-6 inline-block font-medium text-brand hover:underline">
        Open the finance calculator
      </Link>
    </div>
  );
}
