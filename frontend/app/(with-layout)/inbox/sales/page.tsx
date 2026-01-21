"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { InboxList, mapTransactionsToInboxItems } from "@/components/inbox/inbox-list";

export default function SalesInboxPage() {
  const router = useRouter();
  const [items, setItems] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchSales = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch("/api/transactions-query?only=sale");
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to load sales");
        }
        const data = await response.json();
        console.log("data for sales inbox", data);
        const mapped = mapTransactionsToInboxItems(
          data?.data || [],
          data?.included || [],
          "sale"
        );
        setItems(mapped);
      } catch (err: any) {
        console.error("Error fetching sales:", err);
        setItems([]);
        setError("Unable to load your sales.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSales();
  }, []);

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-10">
      {error && (
        <div className="mb-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <InboxList
        items={items}
        isLoading={isLoading}
        emptyText="No sales yet."
        onSelect={(id) => router.push(`/sale/${id}`)}
      />
    </section>
  );
}