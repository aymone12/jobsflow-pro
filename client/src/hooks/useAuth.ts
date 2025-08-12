import { useQuery } from "@tanstack/react-query";
import type { User, UserProfile } from "@shared/schema";

interface AuthResponse {
  user: User;
  profile?: UserProfile;
  stats: {
    sentCount: number;
    openRate: number;
    replyRate: number;
    matchCount: number;
  };
}

export function useAuth() {
  const { data: authData, isLoading } = useQuery<AuthResponse>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  return {
    user: authData?.user,
    profile: authData?.profile,
    stats: authData?.stats,
    isLoading,
    isAuthenticated: !!authData?.user,
  };
}