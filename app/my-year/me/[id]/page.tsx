import type { Metadata } from "next";
import { Header, Footer } from "@/components/Chrome";
import Result from "./Result";

export const metadata: Metadata = { title: "My Year on LinkedIn · Your result" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <Header />
      <main><Result id={id} /></main>
      <Footer />
    </>
  );
}
