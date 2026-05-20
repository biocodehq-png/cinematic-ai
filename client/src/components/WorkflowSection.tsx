import { Lightbulb, Wand2, Layout, Image, Film, Mic2, Music, Download } from "lucide-react";

const workflowSteps = [
  {
    number: "01",
    icon: Lightbulb,
    title: "Idea",
    description: "Start with a concept. Describe your vision in natural language.",
  },
  {
    number: "02",
    icon: Wand2,
    title: "Prompt",
    description: "AI enhances and engineers your prompt for maximum creative output.",
  },
  {
    number: "03",
    icon: Layout,
    title: "Storyboard",
    description: "Generate visual storyboards to plan your cinematic sequence.",
  },
  {
    number: "04",
    icon: Image,
    title: "Keyframes",
    description: "Create precise keyframe images that define your visual style.",
  },
  {
    number: "05",
    icon: Film,
    title: "Video Generation",
    description: "Generate cinematic video from your keyframes and prompts.",
  },
  {
    number: "06",
    icon: Mic2,
    title: "Voiceover",
    description: "Add lifelike AI narration and dialogue to your scenes.",
  },
  {
    number: "07",
    icon: Music,
    title: "Music",
    description: "Compose original cinematic soundtracks that match your mood.",
  },
  {
    number: "08",
    icon: Download,
    title: "Export",
    description: "Export your final cinematic piece in any format, ready to share.",
  },
];

export default function WorkflowSection() {
  return (
    <section className="py-20 md:py-32 bg-card border-t border-border">
      <div className="container max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            From idea to
            <br />
            <span className="gradient-text">final cut.</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A complete end-to-end cinematic production pipeline, powered entirely by AI.
          </p>
        </div>

        {/* Workflow Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {workflowSteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={index} className="relative">
                {/* Step Card */}
                <div className="h-full p-6 rounded-xl border border-border bg-background/50 hover:bg-background hover:border-blue-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10">
                  {/* Step Number */}
                  <div className="text-4xl font-bold text-blue-500/20 mb-3">{step.number}</div>

                  {/* Icon */}
                  <div className="mb-4 inline-flex p-3 rounded-lg bg-blue-500/10">
                    <Icon className="w-6 h-6 text-blue-400" />
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-semibold mb-2">{step.title}</h3>

                  {/* Description */}
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>

                {/* Connection Line (hidden on last item) */}
                {index < workflowSteps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-0.5 bg-gradient-to-r from-blue-500/50 to-transparent transform -translate-y-1/2" />
                )}
              </div>
            );
          })}
        </div>

        {/* CTA Button */}
        <div className="text-center mt-12">
          <button className="px-8 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-all duration-200 hover:scale-105 active:scale-95">
            Start Your First Project
          </button>
        </div>
      </div>
    </section>
  );
}
