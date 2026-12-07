import { Navigate } from "react-router-dom";
import { PageWrapper } from "../components/layout/PageWrapper";
import { PageSpinner } from "../components/ui/Spinner";
import { useAuth } from "../providers/AuthProvider";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <PageWrapper>
        <PageSpinner />
      </PageWrapper>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <PageWrapper>{children}</PageWrapper>;
}
