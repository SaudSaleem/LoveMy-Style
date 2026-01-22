"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { AuthHeader } from "@/components/AuthHeader";
import { Footer } from "@/components/Footer";
import { FooterBottom } from "@/components/FooterBottom";
import { clientSdk } from "@/lib/sharetribe.client";

export default function WithLayoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Try to fetch current user to check if authenticated
        const response = await clientSdk.currentUser.show();
        console.log('current user response', response);
        setIsAuthenticated(true);
      } catch (error) {
        // User is not authenticated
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
    <>
      {isAuthenticated ? <AuthHeader /> : <Header />}
      {children}
      <Footer />
      <FooterBottom />
    </>
  );
}

