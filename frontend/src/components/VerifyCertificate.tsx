"use client";

import { useState } from "react";
import { useReadContract } from "wagmi";
import { CONTRACT_ADDRESS, CERTIFICATE_REGISTRY_ABI } from "@/lib/contract";
import { getIPFSUrl } from "@/lib/pinata";

interface CertificateData {
  id: bigint;
  issuer: string;
  recipient: string;
  ipfsHash: string;
  metadataHash: string;
  issuedAt: bigint;
  revoked: boolean;
}

export function VerifyCertificate() {
  const [certIdInput, setCertIdInput] = useState("");
  const [searchId, setSearchId] = useState<bigint | undefined>();

  const {
    data: certificate,
    error,
    isLoading,
    isError,
  } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CERTIFICATE_REGISTRY_ABI,
    functionName: "verifyCertificate",
    args: searchId !== undefined ? [searchId] : undefined,
    query: {
      enabled: searchId !== undefined,
    },
  });

  const cert = certificate as CertificateData | undefined;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseInt(certIdInput);
    if (!isNaN(id) && id > 0) {
      setSearchId(BigInt(id));
    }
  };

  const truncateAddress = (addr: string) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) * 1000).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      {/* Search Form */}
      <div className="glass-card p-8 mb-8 gradient-border" id="verify-form">
        <h2 className="text-2xl font-bold gradient-text mb-2">
          Verify Certificate
        </h2>
        <p className="text-sm text-[#94a3b8] mb-6">
          Enter a certificate ID to verify its authenticity on the blockchain.
        </p>

        <form onSubmit={handleSearch} className="flex gap-3">
          <input
            id="cert-id-input"
            type="number"
            min="1"
            className="input-field flex-1"
            placeholder="Certificate ID (e.g., 1)"
            value={certIdInput}
            onChange={(e) => setCertIdInput(e.target.value)}
            required
          />
          <button
            type="submit"
            className="btn-primary whitespace-nowrap"
            id="verify-btn"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="spinner" />
                Verifying...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                Verify
              </div>
            )}
          </button>
        </form>
      </div>

      {/* Error State */}
      {isError && searchId !== undefined && (
        <div className="glass-card p-8 text-center animate-slide-up" id="verify-error">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#f43f5e] to-[#e11d48] flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-[#f1f5f9] mb-2">
            Certificate Not Found
          </h3>
          <p className="text-sm text-[#94a3b8]">
            No certificate exists with ID #{certIdInput}. Please check the ID and try again.
          </p>
        </div>
      )}

      {/* Certificate Details */}
      {cert && !isError && (
        <div className="glass-card p-8 animate-slide-up" id="verify-result">
          {/* Verification Badge */}
          <div className="flex items-center gap-4 mb-8">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                cert.revoked
                  ? "bg-gradient-to-br from-[#f43f5e] to-[#e11d48]"
                  : "bg-gradient-to-br from-[#10b981] to-[#059669]"
              }`}
            >
              {cert.revoked ? (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <polyline points="20,6 9,17 4,12" />
                </svg>
              )}
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#f1f5f9]">
                Certificate #{cert.id.toString()}
              </h3>
              <span className={cert.revoked ? "badge-revoked" : "badge-active"}>
                {cert.revoked ? "Revoked" : "Verified & Active"}
              </span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid gap-5">
            <DetailRow
              label="Issuer"
              value={truncateAddress(cert.issuer)}
              fullValue={cert.issuer}
              mono
            />
            <DetailRow
              label="Recipient"
              value={truncateAddress(cert.recipient)}
              fullValue={cert.recipient}
              mono
            />
            <DetailRow
              label="Issued At"
              value={formatDate(cert.issuedAt)}
            />
            <DetailRow
              label="Certificate File (IPFS)"
              value={cert.ipfsHash}
              link={getIPFSUrl(cert.ipfsHash)}
              mono
            />
            <DetailRow
              label="Metadata (IPFS)"
              value={cert.metadataHash}
              link={getIPFSUrl(cert.metadataHash)}
              mono
            />
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({
  label,
  value,
  fullValue,
  link,
  mono,
}: {
  label: string;
  value: string;
  fullValue?: string;
  link?: string;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 py-3 border-b border-[rgba(255,255,255,0.04)] last:border-0">
      <span className="text-xs text-[#475569] uppercase tracking-wider min-w-[140px] pt-0.5">
        {label}
      </span>
      {link ? (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className={`text-sm text-[#a5b4fc] hover:text-[#c7d2fe] break-all transition-colors ${mono ? "font-mono" : ""}`}
          title={fullValue || value}
        >
          {value.length > 42 ? `${value.slice(0, 20)}...${value.slice(-8)}` : value}
          {" "}↗
        </a>
      ) : (
        <span
          className={`text-sm text-[#f1f5f9] break-all ${mono ? "font-mono" : ""}`}
          title={fullValue || value}
        >
          {value}
        </span>
      )}
    </div>
  );
}
