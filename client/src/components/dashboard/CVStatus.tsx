import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface CVStatusProps {
  cvs?: Array<{
    id: string;
    filename: string;
    score?: number;
    createdAt: string;
    isActive: boolean;
    countryFormat?: string;
    language?: string;
  }>;
}

export default function CVStatus({ cvs = [] }: CVStatusProps) {
  const activeCVs = cvs.filter(cv => cv.isActive);
  const primaryCV = activeCVs[0];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "Yesterday";
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return date.toLocaleDateString();
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600 bg-green-100";
    if (score >= 80) return "text-blue-600 bg-blue-100";
    if (score >= 70) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  const getScoreMessage = (score: number) => {
    if (score >= 90) return "Excellent match potential";
    if (score >= 80) return "Good match potential";
    if (score >= 70) return "Fair match potential";
    return "Needs improvement";
  };

  // Mock country formats for display
  const formats = [
    { country: "🇩🇪 German Format", status: "ready" },
    { country: "🇫🇷 French Format", status: "ready" },
    { country: "🇳🇱 Dutch Format", status: "processing" },
    { country: "🇬🇧 UK Format", status: "ready" },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
      <h3 className="text-lg font-semibold text-neutral-900 mb-4">CV Status</h3>
      
      {primaryCV ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-file-pdf text-primary"></i>
              </div>
              <div>
                <p className="font-medium text-neutral-900 text-sm">
                  {primaryCV.filename.length > 20 
                    ? `${primaryCV.filename.substring(0, 20)}...` 
                    : primaryCV.filename}
                </p>
                <p className="text-sm text-neutral-600">
                  Uploaded {formatDate(primaryCV.createdAt)}
                </p>
              </div>
            </div>
            <Badge className="bg-green-100 text-green-800 text-xs font-medium">
              Parsed
            </Badge>
          </div>

          {primaryCV.score && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">CV Score</span>
                <span className="text-neutral-900 font-medium">{primaryCV.score}/100</span>
              </div>
              <Progress value={primaryCV.score} className="w-full h-2" />
              <p className={`text-xs px-2 py-1 rounded-full ${getScoreColor(primaryCV.score)}`}>
                {getScoreMessage(primaryCV.score)}
              </p>
            </div>
          )}

          <div className="space-y-2">
            <h4 className="text-sm font-medium text-neutral-900">Available Formats</h4>
            <div className="space-y-1">
              {formats.map((format, index) => (
                <div key={index} className="flex items-center justify-between py-1">
                  <span className="text-sm text-neutral-600">{format.country}</span>
                  {format.status === "ready" ? (
                    <i className="fas fa-check text-accent text-sm"></i>
                  ) : (
                    <i className="fas fa-clock text-orange-500 text-sm"></i>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Button className="w-full bg-primary text-white hover:bg-blue-700 transition-colors">
            <i className="fas fa-cog mr-2"></i>Manage CVs
          </Button>
        </div>
      ) : (
        <div className="text-center py-6">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-file-upload text-primary text-xl"></i>
          </div>
          <h4 className="text-sm font-medium text-neutral-900 mb-2">No CV uploaded</h4>
          <p className="text-xs text-neutral-600 mb-4">
            Upload your CV to start finding job matches
          </p>
          <Button size="sm" className="bg-primary hover:bg-blue-700">
            <i className="fas fa-upload mr-2"></i>Upload CV
          </Button>
        </div>
      )}
    </div>
  );
}
