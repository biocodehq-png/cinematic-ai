import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Loader2,
  Mic,
  Square,
  Upload,
  Copy,
  Download,
  Volume2,
} from "lucide-react";
import { toast } from "sonner";

interface VoiceTranscriptionProps {
  projectId?: string;
  onTranscriptionComplete?: (text: string) => void;
}

export function VoiceTranscription({
  projectId,
  onTranscriptionComplete,
}: VoiceTranscriptionProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState("en");
  const [recordingTime, setRecordingTime] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const transcribeMutation = trpc.generation.transcribeAudio.useMutation();
  const uploadTranscribeMutation =
    trpc.generation.uploadAndTranscribe.useMutation();

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        chunksRef.current.push(e.data);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Timer
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      toast.error("Failed to access microphone");
      console.error(error);
    }
  };

  const handleStopRecording = async () => {
    if (!mediaRecorderRef.current) return;

    mediaRecorderRef.current.stop();
    setIsRecording(false);

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    mediaRecorderRef.current.onstop = async () => {
      const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
      await transcribeRecording(audioBlob);
    };
  };

  const transcribeRecording = async (audioBlob: Blob) => {
    setIsLoading(true);
    try {
      // Convert blob to base64 for transmission
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result as string;
        const base64String = base64Data.split(",")[1] || "";

        // For now, we'll use the transcribeAudio endpoint with a blob URL
        // In production, you'd upload the blob to storage first
        const blobUrl = URL.createObjectURL(audioBlob);

        try {
          const result = await transcribeMutation.mutateAsync({
            audioUrl: blobUrl,
            projectId,
            language,
          });

          setTranscription(result.transcription);
          onTranscriptionComplete?.(result.transcription);
          toast.success("Audio transcribed successfully!");
          URL.revokeObjectURL(blobUrl);
        } catch (error) {
          URL.revokeObjectURL(blobUrl);
          throw error;
        }
      };
      reader.readAsDataURL(audioBlob);
    } catch (error) {
      toast.error("Failed to transcribe audio");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      // Create blob URL for the file
      const blobUrl = URL.createObjectURL(file);

      try {
        const result = await transcribeMutation.mutateAsync({
          audioUrl: blobUrl,
          projectId,
          language,
        });

        setTranscription(result.transcription);
        onTranscriptionComplete?.(result.transcription);
        toast.success("Audio transcribed successfully!");
        URL.revokeObjectURL(blobUrl);
      } catch (error) {
        URL.revokeObjectURL(blobUrl);
        throw error;
      }
    } catch (error) {
      toast.error("Failed to transcribe audio");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleCopyTranscription = () => {
    navigator.clipboard.writeText(transcription);
    toast.success("Transcription copied to clipboard");
  };

  const handleDownloadTranscription = () => {
    const element = document.createElement("a");
    element.setAttribute(
      "href",
      "data:text/plain;charset=utf-8," + encodeURIComponent(transcription)
    );
    element.setAttribute("download", `transcription-${Date.now()}.txt`);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="record" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="record" className="gap-2">
            <Mic className="w-4 h-4" />
            Record
          </TabsTrigger>
          <TabsTrigger value="upload" className="gap-2">
            <Upload className="w-4 h-4" />
            Upload
          </TabsTrigger>
        </TabsList>

        {/* Record Tab */}
        <TabsContent value="record" className="space-y-4">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Record Audio</h3>
                <p className="text-sm text-muted-foreground">
                  Record your voice and get instant transcription
                </p>
              </div>
              {isRecording && (
                <Badge variant="destructive" className="animate-pulse">
                  Recording: {formatTime(recordingTime)}
                </Badge>
              )}
            </div>

            <div className="flex gap-3">
              {!isRecording ? (
                <Button
                  onClick={handleStartRecording}
                  disabled={isLoading}
                  className="gap-2 flex-1"
                  size="lg"
                >
                  <Mic className="w-4 h-4" />
                  Start Recording
                </Button>
              ) : (
                <Button
                  onClick={handleStopRecording}
                  variant="destructive"
                  disabled={isLoading}
                  className="gap-2 flex-1"
                  size="lg"
                >
                  <Square className="w-4 h-4" />
                  Stop Recording
                </Button>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* Upload Tab */}
        <TabsContent value="upload" className="space-y-4">
          <Card className="p-6 space-y-4">
            <div>
              <h3 className="font-semibold">Upload Audio File</h3>
              <p className="text-sm text-muted-foreground">
                Upload an audio file to transcribe
              </p>
            </div>

            <div className="border-2 border-dashed rounded-lg p-8 text-center space-y-3">
              <Volume2 className="w-8 h-8 mx-auto text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Click to upload or drag</p>
                <p className="text-xs text-muted-foreground">
                  MP3, WAV, M4A, WebM (max 25MB)
                </p>
              </div>
              <input
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                disabled={isLoading}
                className="hidden"
                id="audio-upload"
              />
              <Button
                asChild
                variant="outline"
                disabled={isLoading}
                className="gap-2"
              >
                <label htmlFor="audio-upload" className="cursor-pointer">
                  <Upload className="w-4 h-4" />
                  Choose File
                </label>
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Loading State */}
      {isLoading && (
        <Card className="p-6 flex items-center justify-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin" />
          <div>
            <p className="font-medium text-sm">Transcribing audio...</p>
            <p className="text-xs text-muted-foreground">
              This may take a moment
            </p>
          </div>
        </Card>
      )}

      {/* Transcription Result */}
      {transcription && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Transcription</h3>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyTranscription}
                className="gap-2"
              >
                <Copy className="w-4 h-4" />
                Copy
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadTranscription}
                className="gap-2"
              >
                <Download className="w-4 h-4" />
                Download
              </Button>
            </div>
          </div>

          <Textarea
            value={transcription}
            onChange={(e) => setTranscription(e.target.value)}
            className="min-h-32 resize-none"
            placeholder="Transcription will appear here..."
          />

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="secondary">{language.toUpperCase()}</Badge>
            <span>{transcription.split(/\s+/).length} words</span>
          </div>
        </Card>
      )}
    </div>
  );
}
