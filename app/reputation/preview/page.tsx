import type { Metadata } from "next";
import { Header, Footer } from "@/components/Chrome";
import Rater from "../Rater";

export const metadata: Metadata = { title: "The Reputation Test · What your raters see" };

export default function Page() {
  return (
    <>
      <Header />
      <main><Rater preview /></main>
      <Footer />
    </>
  );
}
