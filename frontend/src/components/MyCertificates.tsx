"use client";

import { useAccount, useReadContract } from "wagmi";
import { CONTRACT_ADDRESS, CERTIFICATE_REGISTRY_ABI } from "@/lib/contract";
import { CertificateCard } from "@/components/CertificateCard";
import { useEffect, useState } from "react";

interface CertificateData {
  id: bigint;
  issuer: string;
  recipient: string;
  ipfsHash: string;
  metadataHash: string;
  issuedAt: bigint;
  revoked: boolean;
}

export function MyCertificates() {
  const { address, isConnected } = useAccount();
  const [certificates, setCertificates] = useState<CertificateData[]>([]);
  const [isLoadingCerts, setIsLoadingCerts] = useState(false);

  // Get certificate IDs for the connected wallet
  const {
    data: certIds,
    isLoading,
    error,
  } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CERTIFICATE_REGISTRY_ABI,
    functionName: "getCertificatesByRecipient",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });

  // Fetch individual certificate details
  useEffect(() => {
    async function fetchCerts() {
      if (!certIds || (certIds as bigint[]).length === 0) {
        setCertificates([]);
        return;
      }

      setIsLoadingCerts(true);
      // We'll use the individual IDs — in a real app, The Graph would handle this more efficiently
      // For now, just show the IDs we got
      setCertificates([]);
      setIsLoadingCerts(false);
    }

    fetchCerts();
  }, [certIds]);

  if (!isConnected) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[#6366f1]/20 to-[#8b5cf6]/20 flex items-center justify-center">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0110 0v4" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-[#f1f5f9] mb-3">Connect Your Wallet</h2>
        <p className="text-[#94a3b8] max-w-md mx-auto">
          Connect your wallet to view certificates issued to your address.
        </p>
      </div>
    );
  }

  const ids = certIds as bigint[] | undefined;
  const hasNoCerts = ids && ids.length === 0;

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h2 className="text-2xl font-bold gradient-text mb-2">My Certificates</h2>
        <p className="text-sm text-[#94a3b8]">
          Certificates issued to your wallet address.
        </p>
      </div>

      {/* Loading */}
      {(isLoading || isLoadingCerts) && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card p-6 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[rgba(99,102,241,0.15)]" />
                <div className="flex-1">
                  <div className="h-4 w-24 bg-[rgba(99,102,241,0.1)] rounded mb-2" />
                  <div className="h-3 w-16 bg-[rgba(99,102,241,0.05)] rounded" />
                </div>
              </div>
              <div className="space-y-3">
                <div className="h-3 w-full bg-[rgba(99,102,241,0.05)] rounded" />
                <div className="h-3 w-3/4 bg-[rgba(99,102,241,0.05)] rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No certificates */}
      {hasNoCerts && !isLoading && (
        <div className="glass-card p-12 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[#6366f1]/10 to-[#8b5cf6]/10 flex items-center justify-center">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.5">
              <path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z" />
              <polyline points="13,2 13,9 20,9" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-[#f1f5f9] mb-2">No Certificates Yet</h3>
          <p className="text-[#94a3b8] max-w-md mx-auto">
            No certificates have been issued to your wallet address yet.
            Certificates will appear here once an issuer creates one for you.
          </p>
        </div>
      )}

      {/* Certificate list by ID */}
      {ids && ids.length > 0 && !isLoading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ids.map((certId, index) => (
            <CertificateIdCard key={certId.toString()} certId={certId} index={index} />
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="glass-card p-6 text-center">
          <p className="text-[#f43f5e]">Error loading certificates. Make sure the contract is deployed.</p>
        </div>
      )}
    </div>
  );
}

/**
 * Individual card that fetches its own certificate data by ID
 */
function CertificateIdCard({ certId, index }: { certId: bigint; index: number }) {
  const { data: cert } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CERTIFICATE_REGISTRY_ABI,
    functionName: "verifyCertificate",
    args: [certId],
  });

  const certData = cert as CertificateData | undefined;

  if (!certData) {
    return (
      <div className="glass-card p-6 animate-pulse">
        <div className="h-4 w-24 bg-[rgba(99,102,241,0.1)] rounded mb-4" />
        <div className="h-3 w-full bg-[rgba(99,102,241,0.05)] rounded" />
      </div>
    );
  }

  return (
    <CertificateCard
      id={certData.id.toString()}
      issuer={certData.issuer}
      recipient={certData.recipient}
      ipfsHash={certData.ipfsHash}
      issuedAt={Number(certData.issuedAt)}
      revoked={certData.revoked}
      index={index}
    />
  );
}
