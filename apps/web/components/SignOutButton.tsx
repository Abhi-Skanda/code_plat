"use client";
import { useRouter } from "next/navigation";
import { authClient } from "../lib/client-auth";
 
export function SignOutButton() {
  const router = useRouter();
 
  async function signOut() {
    await authClient.signOut();
    router.push("/signin");
    router.refresh();
  }
 
  return (
    <button onClick={signOut} className="hover:cursor-pointer hover:text-white">
      Sign out
    </button>
  );
}
 