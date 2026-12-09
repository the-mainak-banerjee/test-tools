import type { Metadata } from "next";
import { Header, Footer } from "@/components/Chrome";
import RepResult from "../me/[id]/RepResult";

export const metadata: Metadata = { title: "The Reputation Test · Sample result" };

// A full sample scorecard with made-up data, for people who want to see the result without taking the test.
export default function Page() {
  return (
    <>
      <Header />
      <main><RepResult id="sample" demo /></main>
      <Footer />
    </>
  );
}
