import type { Metadata } from "next";
import { Header, Footer } from "@/components/Chrome";
import RepResult from "./RepResult";

export const metadata: Metadata = { title: "The Reputation Test · Your scorecard" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <Header />
      <main><RepResult id={id} /></main>
      <Footer />
    </>
  );
}
