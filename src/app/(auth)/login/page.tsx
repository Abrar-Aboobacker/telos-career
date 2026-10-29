import { Suspense } from "react";

import { LoginContainer } from "@/modules/auth/containers/login.container";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LoginContainer />
    </Suspense>
  );
}
