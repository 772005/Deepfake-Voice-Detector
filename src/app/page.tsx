"use client";

import { useState, useCallback, useMemo, type DragEvent, type ChangeEvent } from "react";
import {
  UploadCloud,
  FileAudio,
  FileVideo,
  Loader2,
  CheckCircle2,
  XCircle,
  File as FileIcon,
} from "lucide-react";
import { audioClassification, type AudioClassificationOutput } from "@/ai/flows/audio-classification";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const CircularProgress = ({
  value,
  size = 140,
  strokeWidth = 12,
  colorClassName,
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  colorClassName: string;
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          className="text-muted/50"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className={cn("transition-[stroke-dashoffset] duration-1000 ease-out", colorClassName)}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          style={{ strokeDashoffset: offset }}
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <span className="absolute text-3xl font-bold text-foreground">
        {`${Math.round(value)}%`}
      </span>
    </div>
  );
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<AudioClassificationOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const { toast } = useToast();

  const handleFileSelect = useCallback((selectedFile: File | null) => {
    if (selectedFile) {
      if (selectedFile.type.startsWith("audio/") || selectedFile.type.startsWith("video/")) {
        setFile(selectedFile);
        setResult(null);
        // Create preview URL
        setPreviewUrl(URL.createObjectURL(selectedFile));
      } else {
        toast({
          variant: "destructive",
          title: "Invalid File Type",
          description: "Please upload an audio or video file.",
        });
      }
    }
  }, [toast]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files?.[0] ?? null);
    e.target.value = '';
  };
  
  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    handleFileSelect(e.dataTransfer.files?.[0] ?? null);
  };

  const handleFileAnalysis = async () => {
    if (!file) return;

    setIsLoading(true);
    setResult(null);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const base64Data = reader.result as string;
        const response = await audioClassification({ audioDataUri: base64Data });
        setResult(response);
      } catch (error) {
        console.error("Analysis failed:", error);
        toast({
          variant: "destructive",
          title: "Analysis Failed",
          description: "Something went wrong. Please try again.",
        });
      } finally {
        setIsLoading(false);
      }
    };
    reader.onerror = () => {
      console.error("Failed to read file");
      toast({
        variant: "destructive",
        title: "File Read Error",
        description: "Could not read the selected file. Please try again.",
      });
      setIsLoading(false);
    };
  };
  
  const resetState = () => {
  setFile(null);
  setResult(null);
  setIsLoading(false);
  setPreviewUrl(null);
  };

  const fileIcon = useMemo(() => {
    if (!file) return <UploadCloud className="w-16 h-16 text-muted-foreground" />;
    if (file.type.startsWith("audio/")) return <FileAudio className="w-16 h-16 text-primary" />;
    if (file.type.startsWith("video/")) return <FileVideo className="w-16 h-16 text-primary" />;
    return <FileIcon className="w-16 h-16 text-muted-foreground" />;
  }, [file]);

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <header className="text-center mb-8">
          <h1 className="text-5xl font-extrabold tracking-tight text-primary font-headline">
            DeepFake Detective
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Is the voice real or a digital fake? Let's find out.
          </p>
        </header>

        <Card className="w-full transition-all duration-500 ease-in-out shadow-lg">
          {!result ? (
            <>
              <CardHeader>
                <CardTitle>Upload File</CardTitle>
                <CardDescription>Select an audio or video file for voice analysis.</CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById('file-upload-input')?.click()}
                  className={cn(
                    "border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors group relative",
                    isDragActive ? "border-primary bg-primary/10 animate-pulse" : "border-border hover:border-primary/50"
                  )}
                  title="Drag & drop or click to select an audio/video file"
                >
                  <input id="file-upload-input" type="file" className="hidden" onChange={handleFileChange} accept="audio/*,video/*" />
                  <div className="flex flex-col items-center gap-4">
                    <span className={cn("transition-transform duration-300", isDragActive ? "scale-110" : "scale-100")}>{fileIcon}</span>
                    {isDragActive ? (
                      <p className="font-semibold text-primary">Drop the file here ...</p>
                    ) : (
                      <div className="h-12">
                        {file ? (
                          <div>
                             <p className="font-semibold text-foreground">{file.name}</p>
                             <p className="text-sm text-muted-foreground">{Math.round(file.size / 1024)} KB</p>
                             {/* Preview for audio/video */}
                             {previewUrl && (
                               <div className="mt-4">
                                 {file.type.startsWith("audio/") ? (
                                   <audio src={previewUrl} controls className="w-full" />
                                 ) : file.type.startsWith("video/") ? (
                                   <video src={previewUrl} controls className="w-full max-h-40" />
                                 ) : null}
                               </div>
                             )}
                          </div>
                        ) : (
                           <p className="text-muted-foreground">Drag & drop a file, or <span className="text-primary font-semibold">click to select</span></p>
                        )}
                      </div>
                    )}
                  </div>
                  {/* Tooltip for upload area */}
                  <span className="absolute top-2 right-2 text-xs bg-muted px-2 py-1 rounded shadow" style={{display: isDragActive ? 'block' : 'none'}}>Release to upload</span>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button onClick={handleFileAnalysis} disabled={!file || isLoading} className="w-full transition-transform duration-200 hover:scale-105 active:scale-95" title="Analyze the uploaded voice">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    "Analyze Voice"
                  )}
                </Button>
                {file && !isLoading && (
                   <Button variant="ghost" size="sm" onClick={resetState} title="Clear selected file">Clear selection</Button>
                )}
              </CardFooter>
            </>
          ) : (
            <div className="p-6">
              <CardHeader className="p-0 mb-6 text-center">
                <CardTitle className="text-2xl">Analysis Complete</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-6">
                 <div className={cn("flex items-center gap-4 p-4 rounded-lg w-full justify-center", result.classification === 'REAL' ? 'bg-real/20' : 'bg-destructive/20')}>
                    {result.classification === 'REAL' ? (
                        <CheckCircle2 className="w-10 h-10 text-real animate-bounce" />
                    ) : (
                        <XCircle className="w-10 h-10 text-destructive animate-bounce" />
                    )}
                    <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Result</p>
                        <p className={cn("text-3xl font-bold", result.classification === 'REAL' ? 'text-real' : 'text-destructive')}>
                           {result.classification}
                        </p>
                    </div>
                </div>
                <div className="flex flex-col items-center gap-2">
                    <p className="text-sm text-muted-foreground">Confidence Score</p>
                    <CircularProgress 
                      value={result.confidence * 100} 
                      colorClassName={result.classification === 'REAL' ? 'text-real' : 'text-destructive'} 
                    />
                </div>
                {/* Explanation for result */}
                <div className="mt-4 p-4 rounded bg-muted/40 text-muted-foreground text-center">
                  <p>
                    {result.classification === 'REAL'
                      ? "The voice appears authentic based on AI analysis."
                      : "The voice may be digitally generated or manipulated. Please review carefully."}
                  </p>
                  <p className="mt-2 text-xs">AI results are probabilistic and not guaranteed to be 100% accurate.</p>
                </div>
              </CardContent>
              <CardFooter className="mt-6">
                <Button onClick={resetState} className="w-full transition-transform duration-200 hover:scale-105 active:scale-95" title="Analyze another file">
                  Analyze Another File
                </Button>
              </CardFooter>
            </div>
          )}
        </Card>
        <footer className="text-center mt-8 text-sm text-muted-foreground">
          <p>Results are probabilistic and not guaranteed to be 100% accurate.</p>
        </footer>
      </div>
    </main>
  );
}
