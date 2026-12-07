import type { Metadata } from "next";
import { Header, Footer } from "@/components/Chrome";
import PublicCardView from "./PublicCardView";

export const metadata: Metadata = { title: "The Reputation Test · Score card" };

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return (
    <>
      <Header />
      <main><PublicCardView code={code} /></main>
      <Footer />
    </>
  );
}
