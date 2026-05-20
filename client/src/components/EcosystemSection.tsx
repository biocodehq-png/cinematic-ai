import { Video, Image, Mic, Music, MessageSquare, Zap } from "lucide-react";

const ecosystemItems = [
  {
    icon: Video,
    title: "AI Video",
    description: "Generate cinematic video from text or images. Kling, Sora, Runway, Seedance, Veo — all in one place.",
    models: ["Kling 3.0", "Sora", "Runway", "Seedance", "Veo"],
  },
  {
    icon: Image,
    title: "AI Image",
    description: "Create stunning visuals with the latest image models. From cinematic posters to character sheets.",
    models: ["Nano Banana 2", "GPT Image", "Flux", "Imagen"],
  },
  {
    icon: Mic,
    title: "AI Voice",
    description: "Lifelike voiceovers, voice cloning, and multilingual narration for your cinematic projects.",
    models: ["ElevenLabs", "Cartesia", "MiniMax"],
  },
  {
    icon: Music,
    title: "AI Music",
    description: "Compose original cinematic soundtracks and scores that match your visual narrative perfectly.",
    models: ["Lyria"],
  },
  {
    icon: MessageSquare,
    title: "AI Chat",
    description: "Script writing, storyboarding, prompt engineering, and creative direction with leading AI models.",
    models: ["ChatGPT", "Claude", "Gemini", "Grok"],
  },
  {
    icon: Zap,
    title: "AI Studio",
    description: "A cinematic production workspace. Storyboard, sequence shots, manage assets, and export your vision.",
    models: ["Full Workflow", "Timeline", "Assets"],
  },
];

export default function EcosystemSection() {
  return (
    <section id="ecosystem" className="py-20 md:py-32 bg-background border-t border-border">
      <div className="container max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Every creative tool,
            <br />
            <span className="gradient-text">one platform.</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            From concept to final cut — AI video, image, voice, music, and production tools unified in a single cinematic operating system.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ecosystemItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="group relative p-6 rounded-xl border border-border bg-card/50 hover:bg-card hover:border-blue-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10"
              >
                {/* Icon */}
                <div className="mb-4 inline-flex p-3 rounded-lg bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors">
                  <Icon className="w-6 h-6 text-blue-400" />
                </div>

                {/* Title */}
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>

                {/* Description */}
                <p className="text-sm text-muted-foreground mb-4">{item.description}</p>

                {/* Model Tags */}
                <div className="flex flex-wrap gap-2">
                  {item.models.map((model, idx) => (
                    <span
                      key={idx}
                      className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20 hover:border-blue-500/50 transition-colors"
                    >
                      {model}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
