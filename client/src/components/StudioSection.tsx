import { Layers, Zap, Clock, Bookmark, FolderOpen, Scissors, History, Save } from "lucide-react";

const studioFeatures = [
  {
    icon: Zap,
    title: "Scene Generation",
    description: "Generate individual shots from text or image prompts",
  },
  {
    icon: Layers,
    title: "Storyboarding",
    description: "Visual storyboard builder with AI-assisted panel creation",
  },
  {
    icon: Clock,
    title: "Timeline Editor",
    description: "Sequence and arrange your shots in a cinematic timeline",
  },
  {
    icon: Bookmark,
    title: "Prompt Workflow",
    description: "Save, enhance, and reuse your best creative prompts",
  },
  {
    icon: FolderOpen,
    title: "Asset Management",
    description: "Organize all your generated assets in one workspace",
  },
  {
    icon: Scissors,
    title: "Shot Sequencing",
    description: "Order and transition between shots with precision",
  },
  {
    icon: History,
    title: "Generation History",
    description: "Full history of every generation with one-click restore",
  },
  {
    icon: Save,
    title: "Workspace Persistence",
    description: "Your projects are always saved and ready to continue",
  },
];

export default function StudioSection() {
  return (
    <section id="studio" className="py-20 md:py-32 bg-background border-t border-border">
      <div className="container max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: Features Grid */}
          <div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Your cinematic
              <br />
              <span className="gradient-text">production cockpit.</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              A futuristic filmmaking workspace where you storyboard, generate, sequence, and export your cinematic vision — all without leaving the platform.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {studioFeatures.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={index} className="group p-4 rounded-lg border border-border bg-card/50 hover:bg-card hover:border-blue-500/50 transition-all duration-300">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors flex-shrink-0">
                        <Icon className="w-5 h-5 text-blue-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm mb-1">{feature.title}</h4>
                        <p className="text-xs text-muted-foreground">{feature.description}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Studio Mockup Image */}
          <div className="relative">
            <div className="rounded-xl overflow-hidden border border-border shadow-2xl shadow-blue-500/20">
              <img
                src="https://d2xsxph8kpxj0f.cloudfront.net/310519663475566795/4cfywhjt4LiGhvxpWNKDt3/ai-studio-mockup-3K7aLvgf6Qyw5JCKnokfRD.webp"
                alt="AI Studio Interface"
                className="w-full h-auto"
              />
            </div>
            {/* Glow effect */}
            <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-blue-500/0 via-blue-500/0 to-purple-500/10 pointer-events-none" />
          </div>
        </div>
      </div>
    </section>
  );
}
