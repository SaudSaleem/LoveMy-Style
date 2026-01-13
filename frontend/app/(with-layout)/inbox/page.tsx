"use client";

import * as React from "react";
import { Mail } from "lucide-react";

export default function InboxPage() {
  return (
    <div className="min-h-screen bg-foreground p-6 sm:p-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Mail className="w-8 h-8 text-primary" />
          <h1 className="text-4xl font-bold text-white">Inbox</h1>
        </div>

        <div className="bg-background/50 border border-gray-700 rounded-lg p-12 text-center">
          <Mail className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <p className="text-xl text-gray-400 mb-2">No messages yet</p>
          <p className="text-gray-500">
            When someone contacts you about a listing, you'll see their messages here.
          </p>
        </div>
      </div>
    </div>
  );
}

