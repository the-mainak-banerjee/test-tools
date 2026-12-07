import type { Metadata } from "next";
import { Header, Footer } from "@/components/Chrome";
import Rater from "../../Rater";

export const metadata: Metadata = { title: "The Reputation Test · Rate anonymously" };

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return (
    <>
      <Header />
      <main><Rater code={code} /></main>
      <Footer />
    </>
  );
}
