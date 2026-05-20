import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import EcosystemSection from "@/components/EcosystemSection";
import PoweredBySection from "@/components/PoweredBySection";
import StudioSection from "@/components/StudioSection";
import WorkflowSection from "@/components/WorkflowSection";
import GallerySection from "@/components/GallerySection";
import PricingSection from "@/components/PricingSection";
import { CreditDisplay } from "@/components/CreditDisplay";

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, navigate] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">C</span>
            </div>
            <span className="font-bold text-lg hidden sm:inline">CINEAI</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#ecosystem" className="text-sm font-medium hover:text-blue-400 transition-colors">
              Ecosystem
            </a>
            <a href="#models" className="text-sm font-medium hover:text-blue-400 transition-colors">
              Models
            </a>
            <a href="#studio" className="text-sm font-medium hover:text-blue-400 transition-colors">
              Studio
            </a>
            <a href="#gallery" className="text-sm font-medium hover:text-blue-400 transition-colors">
              Gallery
            </a>
            <a href="#pricing" className="text-sm font-medium hover:text-blue-400 transition-colors">
              Pricing
            </a>
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <CreditDisplay compact />
                <span className="text-sm text-muted-foreground">
                  {user?.name || user?.email}
                </span>
                <Button
                  onClick={() => navigate("/dashboard")}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Dashboard
                </Button>
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  size="sm"
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={() => (window.location.href = getLoginUrl())}
                  variant="outline"
                  size="sm"
                >
                  Sign In
                </Button>
                <Button
                  onClick={() => {
                    window.location.href = getLoginUrl();
                  }}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Start Creating
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-md">
            <div className="container py-4 flex flex-col gap-4">
              <a href="#ecosystem" className="text-sm font-medium hover:text-blue-400">
                Ecosystem
              </a>
              <a href="#models" className="text-sm font-medium hover:text-blue-400">
                Models
              </a>
              <a href="#studio" className="text-sm font-medium hover:text-blue-400">
                Studio
              </a>
              <a href="#gallery" className="text-sm font-medium hover:text-blue-400">
                Gallery
              </a>
              <a href="#pricing" className="text-sm font-medium hover:text-blue-400">
                Pricing
              </a>
              <div className="border-t border-border pt-4 flex flex-col gap-2">
                {isAuthenticated ? (
                  <>
                    <span className="text-sm text-muted-foreground">
                      {user?.name || user?.email}
                    </span>
                    <Button
                      onClick={handleLogout}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      onClick={() => {
                        window.location.href = getLoginUrl();
                      }}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      Sign In
                    </Button>
                    <Button
                      onClick={() => {
                        window.location.href = getLoginUrl();
                      }}
                      size="sm"
                      className="w-full bg-blue-600 hover:bg-blue-700"
                    >
                      Start Creating
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section
        className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden"
        style={{
          backgroundImage: `url('https://d2xsxph8kpxj0f.cloudfront.net/310519663475566795/4cfywhjt4LiGhvxpWNKDt3/hero-bg-cinematic-9JhmKLM7gjnpTbWbPj7qyC.webp')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

        {/* Content */}
        <div className="relative container max-w-4xl mx-auto px-4 text-center py-20">
          <div className="mb-6 inline-block px-4 py-2 rounded-full border border-blue-500/30 bg-blue-500/10 backdrop-blur-sm">
            <span className="text-xs font-semibold text-blue-300 uppercase tracking-wider">
              THE CINEMATIC AI OPERATING SYSTEM
            </span>
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
            Create{" "}
            <span className="gradient-text">Cinematic</span>
            <br />
            Worlds with{" "}
            <span className="text-yellow-400">AI</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            The world's most advanced platform for AI video, image, audio, and music generation.
            Direct cinema with artificial intelligence.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button
              onClick={() => {
                window.location.href = getLoginUrl();
              }}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
            >
              Start Creating Free
            </Button>
            <Button
              onClick={() => {
                const element = document.getElementById("ecosystem");
                if (element) {
                  element.scrollIntoView({ behavior: "smooth" });
                }
              }}
              size="lg"
              variant="outline"
              className="border-blue-500 text-blue-400 hover:bg-blue-500/10 font-semibold px-8 py-3 rounded-lg"
            >
              Explore Ecosystem
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 md:gap-8 text-center">
            <div>
              <div className="text-2xl md:text-3xl font-bold text-blue-400">17+</div>
              <div className="text-xs md:text-sm text-muted-foreground">AI Models</div>
            </div>
            <div>
              <div className="text-2xl md:text-3xl font-bold text-purple-400">6</div>
              <div className="text-xs md:text-sm text-muted-foreground">Generation Types</div>
            </div>
            <div>
              <div className="text-2xl md:text-3xl font-bold text-pink-400">∞</div>
              <div className="text-xs md:text-sm text-muted-foreground">Creative Possibilities</div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-blue-400 rounded-full flex items-start justify-center p-2">
            <div className="w-1 h-2 bg-blue-400 rounded-full animate-pulse" />
          </div>
        </div>
      </section>

      {/* AI Ecosystem Section */}
      <EcosystemSection />

      {/* Powered By Section */}
      <PoweredBySection />

      {/* AI Studio Section */}
      <StudioSection />

      {/* Creative Workflow Section */}
      <WorkflowSection />

      {/* Showcase Gallery Section */}
      <GallerySection />

      {/* Pricing Section */}
      <PricingSection />

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">About</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Press</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Cookie Policy</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">GDPR</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">API Reference</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Connect</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Twitter</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Discord</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">GitHub</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground">
            <p>&copy; 2026 CinematicAI. All rights reserved.</p>
            <p>Made with Manus</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
