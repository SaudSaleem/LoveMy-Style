import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { FooterBottom } from "@/components/FooterBottom"

export default function WithLayoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      {/* <Header /> */}
      {children}
      {/* <Footer />
      <FooterBottom /> */}
    </>
  )
}

