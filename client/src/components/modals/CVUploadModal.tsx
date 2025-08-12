import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface CVUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CVUploadModal({ isOpen, onClose }: CVUploadModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('cv', file);
      
      const response = await fetch('/api/cvs/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Upload failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "CV Uploaded Successfully",
        description: "Your CV has been parsed and analyzed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/cvs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      onClose();
      setSelectedFile(null);
    },
    onError: (error) => {
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload CV",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (file: File) => {
    if (file.type === 'application/pdf' || 
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      if (file.size <= 10 * 1024 * 1024) { // 10MB limit
        setSelectedFile(file);
      } else {
        toast({
          title: "File Too Large",
          description: "Please select a file smaller than 10MB",
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "Invalid File Type",
        description: "Please select a PDF or DOCX file",
        variant: "destructive",
      });
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadMutation.mutate(selectedFile);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <i className="fas fa-file-upload text-primary"></i>
            Upload Your CV
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
              dragOver
                ? "border-primary bg-blue-50"
                : selectedFile
                ? "border-green-300 bg-green-50"
                : "border-neutral-300 hover:border-primary hover:bg-blue-50"
            }`}
            onDrop={handleDrop}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onClick={() => document.getElementById('cv-upload')?.click()}
          >
            <input
              id="cv-upload"
              type="file"
              accept=".pdf,.docx"
              className="hidden"
              onChange={handleFileInput}
            />
            
            {selectedFile ? (
              <div className="space-y-2">
                <i className="fas fa-file-check text-4xl text-green-600"></i>
                <p className="text-neutral-700 font-medium">{selectedFile.name}</p>
                <p className="text-sm text-neutral-500">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <i className="fas fa-cloud-upload-alt text-4xl text-neutral-400"></i>
                <p className="text-neutral-700 font-medium">Drop your CV here or click to browse</p>
                <p className="text-sm text-neutral-500">Supports PDF and DOCX files up to 10MB</p>
              </div>
            )}
          </div>

          <div className="space-y-2 text-xs text-neutral-600">
            <p className="font-medium">What happens after upload:</p>
            <ul className="space-y-1 ml-4">
              <li>• Your CV will be parsed and analyzed</li>
              <li>• Key skills and experience will be extracted</li>
              <li>• Job matching will begin automatically</li>
              <li>• Country-specific formats will be generated</li>
            </ul>
          </div>

          <div className="flex space-x-3 pt-4">
            <Button 
              variant="outline" 
              onClick={onClose}
              className="flex-1"
              disabled={uploadMutation.isPending}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUpload}
              disabled={!selectedFile || uploadMutation.isPending}
              className="flex-1 bg-primary hover:bg-blue-700"
            >
              {uploadMutation.isPending ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Uploading...
                </>
              ) : (
                <>
                  <i className="fas fa-upload mr-2"></i>
                  Upload & Parse
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
