import Link from "next/link";
import { Button } from "@/shared/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <p className="text-sm font-semibold text-muted-foreground">404</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">Listing not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        This listing may have been removed or the link is wrong.
      </p>
      <Button asChild className="mt-5">
        <Link href="/">Browse listings</Link>
      </Button>
    </main>
  );
}
