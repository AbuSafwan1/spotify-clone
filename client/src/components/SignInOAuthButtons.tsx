import { SignInButton } from "@clerk/react";
import { LogIn } from "lucide-react";
import { Button } from "./ui/button";

const SignInOAuthButtons = () => {
  // FIX: ganti login khusus Google (authenticateWithRedirect) dengan SignInButton Clerk
  // agar membuka modal login Clerk (mendukung email/password maupun OAuth yang aktif di Clerk Dashboard)
  // dan tetap mengarahkan ke /auth-callback untuk sinkronisasi user ke database MongoDB
  return (
    <SignInButton
      mode="modal"
      forceRedirectUrl="/auth-callback"
      signUpForceRedirectUrl="/auth-callback"
    >
      <Button
        variant={"secondary"}
        className="text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 h-10 px-4"
      >
        <LogIn className="size-4" />
        Login
      </Button>
    </SignInButton>
  );
};
export default SignInOAuthButtons;
