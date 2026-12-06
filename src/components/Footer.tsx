import { Link } from "react-router-dom";

const quickLinks = [
  { label: "Services", href: "/services" },
  { label: "Process", href: "/process" },
  { label: "Products", href: "/products" },
  { label: "Industries", href: "/industries" },
  { label: "Why Us", href: "/why-us" },
  { label: "About Us", href: "/about" },
  { label: "Careers (We're Hiring)", href: "/careers" },
  { label: "Partner & Affiliate Program", href: "/partners" },
];

const serviceLinks = ["Mobile Apps", "Web Platforms", "SaaS Products", "AI Systems", "Automation", "Cloud"];

const Footer = () => {
  return (
    <footer className="border-t border-border bg-secondary/30 py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="mb-4">
              <img 
                src="/header-logo.png" 
                alt="Fusion Engine Technology" 
                className="h-12 w-auto sm:h-14 md:h-16 lg:h-20 xl:h-24 object-contain drop-shadow-lg transition-all duration-300 group-hover:scale-105"
                loading="lazy"
                decoding="async"
                style={{
                  maxWidth: '180px',
                  height: 'auto'
                }}
              />
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your technical partner for business growth and success. We build, launch, and scale digital solutions that drive measurable results.
            </p>
            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <img 
                  src="/assets/msme.png" 
                  alt="MSME Registered" 
                  className="h-12 w-auto object-contain bg-white rounded-md p-1.5 border border-border shadow-sm transition-transform hover:scale-105"
                />
                <img 
                  src="/assets/gem-logo.png" 
                  alt="GeM Portal" 
                  className="h-12 w-auto object-contain bg-white rounded-md p-1.5 border border-border shadow-sm transition-transform hover:scale-105"
                />
                <img 
                  src="/assets/duns.png" 
                  alt="DUNS Registered" 
                  className="h-12 w-auto object-contain bg-white rounded-md p-1.5 border border-border shadow-sm transition-transform hover:scale-105"
                />
                <div className="h-12 flex items-center gap-2 bg-white rounded-md px-3 border border-border shadow-sm transition-transform hover:scale-105">
                  <img loading="lazy" decoding="async" width={24} height={24} src="/assets/google-business.png" alt="Google Business" className="h-6 w-6 object-contain shrink-0" />
                  <div className="flex flex-col justify-center">
                    <span className="text-[9px] font-bold text-gray-500 uppercase leading-none mb-0.5 tracking-wider">Verified on</span>
                    <span className="text-[11px] font-bold text-gray-900 leading-none">Google Business</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm">Quick Links</h4>
            <ul className="space-y-2">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <Link to={l.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm">Services</h4>
            <ul className="space-y-2">
              {serviceLinks.map((l) => (
                <li key={l}>
                  <span className="text-sm text-muted-foreground">{l}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm">Contact</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="mailto:fusionenginetechnology@gmail.com" className="hover:text-foreground transition-colors">
                  fusionenginetechnology@gmail.com
                </a>
              </li>
              <li>
                <a href="https://wa.me/916369884331" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
                  WhatsApp: +91 63698 84331
                </a>
              </li>
              <li className="text-xs leading-relaxed">
                Palacode, Dharmapuri,<br />
                Tamil Nadu - 636808, India
              </li>
            </ul>
            <div className="flex items-center gap-3 mt-4">
              <a href="https://www.linkedin.com/in/fusion-engine-technology-815b1a403/" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center hover:bg-blue-600 hover:text-white transition-colors" title="LinkedIn">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>
              </a>
              <a href="https://www.instagram.com/prakash_r_1908" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center hover:bg-pink-600 hover:text-white transition-colors" title="Instagram">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
            </div>
          </div>
        </div>

        {/* Footer Bottom Bar with Copyright & Legal Links */}
        <div className="mt-8 pt-6 border-t border-border/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div>
            © {new Date().getFullYear()} Fusion Engine Technology. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
            <Link to="/privacy" className="hover:text-foreground transition-colors font-medium">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-foreground transition-colors font-medium">
              Terms & Conditions
            </Link>
            <Link to="/cookies" className="hover:text-foreground transition-colors font-medium">
              Cookie Policy
            </Link>
            <Link to="/refund-policy" className="hover:text-foreground transition-colors font-medium">
              Refund & Cancellation
            </Link>
            <Link
              to="/portal/login"
              className="px-3 py-1 rounded-md border border-border/60 bg-secondary/50 hover:bg-secondary hover:text-foreground transition-colors font-medium"
            >
              Portal Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
