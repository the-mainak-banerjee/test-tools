import type { Metadata } from "next";
import { Header, Footer } from "@/components/Chrome";
import Friend from "./Friend";

export const metadata: Metadata = { title: "My Year on LinkedIn · Answer for a friend" };

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return (
    <>
      <Header />
      <main><Friend code={code} /></main>
      <Footer />
    </>
  );
}
