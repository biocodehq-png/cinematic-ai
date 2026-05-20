import { useParams } from "wouter";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Settings } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { AssetLibrary } from "@/components/AssetLibrary";
import { ImageGenerator } from "@/components/ImageGenerator";
import { AIChat } from "@/components/AIChat";
import { VoiceTranscription } from "@/components/VoiceTranscription";
import { VideoGenerator } from "@/components/VideoGenerator";
import { FalImageGenerator } from "@/components/FalImageGenerator";
import { FalVideoGenerator } from "@/components/FalVideoGenerator";
import { AdvancedGalleryView } from "@/components/AdvancedGalleryView";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ProjectEditor() {
  const { projectId } = useParams<{ projectId: string }>();
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();

  // Fetch project details
  const { data: project, isLoading, error } = trpc.projects.get.useQuery(
    { projectId: projectId || "" },
    { enabled: !!projectId && isAuthenticated }
  ) as any;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-8 max-w-md">
          <h2 className="text-2xl font-bold mb-4">Sign In Required</h2>
          <p className="text-muted-foreground mb-6">
            Please sign in to access your projects.
          </p>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-8 max-w-md">
          <h2 className="text-2xl font-bold mb-4">Project Not Found</h2>
          <p className="text-muted-foreground mb-6">
            The project you're looking for doesn't exist or you don't have access to it.
          </p>
          <Button onClick={() => navigate("/dashboard")}>Back to Dashboard</Button>
        </Card>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-slate-100 text-slate-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "archived":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/dashboard")}
                className="gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold">{project.name}</h1>
                <p className="text-sm text-muted-foreground">
                  Created {new Date(project.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge className={getStatusColor(project.status)}>
                {project.status.replace("_", " ").toUpperCase()}
              </Badge>
              <Button variant="outline" size="sm" className="gap-2">
                <Settings className="w-4 h-4" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="assets" className="w-full">
          <TabsList className="grid w-full max-w-5xl grid-cols-10 overflow-x-auto">
            <TabsTrigger value="assets">Assets</TabsTrigger>
            <TabsTrigger value="gallery">Gallery</TabsTrigger>
            <TabsTrigger value="generate-image">Image</TabsTrigger>
            <TabsTrigger value="fal-image">Fal Image</TabsTrigger>
            <TabsTrigger value="generate-video">Video</TabsTrigger>
            <TabsTrigger value="fal-video">Fal Video</TabsTrigger>
            <TabsTrigger value="chat">Chat</TabsTrigger>
            <TabsTrigger value="transcribe">Transcribe</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="details">Details</TabsTrigger>
          </TabsList>

          {/* Assets Tab */}
          <TabsContent value="assets" className="mt-6">
            <AssetLibrary projectId={project.id} />
          </TabsContent>

          {/* Gallery Tab */}
          <TabsContent value="gallery" className="mt-6">
            <AdvancedGalleryView projectId={project.id} />
          </TabsContent>

          {/* Image Generator Tab */}
          <TabsContent value="generate-image" className="mt-6">
            <ImageGenerator
              projectId={project.id}
              onImageGenerated={() => {
                // Optionally refresh asset library
              }}
            />
          </TabsContent>

          {/* Fal Image Generator Tab */}
          <TabsContent value="fal-image" className="mt-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Generate Images with Fal.ai</h3>
              <FalImageGenerator
                projectId={project.id}
                onSuccess={() => {
                  // Optionally refresh asset library
                }}
              />
            </Card>
          </TabsContent>

          {/* Video Generator Tab */}
          <TabsContent value="generate-video" className="mt-6">
            <VideoGenerator
              projectId={project.id}
              onVideoGenerated={() => {
                // Optionally refresh asset library
              }}
            />
          </TabsContent>

          {/* Fal Video Generator Tab */}
          <TabsContent value="fal-video" className="mt-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Generate Videos with Fal.ai</h3>
              <FalVideoGenerator
                projectId={project.id}
                onSuccess={() => {
                  // Optionally refresh asset library
                }}
              />
            </Card>
          </TabsContent>

          {/* AI Chat Tab */}
          <TabsContent value="chat" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-96">
                <AIChat
                  projectId={project.id}
                  mode="general"
                  onPromptGenerated={() => {
                    // Could auto-switch to generate tab with prompt
                  }}
                />
              </div>
              <div className="h-96">
                <AIChat
                  projectId={project.id}
                  mode="prompt-assist"
                  onPromptGenerated={() => {
                    // Could auto-switch to generate tab with prompt
                  }}
                />
              </div>
            </div>
          </TabsContent>

          {/* Voice Transcription Tab */}
          <TabsContent value="transcribe" className="mt-6">
            <VoiceTranscription
              projectId={project.id}
              onTranscriptionComplete={() => {
                // Optionally refresh asset library
              }}
            />
          </TabsContent>

          {/* Timeline Tab */}
          <TabsContent value="timeline" className="mt-6">
            <Card className="p-12 text-center">
              <h3 className="text-lg font-semibold mb-2">Timeline Editor</h3>
              <p className="text-muted-foreground">
                Timeline editing features coming soon. Arrange and edit your assets here.
              </p>
            </Card>
          </TabsContent>

          {/* Details Tab */}
          <TabsContent value="details" className="mt-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Project Details</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Name</label>
                  <p className="text-lg font-semibold mt-1">{project.name}</p>
                </div>
                {project.description && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Description</label>
                    <p className="text-base mt-1">{project.description}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <Badge className={`${getStatusColor(project.status)} mt-1`}>
                    {project.status.replace("_", " ").toUpperCase()}
                  </Badge>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Created</label>
                  <p className="text-base mt-1">
                    {new Date(project.created_at).toLocaleString()}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Last Updated</label>
                  <p className="text-base mt-1">
                    {new Date(project.updated_at).toLocaleString()}
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
