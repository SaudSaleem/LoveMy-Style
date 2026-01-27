"use client"

import * as React from "react"
import { clientSdk } from "@/lib/sharetribe.client"
import { Button } from "@/components/ui/button"
import { CreditCard, Check } from "lucide-react"
import Link from "next/link"

interface Listing {
  id: string
  title: string
  description: string
  price?: {
    amount: number
    currency: string
  }
  state: "draft" | "published" | "pendingApproval" | "closed"
  imageUrl?: string
  createdAt: Date
}

export function Listings() {
  const [listings, setListings] = React.useState<Listing[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [lastUpdated, setLastUpdated] = React.useState<Date | null>(null)

  React.useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await clientSdk.ownListings.query({
          include: ["images"],
        })
        console.log("Listings response:", response)
        const data = response.data.data
        const included = response.data.included || []

        const formattedListings: Listing[] = data.map((listing: any) => {
          const attributes = listing.attributes
          
          // Get first image if available
          let imageUrl: string | undefined
          const imageRelationship = listing.relationships?.images?.data?.[0]
          if (imageRelationship) {
            const imageData = included.find(
              (item: any) => item.id.uuid === imageRelationship.id.uuid && item.type === "image"
            )
            if (imageData) {
              // @ts-ignore
              imageUrl = imageData.attributes?.variants?.default?.url
            }
          }

          return {
            id: listing.id.uuid,
            title: attributes.title || "Untitled Listing",
            description: attributes.description || "",
            price: attributes.price,
            state: attributes.state,
            imageUrl,
            createdAt: new Date(attributes.createdAt),
          }
        })

        setListings(formattedListings)
        
        // Get most recent update date
        if (formattedListings.length > 0) {
          const mostRecent = formattedListings.reduce((latest, listing) =>
            listing.createdAt > latest ? listing.createdAt : latest,
            formattedListings[0].createdAt
          )
          setLastUpdated(mostRecent)
        }
      } catch (error) {
        console.error("Error fetching listings:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchListings()
  }, [])

  const formatPrice = (price?: { amount: number; currency: string }) => {
    if (!price) return "Price not set"
    const symbol = price.currency === "GBP" ? "£" : price.currency === "USD" ? "$" : "€"
    const amount = (price.amount / 100).toFixed(2)
    return `${symbol}${amount} per hour`
  }

  const getTimeSinceUpdate = (date: Date | null) => {
    if (!date) return ""
    
    const now = new Date()
    const diffInMs = now.getTime() - date.getTime()
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))
    
    if (diffInDays === 0) return "today"
    if (diffInDays === 1) return "1 day ago"
    return `${diffInDays} days ago`
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-4xl font-bold">Loading your listings...</h1>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold">
          You have <span className="text-primary">{listings.length} {listings.length === 1 ? "listing" : "listings"} 
          </span>
        </h1>
        {lastUpdated && (
          <p className="text-lg text-muted-foreground">
            Last updated {getTimeSinceUpdate(lastUpdated)}
          </p>
        )}
      </div>

      {/* Listings */}
      {listings.length === 0 ? (
        <div className="flex flex-col gap-4 py-12 items-center justify-center">
          <p className="text-xl text-muted-foreground">No listings found</p>
          <Link href="/post-listing">
            <Button>Create your first listing</Button>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-0 w-full">
          {listings.map((listing, index) => (
            <React.Fragment key={listing.id}>
              {/* Listing Item */}
              <div className="flex items-center gap-10 py-5 w-full">
                {/* Thumbnail */}
                <Link href={`/listing/${listing.id}`} className="w-29.5 h-[7.813rem] rounded-[0.625rem] bg-muted shrink-0 overflow-hidden">
                  {listing.imageUrl ? (
                    <img
                      src={listing.imageUrl}
                      alt={listing.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-muted">
                      <span className="text-muted-foreground text-sm">No image</span>
                    </div>
                  )}
                </Link>

                {/* Title & Description */}
                <Link href={`/listing/${listing.id}`} className="flex flex-col gap-2 min-w-0" style={{width: '17rem'}}>
                  <h2 className="text-[1.875rem] font-bold text-foreground leading-tight">
                    {listing.title}
                  </h2>
                  <p className="text-[1.125rem] font-medium text-foreground/50 line-clamp-2">
                    {listing.description || "No description provided"}
                  </p>
                </Link>

                {/* Price */}
                <div className="flex flex-col items-center gap-2 flex-shrink-0" style={{width: '10rem'}}>
                  <CreditCard className="w-8 h-8 text-primary" strokeWidth={1.5} />
                  <p className="text-[1.125rem] font-bold text-foreground whitespace-nowrap">
                    {formatPrice(listing.price)}
                  </p>
                </div>

                {/* Status Badge */}
                <div className="flex-shrink-0">
                  {listing.state === "published" ? (
                    <div className="flex items-center gap-2 bg-primary text-white px-7 py-2 rounded-[4.375rem]">
                      <Check className="w-4 h-3" strokeWidth={3} />
                      <span className="text-[1.125rem] font-medium">Published</span>
                    </div>
                  ) : listing.state === "draft" ? (
                    <div className="flex items-center gap-2 border border-foreground/40 text-foreground px-7 py-2 rounded-[4.375rem]">
                      <span className="text-[1.125rem] font-medium">Draft</span>
                    </div>
                  ) : listing.state === "pendingApproval" ? (
                    <div className="flex items-center gap-2 border border-orange-400 text-orange-600 px-7 py-2 rounded-[4.375rem]">
                      <span className="text-[1.125rem] font-medium">Pending</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 border border-foreground/40 text-foreground/60 px-7 py-2 rounded-[4.375rem]">
                      <span className="text-[1.125rem] font-medium">Closed</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-6 flex-1">
                  <Link href={`/post-listing?id=${listing.id}`}>
                    <Button
                      variant="outline"
                    >
                      Edit Listing
                    </Button>
                  </Link>
                  <Link href={`/post-listing?id=${listing.id}&step=availability`}>
                    <Button
                      variant="outline"                    >
                      Manage Availability
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Separator line (except after last item) */}
              {index < listings.length - 1 && (
                <div className="w-full h-px bg-border" />
              )}
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  )
}
