"use client"

import { useState, useRef, useEffect } from "react"
import { Plus, X } from "lucide-react"
import Image from "next/image"

export interface PhotoFile {
  id: string
  file: File
  preview: string
}

interface StepPhotosProps {
  photos?: PhotoFile[]
  onPhotosChange?: (photos: PhotoFile[]) => void
}

const MAX_FILE_SIZE = 20 * 1024 * 1024 // 20 MB
const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png"]

export const StepPhotos = ({
  photos = [],
  onPhotosChange,
}: StepPhotosProps) => {
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const photosRef = useRef<PhotoFile[]>(photos)

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return

    const file = files[0] // Only take the first file
    
    // Validate file type
    if (!ACCEPTED_TYPES.includes(file.type)) {
      alert(`${file.name} is not a valid image format. Please use JPG or PNG.`)
      return
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      alert(`${file.name} exceeds 20 MB. Please choose a smaller file.`)
      return
    }

    // Create preview for new photo
    const preview = URL.createObjectURL(file)
    const newPhoto: PhotoFile = {
      id: `${Date.now()}-${Math.random()}`,
      file: file,
      preview: preview,
    }

    // Add to existing photos
    onPhotosChange?.([...photos, newPhoto])
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files)
      // Clear the input so the same file can be selected again
      e.target.value = ""
    }
  }

  const handleButtonClick = () => {
    fileInputRef.current?.click()
  }

  const removePhoto = (id: string) => {
    const photoToRemove = photos.find(p => p.id === id)
    if (photoToRemove) {
      URL.revokeObjectURL(photoToRemove.preview)
    }
    onPhotosChange?.(photos.filter(p => p.id !== id))
  }

  // Update ref when photos change
  useEffect(() => {
    photosRef.current = photos
  }, [photos])

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      photosRef.current.forEach(photo => URL.revokeObjectURL(photo.preview))
    }
  }, [])

  return (
    <div className="flex flex-col gap-10 w-full">
      {/* Heading */}
      <h1 className="text-6xl font-bold text-foreground">Photos <span className="text-destructive">*</span></h1>

      {/* Photo Grid */}
      <div className="grid grid-cols-2 gap-6 w-full">
        {/* Uploaded Photos */}
        {photos.map((photo) => (
          <div
            key={photo.id}
            className="relative aspect-492/373 rounded-2xl overflow-hidden bg-muted"
          >
            <Image
              src={photo.preview}
              alt="Uploaded photo"
              fill
              className="object-cover"
            />
            {/* Delete Button - Always Visible */}
            <button
              type="button"
              onClick={() => removePhoto(photo.id)}
              className="absolute top-3 right-3 w-8 h-8 bg-background/90 hover:bg-background rounded-full flex items-center justify-center shadow-md transition-colors"
            >
              <X className="w-4 h-4 text-foreground" />
            </button>
          </div>
        ))}

        {/* Upload Area */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={handleButtonClick}
          className={`
            aspect-492/373 rounded-2xl border-2 border-dashed 
            flex flex-col items-center justify-center gap-3
            cursor-pointer transition-colors
            ${dragActive 
              ? "border-primary bg-primary/5" 
              : "border-muted-foreground/30 hover:border-muted-foreground/50 bg-muted"
            }
          `}
        >
          <Plus className="w-6 h-6 text-foreground" />
          <div className="flex flex-col items-center gap-1">
            <p className="text-base font-bold text-foreground">
              + Add a photo
            </p>
            <p className="text-sm text-muted-foreground">
              JPG, or PNG. Max 20 MB
            </p>
          </div>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png"
            onChange={handleChange}
            className="hidden"
          />
        </div>
      </div>

      {/* Tip */}
      <p className="text-sm text-muted-foreground">
        Tip: Upload 2-3 good quality images from different angles. At least one photo is required.
      </p>
    </div>
  )
}

