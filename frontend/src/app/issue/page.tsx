import type { Metadata } from "next";
import { IssueCertificate } from "@/components/IssueCertificate";

export const metadata: Metadata = {
  title: "Issue Certificate — CertVault",
  description: "Issue tamper-proof certificates on the Ethereum blockchain with IPFS storage.",
};

export default function IssuePage() {
  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        <IssueCertificate />
      </div>
    </div>
  );
}
