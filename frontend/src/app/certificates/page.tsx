import type { Metadata } from "next";
import { MyCertificates } from "@/components/MyCertificates";

export const metadata: Metadata = {
  title: "My Certificates — CertVault",
  description: "View all certificates issued to your wallet address on the blockchain.",
};

export default function CertificatesPage() {
  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        <MyCertificates />
      </div>
    </div>
  );
}
