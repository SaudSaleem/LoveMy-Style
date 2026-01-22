"use client";

import * as React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, ChevronDown, ChevronUp, Filter, X } from "lucide-react";
import { Suspense } from "react";
import { clientSdk } from "@/lib/sharetribe.client";
import Image from "next/image";
import Link from "next/link";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CATEGORIES,
  SUBCATEGORIES,
  SORT_OPTIONS,
  PRICING_CONFIG,
  formatPrice,
  getCategoryDisplayLabel,
  getPriceSuffix,
  type CategoryValue,
} from "@/constants";

interface Listing {
  id: string;
  title: string;
  description: string;
  price?: {
    amount: number;
    currency: string;
  };
  imageUrl?: string;
  authorName: string;
  category?: string;
  subcategory?: string;
  listingType?: string;
}

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";
  const currentPage = Math.max(
    1,
    Number.parseInt(searchParams.get("page") || "1", 10) || 1
  );
  const PER_PAGE = 50;

  const [listings, setListings] = React.useState<Listing[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [totalResults, setTotalResults] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);

  // Filter states
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([]);
  const [selectedSubcategories, setSelectedSubcategories] = React.useState<string[]>([]);
  const [priceMin, setPriceMin] = React.useState<string>(String(PRICING_CONFIG.DEFAULT_MIN));
  const [priceMax, setPriceMax] = React.useState<string>(String(PRICING_CONFIG.DEFAULT_MAX));
  const [sortBy, setSortBy] = React.useState<string>(SORT_OPTIONS[0].value);

  // Collapsible sections
  const [categoryOpen, setCategoryOpen] = React.useState(true);
  const [datesOpen, setDatesOpen] = React.useState(false);
  const [priceOpen, setPriceOpen] = React.useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  const updatePageParam = React.useCallback(
    (page: number) => {
      const nextParams = new URLSearchParams(searchParams.toString());
      if (page <= 1) {
        nextParams.delete("page");
      } else {
        nextParams.set("page", String(page));
      }
      const queryString = nextParams.toString();
      router.replace(queryString ? `/search?${queryString}` : "/search");
    },
    [searchParams, router]
  );

  const paginationPages = React.useMemo(() => {
    const pages = new Set<number>([
      1,
      totalPages,
      currentPage,
      currentPage - 1,
      currentPage + 1,
    ]);
    return Array.from(pages)
      .filter((page) => page >= 1 && page <= totalPages)
      .sort((a, b) => a - b);
  }, [currentPage, totalPages]);

  const getPageHref = (page: number) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    if (page <= 1) {
      nextParams.delete("page");
    } else {
      nextParams.set("page", String(page));
    }
    const queryString = nextParams.toString();
    return queryString ? `/search?${queryString}` : "/search";
  };

  // Fetch listings
  React.useEffect(() => {
    const fetchListings = async () => {
      setIsLoading(true);
      try {
        const params: any = {
          include: ["author", "images"],
          perPage: PER_PAGE,
          page: currentPage,
        };

        // Add search query
        if (query) {
          params.keywords = query;
        }

        // Add category filters
        if (selectedCategories.length > 0) {
          params.pub_category = selectedCategories.join(",");
        }

        // Add subcategory filters
        if (selectedSubcategories.length > 0) {
          params.pub_subcategory = selectedSubcategories.join(",");
        }

        // Add price filter (convert to cents)
        const minPrice = parseInt(priceMin) * 100;
        const maxPrice = parseInt(priceMax) * 100;
        // Only add price filter if user has changed from defaults
        if (
          minPrice !== PRICING_CONFIG.DEFAULT_MIN * 100 ||
          maxPrice !== PRICING_CONFIG.DEFAULT_MAX * 100
        ) {
          params.price = `${minPrice},${maxPrice}`;
          console.log("Applying price filter:", { minPrice, maxPrice });
        } else {
          console.log("No price filter - showing all prices");
        }

        // Add sort
        if (sortBy) {
          params.sort = sortBy;
        }

        console.log("API Request params:", params);

        const response = await clientSdk.listings.query(params);
        const data = response.data.data;
        const included = response.data.included || [];
        const meta = response.data.meta;
        
        console.log("API Response:", {
          returnedListings: data.length,
          totalItems: meta?.totalItems,
          totalPages: meta?.totalPages,
          currentPage: meta?.page,
          perPage: meta?.perPage,
          data,
          included,
          params
        });
        const formattedListings: Listing[] = data.map((listing: any) => {
          const attributes = listing.attributes;
          const publicData = attributes.publicData || {};

          // Get author name
          let authorName = "Unknown";
          const authorRelationship = listing.relationships?.author?.data;
          if (authorRelationship) {
            const authorData = included.find(
              (item: any) =>
                item.type === "user" && item.id?.uuid === authorRelationship.id?.uuid
            );
            if (authorData) {
              const profile = authorData.attributes?.profile as any;
              authorName = profile?.displayName || `${profile?.firstName || ""} ${profile?.lastName || ""}`.trim() || "Unknown";
            }
          }

          // Get first image
          let imageUrl: string | undefined;
          const imageRelationship = listing.relationships?.images?.data?.[0];
          if (imageRelationship) {
            const imageData = included.find(
              (item: any) =>
                item.type === "image" && item.id?.uuid === imageRelationship.id?.uuid
            );
            if (imageData) {
              const variants = imageData.attributes?.variants as any;
              imageUrl = variants?.default?.url;
            }
          }

          return {
            id: listing.id.uuid,
            title: attributes.title || "Untitled",
            description: attributes.description || "",
            price: attributes.price,
            imageUrl,
            authorName,
            category: publicData.category,
            subcategory: publicData.subcategory,
            listingType: publicData.listingType,
          };
        });

        setListings(formattedListings);
        setTotalResults(response.data.meta?.totalItems || formattedListings.length);
        setTotalPages(response.data.meta?.totalPages || 1);
      } catch (error) {
        console.error("Error fetching listings:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchListings();
  }, [
    query,
    selectedCategories,
    selectedSubcategories,
    priceMin,
    priceMax,
    sortBy,
    currentPage,
  ]);

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleSubcategoryToggle = (subcategory: string) => {
    setSelectedSubcategories((prev) =>
      prev.includes(subcategory)
        ? prev.filter((s) => s !== subcategory)
        : [...prev, subcategory]
    );
  };

  const handleClearPrice = () => {
    setPriceMin(String(PRICING_CONFIG.DEFAULT_MIN));
    setPriceMax(String(PRICING_CONFIG.DEFAULT_MAX));
  };

  const handleResetAll = () => {
    setSelectedCategories([]);
    setSelectedSubcategories([]);
    setPriceMin(String(PRICING_CONFIG.DEFAULT_MIN));
    setPriceMax(String(PRICING_CONFIG.DEFAULT_MAX));
    setSortBy(SORT_OPTIONS[0].value);
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete("q");
    nextParams.delete("page");
    const queryString = nextParams.toString();
    router.replace(queryString ? `/search?${queryString}` : "/search");
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1600px] mx-auto flex gap-8 p-6 sm:p-12">
        {/* Mobile Filter Toggle */}
        <button
          onClick={() => setMobileFiltersOpen(true)}
          className="lg:hidden fixed bottom-6 right-6 bg-primary text-white p-4 rounded-full shadow-lg z-40 flex items-center gap-2"
        >
          <Filter className="w-5 h-5" />
          <span className="font-semibold">Filters</span>
        </button>

        {/* Mobile Filter Overlay */}
        {mobileFiltersOpen && (
          <div className="lg:hidden fixed inset-0 bg-black/50 z-50" onClick={() => setMobileFiltersOpen(false)}>
            <div
              className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold">Filters</h2>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-6 space-y-6">
                {/* Category Filter */}
                <div className="border-b border-gray-200 pb-6">
                  <button
                    onClick={() => setCategoryOpen(!categoryOpen)}
                    className="flex items-center justify-between w-full text-left font-semibold text-lg mb-4"
                  >
                    <span>Category</span>
                    {categoryOpen ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </button>
                  {categoryOpen && (
                    <div className="space-y-3">
                      {CATEGORIES.map((cat) => (
                        <label key={cat.value} className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedCategories.includes(cat.value)}
                            onChange={() => handleCategoryToggle(cat.value)}
                            className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                          />
                          <span className="text-sm text-gray-700">{cat.displayLabel}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                {/* Subcategory Filter */}
                {selectedCategories.length > 0 && (
                  <div className="border-b border-gray-200 pb-6">
                    <h3 className="font-semibold text-lg mb-4">Subcategory</h3>
                    <div className="space-y-3">
                      {selectedCategories.flatMap((cat) =>
                        (SUBCATEGORIES[cat as CategoryValue] || []).map((subcat) => (
                          <label key={subcat.value} className="flex items-center gap-3 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedSubcategories.includes(subcat.value)}
                              onChange={() => handleSubcategoryToggle(subcat.value)}
                              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <span className="text-sm text-gray-700">{subcat.label}</span>
                          </label>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* Price Filter */}
                <div className="border-b border-gray-200 pb-6">
                  <button
                    onClick={() => setPriceOpen(!priceOpen)}
                    className="flex items-center justify-between w-full text-left font-semibold text-lg mb-4"
                  >
                    <span>Price</span>
                    {priceOpen ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </button>
                  {priceOpen && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <input
                          type="number"
                          value={priceMin}
                          onChange={(e) => setPriceMin(e.target.value)}
                          placeholder={String(PRICING_CONFIG.DEFAULT_MIN)}
                          min={PRICING_CONFIG.MIN_PRICE}
                          max={PRICING_CONFIG.MAX_PRICE}
                          className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                        <span className="text-gray-500">-</span>
                        <input
                          type="number"
                          value={priceMax}
                          onChange={(e) => setPriceMax(e.target.value)}
                          placeholder={String(PRICING_CONFIG.DEFAULT_MAX)}
                          min={PRICING_CONFIG.MIN_PRICE}
                          max={PRICING_CONFIG.MAX_PRICE}
                          className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                      </div>
                      <input
                        type="range"
                        min={PRICING_CONFIG.MIN_PRICE}
                        max={PRICING_CONFIG.MAX_PRICE}
                        value={priceMax}
                        onChange={(e) => setPriceMax(e.target.value)}
                        className="w-full h-2 bg-primary rounded-lg appearance-none cursor-pointer"
                        style={{
                          background: `linear-gradient(to right, #E91E63 0%, #E91E63 ${(parseInt(priceMax) / PRICING_CONFIG.MAX_PRICE) * 100}%, #e5e7eb ${(parseInt(priceMax) / PRICING_CONFIG.MAX_PRICE) * 100}%, #e5e7eb 100%)`,
                        }}
                      />
                      <button
                        onClick={handleClearPrice}
                        className="text-sm text-gray-600 hover:text-gray-900"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>

                {/* Reset All */}
                <button
                  onClick={handleResetAll}
                  className="text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                  Reset all
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Desktop Sidebar - Filters */}
        <aside className="hidden lg:block w-72 shrink-0">
          <div className="sticky top-24 space-y-6">
            {/* Category Filter */}
            <div className="border-b border-gray-200 pb-6">
              <button
                onClick={() => setCategoryOpen(!categoryOpen)}
                className="flex items-center justify-between w-full text-left font-semibold text-lg mb-4"
              >
                <span>Category</span>
                {categoryOpen ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </button>
              {categoryOpen && (
                <div className="space-y-3">
                  {CATEGORIES.map((cat) => (
                    <label key={cat.value} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat.value)}
                        onChange={() => handleCategoryToggle(cat.value)}
                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      <span className="text-sm text-gray-700">{cat.displayLabel}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Subcategory Filter - Show if category selected */}
            {selectedCategories.length > 0 && (
              <div className="border-b border-gray-200 pb-6">
                <h3 className="font-semibold text-lg mb-4">Subcategory</h3>
                <div className="space-y-3">
                  {selectedCategories.flatMap((cat) =>
                    (SUBCATEGORIES[cat as CategoryValue] || []).map((subcat) => (
                      <label key={subcat.value} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedSubcategories.includes(subcat.value)}
                          onChange={() => handleSubcategoryToggle(subcat.value)}
                          className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <span className="text-sm text-gray-700">{subcat.label}</span>
                      </label>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Dates Filter */}
            {/* <div className="border-b border-gray-200 pb-6">
              <button
                onClick={() => setDatesOpen(!datesOpen)}
                className="flex items-center justify-between w-full text-left font-semibold text-lg mb-4"
              >
                <span>Dates</span>
                {datesOpen ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </button>
              {datesOpen && (
                <div className="text-sm text-gray-500">
                  Date filtering coming soon
                </div>
              )}
            </div> */}

            {/* Price Filter */}
            <div className="border-b border-gray-200 pb-6">
              <button
                onClick={() => setPriceOpen(!priceOpen)}
                className="flex items-center justify-between w-full text-left font-semibold text-lg mb-4"
              >
                <span>Price</span>
                {priceOpen ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </button>
              {priceOpen && (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <input
                      type="number"
                      value={priceMin}
                      onChange={(e) => setPriceMin(e.target.value)}
                      placeholder="0"
                      className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                    <span className="text-gray-500">-</span>
                    <input
                      type="number"
                      value={priceMax}
                      onChange={(e) => setPriceMax(e.target.value)}
                      placeholder="500"
                      className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <input
                      type="range"
                      min="0"
                      max="500"
                      value={priceMax}
                      onChange={(e) => setPriceMax(e.target.value)}
                      className="w-full h-2 bg-primary rounded-lg appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #E91E63 0%, #E91E63 ${(parseInt(priceMax) / 500) * 100}%, #e5e7eb ${(parseInt(priceMax) / 500) * 100}%, #e5e7eb 100%)`,
                      }}
                    />
                  </div>
                  <button
                    onClick={handleClearPrice}
                    className="text-sm text-gray-600 hover:text-gray-900"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {/* Reset All */}
            <button
              onClick={handleResetAll}
              className="text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              Reset all
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              {query && (
                <p className="text-gray-600 mb-2">
                  Search results for: <span className="font-semibold text-gray-900">"{query}"</span>
                </p>
              )}
              <p className="text-2xl font-semibold text-gray-900">
                {isLoading ? "Loading..." : `${totalResults} result${totalResults !== 1 ? "s" : ""}`}
              </p>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">Sort by:</span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px] h-10 px-4 text-sm">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Listings Grid */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : listings.length === 0 ? (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
              <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl text-gray-600 mb-2">No listings found</p>
              <p className="text-gray-500">
                Try adjusting your search or filters to find what you're looking for.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {listings.map((listing) => (
                  <Link
                    key={listing.id}
                    href={`/listing/${listing.id}`}
                    className="group bg-white rounded-lg overflow-hidden hover:shadow-lg transition-shadow border border-gray-200"
                  >
                    {/* Image */}
                    <div className="aspect-square bg-gray-100 relative overflow-hidden">
                      {listing.imageUrl ? (
                        <Image
                          src={listing.imageUrl}
                          alt={listing.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <Search className="w-12 h-12" />
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <p className="text-primary font-bold text-lg mb-2">
                        {formatPrice(listing.price)}{" "}
                        {getPriceSuffix(listing.listingType || "hourly")}
                      </p>
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                        {listing.title}
                      </h3>
                      <p className="text-sm text-gray-600">{listing.authorName}</p>
                    </div>
                  </Link>
                ))}
              </div>
              {totalPages > 1 && (
                <div className="mt-10">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href={getPageHref(currentPage - 1)}
                          className={
                            currentPage === 1
                              ? "pointer-events-none opacity-50"
                              : undefined
                          }
                        />
                      </PaginationItem>
                      {paginationPages.map((page, index) => {
                        const prevPage = paginationPages[index - 1];
                        const hasGap = prevPage && page - prevPage > 1;
                        return (
                          <React.Fragment key={page}>
                            {hasGap && (
                              <PaginationItem>
                                <PaginationEllipsis />
                              </PaginationItem>
                            )}
                            <PaginationItem>
                              <PaginationLink
                                href={getPageHref(page)}
                                isActive={page === currentPage}
                              >
                                {page}
                              </PaginationLink>
                            </PaginationItem>
                          </React.Fragment>
                        );
                      })}
                      <PaginationItem>
                        <PaginationNext
                          href={getPageHref(currentPage + 1)}
                          className={
                            currentPage === totalPages
                              ? "pointer-events-none opacity-50"
                              : undefined
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
