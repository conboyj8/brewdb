import { Button } from "@/components/ui/button";
import { signOut } from "@/server/actions/auth";

// A plain form posting to a Server Action, so signing out works before the
// page's JavaScript has loaded.
export function SignOutButton() {
  return (
    <form action={signOut}>
      <Button type="submit" variant="outline">
        Sign out
      </Button>
    </form>
  );
}
