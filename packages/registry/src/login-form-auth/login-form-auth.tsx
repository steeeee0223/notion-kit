import { AuthProvider, LoginForm } from "@notion-kit/auth-ui";

export default function Demo() {
  return (
    <AuthProvider>
      <div className="flex size-full flex-col items-center justify-center gap-10 bg-bacPri">
        <h1 className="text-lg font-bold text-texPri">Login Page</h1>
        <LoginForm mode="sign_in" className="w-80" />
      </div>
    </AuthProvider>
  );
}
