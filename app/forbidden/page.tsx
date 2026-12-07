import Link from "next/link";

export const metadata = { title: "No access", robots: { index: false } };

export default function ForbiddenPage() {
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-4 px-6 py-16">
      <h1 className="text-2xl font-semibold">You do not have access to that page</h1>
      <p>You are signed in with an account that cannot open it.</p>
      <Link href="/sign-in" className="underline">
        Sign in with another account
      </Link>
    </main>
  );
}
