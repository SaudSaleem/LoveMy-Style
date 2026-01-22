"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { AuthHeader } from "@/components/AuthHeader";
import { Footer } from "@/components/Footer";
import { FooterBottom } from "@/components/FooterBottom";
import { UserProvider, type SafeUser } from "@/components/auth/user-context";

export default function WithLayoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [user, setUser] = useState<SafeUser | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/current-user");
        if (!response.ok) {
          throw new Error("Not authenticated");
        }
        const data = (await response.json()) as SafeUser;
        setUser(data);
        setIsAuthenticated(true);
      } catch (error) {
        // User is not authenticated
        setUser(null);
        setIsAuthenticated(false);
      }
    };

    checkAuth();
  }, []);

  // Show loading state while checking authentication
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-foreground">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <UserProvider value={user}>
      {isAuthenticated ? <AuthHeader /> : <Header />}
      {children}
      <Footer />
      <FooterBottom />
    </UserProvider>
  );
}

