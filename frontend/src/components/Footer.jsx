const LUMIE_LOGO =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuA1IzsJu_gKsRjbtTlHlwDtZ3n3eE-1GctfyD0_QCU8PQWG2ZW5zq7Ne51n6EC4aj6_R1T-dnLESNbhA_8zOWYKJJ6bwV-4aExxIcQL6KmzdWTj6x35stz9mT783O8mkYlWXJsufKao5kexr07Y0d9Rk_9X_BxELctMJlNk5z9yArNNZggbX4bJl4RbZii1yL0-Vb1iYV5gWJNyCldNuq-Z-W1n9MIWX15m9i5IcIOzfR71AnjXe2nnrA';

export default function Footer() {
  return (
    <footer className="bg-surface-container-high border-t border-outline-variant w-full mt-auto">
      <div className="flex flex-col md:flex-row justify-between items-center px-6 py-10 max-w-container-max mx-auto space-y-6 md:space-y-0 text-on-surface-variant">
        <div className="flex items-center gap-2 font-headline-sm text-headline-sm font-bold text-primary">
          <img alt="Lumie Logo" className="w-8 h-8 object-contain" src={LUMIE_LOGO} />
          <span>Lumie</span>
        </div>
        <nav className="flex flex-wrap justify-center gap-6 font-label-caps text-label-caps">
          <a className="hover:text-primary transition-colors" href="#">Terms of Service</a>
          <a className="hover:text-primary transition-colors" href="#">Privacy Policy</a>
          <a className="hover:text-primary transition-colors" href="#">Contact Us</a>
          <a className="hover:text-primary transition-colors" href="#">About Us</a>
        </nav>
        <div className="font-label-caps text-label-caps">
          © 2026 Lumie. All rights reserved.
        </div>
      </div>
    </footer>
  );
}