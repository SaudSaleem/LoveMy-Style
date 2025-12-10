"use client"

import { useState } from "react"
import Image from "next/image"
import { Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel } from "@/components/ui/field"

export default function ComingSoon() {
  const [formData, setFormData] = useState({
    firstName: "",
    surname: "",
    email: "",
    company: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle form submission
    console.log("Form submitted:", formData)
  }

  return (
    <div className="relative w-full pb-30">
      {/* Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/videos/hero-bg.mp4" type="video/mp4" />
      </video>

      {/* Dark Gradient Overlay */}
      {/* <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/0" /> */}

      {/* Content Container */}
      <div className="relative z-10 flex flex-col items-center h-full px-4">
        {/* Logo */}
        <div className="mt-20 mb-10">
          <Image
            src="/images/logos/LoveMyFashion-white.png"
            alt="LoveMy Fashion"
            width={215}
            height={114}
            className="w-53 h-auto"
          />
        </div>

        {/* Main Content */}
        <div className="flex flex-col items-center gap-16 max-w-[73.75rem] w-full">
          {/* Coming Soon Badge */}
          <Button
            variant="primary"
          >
            Coming Soon...
          </Button>

          {/* Text Content Grid */}
          <div className="relative w-full max-w-295 text-center text-white">
            <h1 className="text-[3.75rem] font-bold max-w-212 mx-auto" style={{ lineHeight: 'normal' }}>
              Hire the Industry&apos;s Experts. On Demand.
            </h1>
            <h2 className="text-[1.75rem] font-bold mt-7">
              Book One Consultant For Hours, Or a Whole Team
            </h2>
            <p className="text-[1.5rem] font-bold leading-normal tracking-[0.45rem] uppercase mt-7">
              DEMOCRATISING INDUSTRY EXPERTISE FOR ALL
            </p>
            <p className="text-[1.5rem] font-medium max-w-295 mx-auto mt-7">
              LoveMy Fashion is a network uniting the top 25% of fashion professionals — from C-suite leaders to designers, buyers, marketers, supply chain experts & more. Brands and Retailers (£1–20m), use it to boost their revenue, profit, and business value.
            </p>
          </div>
        </div>

        {/* Newsletter Form - Positioned Absolute */}
        <Card
          variant="glassmorphic"
          className="w-md px-8.25 py-0 pt-0 mt-8 pb-15 gap-6"
        >
          {/* Header */}
          <div className="flex items-center justify-center gap-2 h-18 shrink-0">
              <Mail className="w-7 h-7 text-primary" />
     
            <h3 className="text-[1.4375rem] font-bold text-white text-center">
              Subscribe to Our Newsletter
            </h3>
          </div>

          {/* Subtitle */}
          <p className="text-base font-medium leading-6 text-white">
            Stay updated with{" "}
            <span className="font-bold">LoveMy Fashion</span>
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Field>
              <FieldLabel variant="light">First Name:</FieldLabel>
              <Input
                variant="glassmorphic"
                placeholder="Enter your first name"
                value={formData.firstName}
                onChange={(e) =>
                  setFormData({ ...formData, firstName: e.target.value })
                }
              />
            </Field>

            <Field>
              <FieldLabel variant="light">Surname:</FieldLabel>
              <Input
                variant="glassmorphic"
                placeholder="Enter your surname"
                value={formData.surname}
                onChange={(e) =>
                  setFormData({ ...formData, surname: e.target.value })
                }
              />
            </Field>

            <Field>
              <FieldLabel variant="light">Email Address:</FieldLabel>
              <Input
                variant="glassmorphic"
                type="email"
                placeholder="your.email@example.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </Field>

            <Field>
              <FieldLabel variant="light">Company:</FieldLabel>
              <Input
                variant="glassmorphic"
                placeholder="Enter your company name"
                value={formData.company}
                onChange={(e) =>
                  setFormData({ ...formData, company: e.target.value })
                }
              />
            </Field>

            <Button
              type="submit"
              variant="primary"
              size="default"
              className="w-full h-12 mt-0"
            >
              Subscribe
      </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}

