"use client";

import { getIPFSUrl } from "@/lib/pinata";

interface CertificateCardProps {
  id: string | number;
  issuer: string;
  recipient: string;
  ipfsHash: string;
  issuedAt: number | string;
  revoked: boolean;
  index?: number;
}

export function CertificateCard({
  id,
  issuer,
  recipient,
  ipfsHash,
  issuedAt,
  revoked,
  index = 0,
}: CertificateCardProps) {
  const timestamp =
    typeof issuedAt === "string" ? parseInt(issuedAt) : issuedAt;
  const date = new Date(timestamp * 1000);
  const formattedDate = date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const truncateAddress = (addr: string) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  return (
    <div
      className="glass-card p-6 animate-slide-up opacity-0"
      style={{ animationDelay: `${index * 0.1}s` }}
      id={`certificate-card-${id}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center text-white font-bold text-sm">
            #{String(id)}
          </div>
          <div>
            <h3 className="font-semibold text-[#f1f5f9]">
              Certificate #{String(id)}
            </h3>
            <p className="text-xs text-[#94a3b8]">{formattedDate}</p>
          </div>
        </div>
        <span className={revoked ? "badge-revoked" : "badge-active"}>
          {revoked ? "Revoked" : "Active"}
        </span>
      </div>

      {/* Details */}
      <div className="space-y-3">
        <div>
          <p className="text-xs text-[#475569] uppercase tracking-wider mb-1">
            Issuer
          </p>
          <p className="text-sm text-[#94a3b8] font-mono">
            {truncateAddress(issuer)}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#475569] uppercase tracking-wider mb-1">
            Recipient
          </p>
          <p className="text-sm text-[#94a3b8] font-mono">
            {truncateAddress(recipient)}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-5 pt-4 border-t border-[rgba(255,255,255,0.06)] flex gap-3">
        <a
          href={getIPFSUrl(ipfsHash)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 text-center py-2 px-3 rounded-lg text-sm font-medium bg-[rgba(99,102,241,0.1)] text-[#a5b4fc] hover:bg-[rgba(99,102,241,0.2)] transition-colors"
        >
          View on IPFS
        </a>
        <a
          href={`https://sepolia.etherscan.io/tx/${ipfsHash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="py-2 px-3 rounded-lg text-sm font-medium text-[#94a3b8] hover:text-[#f1f5f9] hover:bg-[rgba(255,255,255,0.04)] transition-colors"
        >
          Etherscan ↗
        </a>
      </div>
    </div>
  );
}
