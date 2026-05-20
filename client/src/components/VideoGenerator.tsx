import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  Loader2,
  Play,
  Zap,
  Clock,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

interface VideoGeneratorProps {
  projectId?: string;
  onVideoGenerated?: (jobId: string) => void;
}

export function VideoGenerator({
  projectId,
  onVideoGenerated,
}: VideoGeneratorProps) {
  const [prompt, setPrompt] = useState("");
  const [duration, setDuration] = useState(10);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16" | "1:1" | "4:3">("16:9");
  const [model, setModel] = useState<"gen3" | "gen2">("gen3");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedJobId, setGeneratedJobId] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<string | null>(null);

  const utils = trpc.useUtils();
  const generateMutation = trpc.video.generateVideo.useMutation({
    onSuccess: (result) => {
      setGeneratedJobId(result.jobId);
      setJobStatus("pending");
      onVideoGenerated?.(result.jobId);
      toast.success("Video generation started! Check status below.");
      if (projectId) {
        utils.assets.listByProject.invalidate({ projectId });
      }
    },
    onError: (error) => {
      toast.error(`Generation failed: ${error.message}`);
    },
  });

  const statusMutation = trpc.video.getVideoStatus.useQuery(
    {
      jobId: generatedJobId || "",
      projectId,
    },
    {
      enabled: !!generatedJobId,
      refetchInterval: generatedJobId && jobStatus !== "SUCCEEDED" ? 5000 : false,
      onSuccess: (result) => {
        setJobStatus(result.status);
        if (result.status === "SUCCEEDED") {
          toast.success("Video generated successfully!");
        } else if (result.status === "FAILED") {
          toast.error("Video generation failed");
        }
      },
    }
  );

  const cancelMutation = trpc.video.cancelVideoJob.useMutation({
    onSuccess: () => {
      setGeneratedJobId(null);
      setJobStatus(null);
      toast.success("Video generation cancelled");
    },
    onError: (error) => {
      toast.error(`Cancel failed: ${error.message}`);
    },
  });

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }

    if (prompt.trim().length < 20) {
      toast.error("Prompt must be at least 20 characters");
      return;
    }

    setIsGenerating(true);
    try {
      await generateMutation.mutateAsync({
        prompt: prompt.trim(),
        projectId,
        duration,
        aspectRatio,
        model,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCancel = async () => {
    if (!generatedJobId) return;
    await cancelMutation.mutateAsync({
      jobId: generatedJobId,
      projectId,
    });
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case "PENDING":
      case "RUNNING":
        return "bg-blue-500";
      case "SUCCEEDED":
        return "bg-green-500";
      case "FAILED":
        return "bg-red-500";
      case "CANCELLED":
        return "bg-gray-500";
      default:
        return "bg-gray-400";
    }
  };

  const getStatusIcon = (status: string | null) => {
    switch (status) {
      case "PENDING":
      case "RUNNING":
        return <Loader2 className="w-4 h-4 animate-spin" />;
      case "SUCCEEDED":
        return <CheckCircle2 className="w-4 h-4" />;
      case "FAILED":
      case "CANCELLED":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Generation Form */}
      <Card className="p-6 space-y-4">
        <div>
          <h3 className="font-semibold flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            Generate Video with Runway
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Create stunning AI videos using Runway's Gen-3 model
          </p>
        </div>

        {/* Prompt */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Video Prompt</label>
          <Textarea
            placeholder="Describe the video you want to generate. Be specific about style, mood, and content (minimum 20 characters)..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isGenerating || !!generatedJobId}
            className="min-h-24 resize-none"
          />
          <p className="text-xs text-muted-foreground">
            {prompt.length} characters
          </p>
        </div>

        {/* Settings Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* Duration */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Duration: {duration}s
            </label>
            <Slider
              value={[duration]}
              onValueChange={(value) => setDuration(value[0])}
              min={1}
              max={60}
              step={1}
              disabled={isGenerating || !!generatedJobId}
              className="w-full"
            />
          </div>

          {/* Aspect Ratio */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Aspect Ratio</label>
            <Select
              value={aspectRatio}
              onValueChange={(value) =>
                setAspectRatio(value as "16:9" | "9:16" | "1:1" | "4:3")
              }
              disabled={isGenerating || !!generatedJobId}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="16:9">16:9 (Landscape)</SelectItem>
                <SelectItem value="9:16">9:16 (Portrait)</SelectItem>
                <SelectItem value="1:1">1:1 (Square)</SelectItem>
                <SelectItem value="4:3">4:3 (Standard)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Model */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Model</label>
            <Select
              value={model}
              onValueChange={(value) => setModel(value as "gen3" | "gen2")}
              disabled={isGenerating || !!generatedJobId}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gen3">Gen-3 (Latest)</SelectItem>
                <SelectItem value="gen2">Gen-2 (Stable)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Generate Button */}
        <Button
          onClick={handleGenerate}
          disabled={
            isGenerating ||
            !!generatedJobId ||
            !prompt.trim() ||
            prompt.trim().length < 20
          }
          size="lg"
          className="w-full gap-2"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Generate Video
            </>
          )}
        </Button>
      </Card>

      {/* Status Card */}
      {generatedJobId && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getStatusIcon(jobStatus)}
              <div>
                <p className="font-semibold text-sm">Generation Status</p>
                <p className="text-xs text-muted-foreground">
                  Job ID: {generatedJobId.slice(0, 12)}...
                </p>
              </div>
            </div>
            <Badge className={`${getStatusColor(jobStatus)} text-white`}>
              {jobStatus || "UNKNOWN"}
            </Badge>
          </div>

          {/* Progress Info */}
          {jobStatus && jobStatus !== "SUCCEEDED" && jobStatus !== "FAILED" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Generating video...</span>
                <span className="text-muted-foreground">
                  {statusMutation.data?.progress || 0}%
                </span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{
                    width: `${statusMutation.data?.progress || 0}%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                This may take several minutes depending on duration and complexity
              </p>
            </div>
          )}

          {/* Success Message */}
          {jobStatus === "SUCCEEDED" && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3">
              <p className="text-sm text-green-700 dark:text-green-400">
                ✓ Video generated successfully! Check your asset library to download.
              </p>
            </div>
          )}

          {/* Error Message */}
          {jobStatus === "FAILED" && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              <p className="text-sm text-red-700 dark:text-red-400">
                ✗ Video generation failed. Please try again with a different prompt.
              </p>
            </div>
          )}

          {/* Cancel Button */}
          {jobStatus &&
            jobStatus !== "SUCCEEDED" &&
            jobStatus !== "FAILED" &&
            jobStatus !== "CANCELLED" && (
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={cancelMutation.isPending}
                className="w-full"
              >
                {cancelMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Cancelling...
                  </>
                ) : (
                  "Cancel Generation"
                )}
              </Button>
            )}

          {/* Reset Button */}
          {(jobStatus === "SUCCEEDED" ||
            jobStatus === "FAILED" ||
            jobStatus === "CANCELLED") && (
            <Button
              variant="outline"
              onClick={() => {
                setGeneratedJobId(null);
                setJobStatus(null);
                setPrompt("");
              }}
              className="w-full"
            >
              Generate Another Video
            </Button>
          )}
        </Card>
      )}

      {/* Info Card */}
      <Card className="p-4 bg-blue-500/5 border-blue-500/20">
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm space-y-1">
            <p className="font-medium text-blue-900 dark:text-blue-400">
              Video Generation Tips
            </p>
            <ul className="text-xs text-blue-800 dark:text-blue-300 space-y-1">
              <li>• Use detailed, descriptive prompts for better results</li>
              <li>• Specify style, mood, camera movement, and subjects</li>
              <li>• Longer videos take more time to generate</li>
              <li>• Generation typically takes 2-10 minutes</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
