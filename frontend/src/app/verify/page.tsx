import type { Metadata } from "next";
import { VerifyCertificate } from "@/components/VerifyCertificate";

export const metadata: Metadata = {
  title: "Verify Certificate — CertVault",
  description: "Verify the authenticity of any certificate by its on-chain ID. Public and permissionless.",
};

export default function VerifyPage() {
  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        <VerifyCertificate />
      </div>
    </div>
  );
}
