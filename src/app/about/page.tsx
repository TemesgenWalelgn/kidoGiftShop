
import type { Metadata } from "next";
import Link from "next/link";
import AboutContent from "./AboutContent";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about KIDO Flowers & Gifts Shop in Harar, Ethiopia. Explore flowers, surprise gift packages, and how to place an order.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return <AboutContent />;
}
