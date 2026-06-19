"use client";

import Link from "next/link";
import { useAccount, useReadContract } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { CONTRACT_ADDRESS, CERTIFICATE_REGISTRY_ABI } from "@/lib/contract";

export default function Home() {
  const { isConnected } = useAccount();

  const { data: totalCerts } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CERTIFICATE_REGISTRY_ABI,
    functionName: "totalCertificates",
  });

  const { data: contractVersion } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CERTIFICATE_REGISTRY_ABI,
    functionName: "version",
  });

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="hero-gradient relative min-h-[90vh] flex items-center justify-center px-4 pt-16" id="hero">
        <div className="mesh-gradient" />

        {/* Floating orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-[#6366f1] rounded-full opacity-[0.04] blur-[100px] animate-float" />
        <div className="absolute bottom-1/3 right-1/4 w-48 h-48 bg-[#8b5cf6] rounded-full opacity-[0.05] blur-[80px] animate-float" style={{ animationDelay: "2s" }} />
        <div className="absolute top-1/2 right-1/3 w-32 h-32 bg-[#10b981] rounded-full opacity-[0.04] blur-[60px] animate-float" style={{ animationDelay: "4s" }} />

        <div className="relative max-w-4xl mx-auto text-center z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(99,102,241,0.08)] border border-[rgba(99,102,241,0.15)] mb-8 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
            <span className="text-sm text-[#a5b4fc] font-medium">
              Powered by Ethereum & IPFS
            </span>
          </div>

          {/* Title */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 animate-slide-up leading-tight">
            <span className="text-[#f1f5f9]">Tamper-Proof</span>
            <br />
            <span className="gradient-text">Certificates</span>
            <br />
            <span className="text-[#f1f5f9]">On-Chain</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-[#94a3b8] max-w-2xl mx-auto mb-10 animate-slide-up stagger-2">
            Issue, verify, and manage blockchain-backed certificates with
            decentralized storage. No middlemen. No tampering. Pure trust.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up stagger-3">
            {isConnected ? (
              <>
                <Link href="/issue" className="btn-primary text-center" id="cta-issue">
                  Issue Certificate
                </Link>
                <Link href="/verify" className="btn-secondary text-center" id="cta-verify">
                  Verify Certificate
                </Link>
              </>
            ) : (
              <ConnectButton />
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4" id="features">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#f1f5f9] mb-4">
              Fully Decentralized Architecture
            </h2>
            <p className="text-[#94a3b8] max-w-2xl mx-auto">
              Every component of CertVault is decentralized. No central servers,
              no single points of failure.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="glass-card p-8 animate-slide-up opacity-0 stagger-1" id="feature-blockchain">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center mb-5">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                  <path d="M2 17l10 5 10-5"/>
                  <path d="M2 12l10 5 10-5"/>
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#f1f5f9] mb-2">
                Blockchain Records
              </h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Certificates are recorded on Ethereum via UUPS upgradeable smart contracts.
                Immutable, transparent, and publicly verifiable by anyone.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-card p-8 animate-slide-up opacity-0 stagger-2" id="feature-ipfs">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#10b981] to-[#059669] flex items-center justify-center mb-5">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                  <polyline points="17,8 12,3 7,8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#f1f5f9] mb-2">
                IPFS Storage
              </h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Certificate files and metadata stored on IPFS via Pinata.
                Content-addressed hashes ensure files can never be altered.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-card p-8 animate-slide-up opacity-0 stagger-3" id="feature-wallet">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#f59e0b] to-[#f97316] flex items-center justify-center mb-5">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                  <line x1="1" y1="10" x2="23" y2="10"/>
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#f1f5f9] mb-2">
                Wallet Authentication
              </h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                No passwords or accounts needed. Connect with MetaMask or
                WalletConnect and sign transactions directly from your wallet.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 border-t border-[rgba(255,255,255,0.04)]" id="stats">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <StatCard
              label="Certificates Issued"
              value={totalCerts ? totalCerts.toString() : "0"}
              icon="📜"
            />
            <StatCard
              label="Network"
              value="Sepolia"
              icon="🔗"
            />
            <StatCard
              label="Storage"
              value="IPFS"
              icon="💾"
            />
            <StatCard
              label="Contract Version"
              value={contractVersion ? (contractVersion as string) : "—"}
              icon="⚡"
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-4" id="how-it-works">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#f1f5f9] mb-4">
            How It Works
          </h2>
          <p className="text-[#94a3b8] max-w-2xl mx-auto mb-16">
            A completely decentralized workflow from start to finish.
          </p>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Connect Wallet", desc: "Link MetaMask or any Web3 wallet" },
              { step: "02", title: "Upload to IPFS", desc: "Certificate file pinned to IPFS" },
              { step: "03", title: "Record On-Chain", desc: "IPFS hash stored on Ethereum" },
              { step: "04", title: "Verify Anytime", desc: "Anyone can verify authenticity" },
            ].map((item, i) => (
              <div key={item.step} className="animate-slide-up opacity-0" style={{ animationDelay: `${i * 0.15}s` }}>
                <div className="text-3xl font-bold gradient-text mb-3">{item.step}</div>
                <h3 className="text-[#f1f5f9] font-semibold mb-1">{item.title}</h3>
                <p className="text-sm text-[#94a3b8]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-[rgba(255,255,255,0.04)]" id="footer">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                <path d="M12 2L2 7l10 5 10-5-10-5z"/>
              </svg>
            </div>
            <span className="text-sm text-[#475569]">
              CertVault — Fully Decentralized
            </span>
          </div>
          <div className="flex gap-6 text-sm text-[#475569]">
            <a href="https://sepolia.etherscan.io" target="_blank" rel="noopener noreferrer" className="hover:text-[#94a3b8] transition-colors">
              Etherscan
            </a>
            <a href="https://ipfs.io" target="_blank" rel="noopener noreferrer" className="hover:text-[#94a3b8] transition-colors">
              IPFS
            </a>
            <a href="https://thegraph.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#94a3b8] transition-colors">
              The Graph
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="glass-card p-6 text-center">
      <div className="text-2xl mb-2">{icon}</div>
      <div className="text-2xl font-bold text-[#f1f5f9] mb-1">{value}</div>
      <div className="text-xs text-[#475569] uppercase tracking-wider">{label}</div>
    </div>
  );
}
