import type { Metadata } from "next";
import { Header, Footer } from "@/components/Chrome";
import RepStart from "./RepStart";

export const metadata: Metadata = { title: "The Reputation Test · The Second Income Project" };

export default function Page() {
  return (
    <>
      <Header />
      <main><RepStart /></main>
      <Footer />
    </>
  );
}
