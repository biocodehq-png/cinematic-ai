import { useState, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface AIChatProps {
  projectId?: string;
  mode?: "general" | "prompt-assist";
  onPromptGenerated?: (prompt: string) => void;
}

export function AIChat({
  projectId,
  mode = "general",
  onPromptGenerated,
}: AIChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const chatMutation = trpc.generation.chat.useMutation();

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const systemPrompt =
        mode === "prompt-assist"
          ? "You are a creative AI assistant helping users write better prompts for AI media generation. Provide specific, detailed suggestions for image, video, and audio prompts. Keep responses concise and actionable."
          : "You are a creative AI assistant helping users brainstorm and develop ideas for AI-generated content. Provide inspiring suggestions, creative directions, and helpful feedback. Keep responses engaging and practical.";

      const response = await chatMutation.mutateAsync({
        messages: updatedMessages.map((m) => ({
          role: m.role,
          content: m.content as string,
        })),
        projectId,
        systemPrompt,
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.message,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      toast.error("Failed to get response");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseAsPrompt = (text: string) => {
    onPromptGenerated?.(text);
    toast.success("Prompt copied to image generator");
  };

  return (
    <div className="flex flex-col h-full bg-background rounded-lg border">
      {/* Header */}
      <div className="border-b p-4 bg-muted/50">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <div>
            <h3 className="font-semibold text-sm">
              {mode === "prompt-assist"
                ? "Prompt Assistant"
                : "Creative Brainstorm"}
            </h3>
            <p className="text-xs text-muted-foreground">
              {mode === "prompt-assist"
                ? "Get help crafting the perfect prompt"
                : "Explore creative ideas and directions"}
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4 space-y-4">
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full text-center py-12">
              <div className="space-y-2">
                <Sparkles className="w-8 h-8 mx-auto text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {mode === "prompt-assist"
                    ? "Describe what you want to create and I'll help you refine your prompt"
                    : "Start a conversation to brainstorm creative ideas"}
                </p>
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-xs lg:max-w-md rounded-lg p-3 ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground border"
                }`}
              >
                {message.role === "assistant" ? (
                  <div className="space-y-2">
                    <Streamdown>{message.content}</Streamdown>
                    {mode === "prompt-assist" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUseAsPrompt(message.content)}
                        className="w-full mt-2 text-xs"
                      >
                        Use as Prompt
                      </Button>
                    )}
                  </div>
                ) : (
                  <p className="text-sm">{message.content}</p>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="bg-muted rounded-lg p-3 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Thinking...</span>
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="border-t p-4 bg-muted/50 space-y-2">
        <div className="flex gap-2">
          <Input
            placeholder={
              mode === "prompt-assist"
                ? "Describe what you want to create..."
                : "Ask for creative ideas..."
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            onClick={handleSendMessage}
            disabled={isLoading || !input.trim()}
            size="sm"
            className="gap-2"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
