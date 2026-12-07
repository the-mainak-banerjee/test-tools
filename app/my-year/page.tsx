import type { Metadata } from "next";
import { Header, Footer } from "@/components/Chrome";
import MyYearStart from "./MyYearStart";

export const metadata: Metadata = { title: "My Year on LinkedIn · The Second Income Project" };

export default function Page() {
  return (
    <>
      <Header />
      <main><MyYearStart /></main>
      <Footer />
    </>
  );
}
