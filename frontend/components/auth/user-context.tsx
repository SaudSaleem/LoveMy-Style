"use client";

import * as React from "react";

export type SafeUser = {
  id: { uuid: string } | string;
  type: string;
  attributes: {
    banned: boolean;
    deleted: boolean;
    email?: string | null;
    emailVerified?: boolean;
    state?: string | null;
    profile: {
      displayName?: string | null;
      publicData: {
        userType?: string | null;
      };
    };
  };
};

const UserContext = React.createContext<SafeUser | null>(null);

export function UserProvider({
  value,
  children,
}: {
  value: SafeUser | null;
  children: React.ReactNode;
}) {
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  return React.useContext(UserContext);
}
