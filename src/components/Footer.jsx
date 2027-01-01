import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-ink text-white mt-24 border-t border-line-light">
      <div className="ed-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pb-12 border-b border-line-light">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-terracotta text-white flex items-center justify-center text-[13px] font-semibold">
                BH
              </div>
              <span className="text-[15px] font-semibold uppercase tracking-[0.08em]">
                BridgeHub Spaces
              </span>
            </div>
            <p className="text-[14px] text-white/65 leading-relaxed max-w-xs">
              Architectural coworking & meeting room booking platform powered by stateful JWT rotation,
              advisory-locked scheduling, and HMAC-verified payment flows.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white/50">Platform</p>
            <div className="flex flex-col gap-2.5 text-[14px] text-white/80">
              <Link to="/spaces" className="hover:text-terracotta transition-colors">
                Explore Catalog
              </Link>
              <Link to="/login" className="hover:text-terracotta transition-colors">
                Sign In
              </Link>
              <Link to="/register" className="hover:text-terracotta transition-colors">
                Partner as Vendor
              </Link>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white/50">
              Architecture & Docs
            </p>
            <div className="flex flex-col gap-2.5 text-[14px] text-white/80">
              <a
                href="https://bridgehubspaces.duckdns.org/v1/docs"
                target="_blank"
                rel="noreferrer"
                className="hover:text-terracotta transition-colors"
              >
                Swagger OpenAPI 3.0
              </a>
              <a
                href="https://bridgehubspaces.duckdns.org/v1/health/ready"
                target="_blank"
                rel="noreferrer"
                className="hover:text-terracotta transition-colors"
              >
                Live API Health Check
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] text-white/50 uppercase tracking-[0.08em]">
          <span>&copy; {new Date().getFullYear()} BridgeHub Spaces. All rights reserved.</span>
          <span>Surabaya, Indonesia</span>
        </div>
      </div>
    </footer>
  );
}
