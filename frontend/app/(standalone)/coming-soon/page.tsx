"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel } from "@/components/ui/field"
import { CTASection } from "@/components/home/CTASection"
import { Mail, CheckCircle2, AlertCircle } from "lucide-react"

export default function ComingSoon() {
  const [formData, setFormData] = useState({
    firstName: "",
    surname: "",
    email: "",
    company: "",
    linkedinUrl: "",
    mobileNumber: "",
    userType: "expert",
    message: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(false)
    setFieldErrors({})

    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.errors) {
          // Handle field-specific errors from Zod validation
          const errors: Record<string, string> = {}
          data.errors.forEach((err: { field: string; message: string }) => {
            errors[err.field] = err.message
          })
          setFieldErrors(errors)
        } else {
          setError(data.error || 'Something went wrong')
        }
      } else {
        setSuccess(true)
        setFormData({
          firstName: "",
          surname: "",
          email: "",
          company: "",
          linkedinUrl: "",
          mobileNumber: "",
          userType: "expert",
          message: "",
        })
      }
    } catch (err) {
      setError('Failed to connect to the server. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <div className="relative w-full pb-30">
      {/* Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/videos/hero-bg-video.mp4" type="video/mp4" />
      </video>

      {/* Dark Gradient Overlay */}
      {/* <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/0" /> */}

      {/* Content Container */}
        <div className="relative z-10 flex flex-col items-center h-full px-4">
        {/* Logo */}
        <div className="sm:mt-20 mt-10 mb-10">
          <Image
            src="/images/logos/LoveMyFashion-white.png"
            alt="LoveMy Fashion"
            width={215}
            height={114}
            className="w-53 h-auto"
          />
        </div>

        {/* Main Content */}
        <div className="flex flex-col items-center gap-16 max-w-295 w-full">
          {/* Coming Soon Badge */}
          <Button
            variant="primary"
          >
            Coming Soon...
          </Button>

          {/* Text Content Grid */}
          <div className="relative w-full max-w-295 text-center text-white">
            <h1 className="text-[2.75rem] sm:text-[3.75rem] font-bold max-w-212 mx-auto" style={{ lineHeight: 'normal' }}>
              Hire the Industry&apos;s Experts. On Demand.
            </h1>
            <h2 className="text-[1.5rem] sm:text-[1.75rem] font-bold mt-7">
              Book One Consultant For Hours, Or a Whole Team
            </h2>
            <p className="text-[1.125rem] sm:text-[1.5rem] font-bold leading-normal tracking-[0.45rem] uppercase mt-7">
              DEMOCRATISING INDUSTRY EXPERTISE FOR ALL
            </p>
            <p className="text-base sm:text-[1.5rem] font-medium max-w-295 mx-auto mt-7">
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
               Register Your Interest
            </h3>
          </div>

          {/* Subtitle */}
          <p className="text-base font-medium leading-6 text-white">
            Stay updated with{" "}
            <span className="font-bold">LoveMy Fashion</span>
          </p>

          {/* Success Message */}
          {success && (
            <div className="flex items-center gap-2 p-4 bg-green-500/20 border border-green-500/50 rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              <p className="text-sm font-medium text-green-100">
                Successfully subscribed! Check your email for confirmation.
              </p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-500/20 border border-red-500/50 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <p className="text-sm font-medium text-red-100">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Field>
              <FieldLabel variant="light">
                First Name <span className="text-red-400">*</span>
              </FieldLabel>
              <Input
                variant="glassmorphic"
                placeholder="Enter your first name"
                value={formData.firstName}
                onChange={(e) => {
                  setFormData({ ...formData, firstName: e.target.value })
                  if (fieldErrors.firstName) {
                    setFieldErrors({ ...fieldErrors, firstName: '' })
                  }
                }}
                required
              />
              {fieldErrors.firstName && (
                <p className="text-xs text-red-400 mt-1">{fieldErrors.firstName}</p>
              )}
            </Field>

            <Field>
              <FieldLabel variant="light">
                Surname <span className="text-red-400">*</span>
              </FieldLabel>
              <Input
                variant="glassmorphic"
                placeholder="Enter your surname"
                value={formData.surname}
                onChange={(e) => {
                  setFormData({ ...formData, surname: e.target.value })
                  if (fieldErrors.surname) {
                    setFieldErrors({ ...fieldErrors, surname: '' })
                  }
                }}
                required
              />
              {fieldErrors.surname && (
                <p className="text-xs text-red-400 mt-1">{fieldErrors.surname}</p>
              )}
            </Field>

            <Field>
              <FieldLabel variant="light">
                Email Address <span className="text-red-400">*</span>
              </FieldLabel>
              <Input
                variant="glassmorphic"
                type="email"
                placeholder="your.email@example.com"
                value={formData.email}
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value })
                  if (fieldErrors.email) {
                    setFieldErrors({ ...fieldErrors, email: '' })
                  }
                }}
                required
              />
              {fieldErrors.email && (
                <p className="text-xs text-red-400 mt-1">{fieldErrors.email}</p>
              )}
            </Field>

            <Field>
              <FieldLabel variant="light">
                Company
              </FieldLabel>
              <Input
                variant="glassmorphic"
                placeholder="Enter your company name"
                value={formData.company}
                onChange={(e) => {
                  setFormData({ ...formData, company: e.target.value })
                  if (fieldErrors.company) {
                    setFieldErrors({ ...fieldErrors, company: '' })
                  }
                }}
              />
              {fieldErrors.company && (
                <p className="text-xs text-red-400 mt-1">{fieldErrors.company}</p>
              )}
            </Field>

            <Field>
              <FieldLabel variant="light">LinkedIn URL</FieldLabel>
              <Input
                variant="glassmorphic"
                type="url"
                placeholder="https://www.linkedin.com/in/your-profile"
                value={formData.linkedinUrl}
                onChange={(e) => {
                  setFormData({ ...formData, linkedinUrl: e.target.value })
                  if (fieldErrors.linkedinUrl) {
                    setFieldErrors({ ...fieldErrors, linkedinUrl: '' })
                  }
                }}
              />
              {fieldErrors.linkedinUrl && (
                <p className="text-xs text-red-400 mt-1">{fieldErrors.linkedinUrl}</p>
              )}
            </Field>

            <Field>
              <FieldLabel variant="light">
                Mobile Number <span className="text-red-400">*</span>
              </FieldLabel>
              <Input
                variant="glassmorphic"
                type="tel"
                placeholder="+44 123 456 7890"
                value={formData.mobileNumber}
                onChange={(e) => {
                  setFormData({ ...formData, mobileNumber: e.target.value })
                  if (fieldErrors.mobileNumber) {
                    setFieldErrors({ ...fieldErrors, mobileNumber: '' })
                  }
                }}
                required
              />
              {fieldErrors.mobileNumber && (
                <p className="text-xs text-red-400 mt-1">{fieldErrors.mobileNumber}</p>
              )}
            </Field>

            <Field>
              <FieldLabel variant="light">
                Are you interested as an Expert or a Client? <span className="text-red-400">*</span>
              </FieldLabel>
              <div className="flex gap-6 mt-2">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="userType"
                    value="expert"
                    checked={formData.userType === 'expert'}
                    onChange={(e) => {
                      setFormData({ ...formData, userType: e.target.value })
                      if (fieldErrors.userType) {
                        setFieldErrors({ ...fieldErrors, userType: '' })
                      }
                    }}
                    className="w-5 h-5 text-primary bg-white/10 border-white/30 focus:ring-primary/50 focus:ring-2 cursor-pointer"
                    required
                  />
                  <span className="text-white font-medium group-hover:text-primary transition-colors">
                    Expert
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="userType"
                    value="client"
                    checked={formData.userType === 'client'}
                    onChange={(e) => {
                      setFormData({ ...formData, userType: e.target.value })
                      if (fieldErrors.userType) {
                        setFieldErrors({ ...fieldErrors, userType: '' })
                      }
                    }}
                    className="w-5 h-5 text-primary bg-white/10 border-white/30 focus:ring-primary/50 focus:ring-2 cursor-pointer"
                    required
                  />
                  <span className="text-white font-medium group-hover:text-primary transition-colors">
                    Client
                  </span>
                </label>
              </div>
              {fieldErrors.userType && (
                <p className="text-xs text-red-400 mt-1">{fieldErrors.userType}</p>
              )}
            </Field>

            <Field>
              <FieldLabel variant="light">Message (Optional)</FieldLabel>
              <textarea
                className="w-full px-4 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent resize-none min-h-[100px]"
                placeholder="Tell us more about your needs..."
                value={formData.message}
                onChange={(e) => {
                  setFormData({ ...formData, message: e.target.value })
                  if (fieldErrors.message) {
                    setFieldErrors({ ...fieldErrors, message: '' })
                  }
                }}
              />
              {fieldErrors.message && (
                <p className="text-xs text-red-400 mt-1">{fieldErrors.message}</p>
              )}
            </Field>

            <Button
              type="submit"
              variant="primary"
              size="default"
              className="w-full h-12 mt-0"
              disabled={isLoading}
            >
              {isLoading ? 'Subscribing...' : 'Subscribe'}
      </Button>
          </form>
        </Card>
        </div>
      </div>
      <CTASection />
    </>
  )
}

