import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface RecentMatchesProps {
  matches?: Array<{
    id: string;
    score: string;
    createdAt: string;
    job: {
      id: string;
      title: string;
      company: string;
      location: string;
      description?: string;
    };
  }>;
}

export default function RecentMatches({ matches = [] }: RecentMatchesProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const applyMutation = useMutation({
    mutationFn: async (jobId: string) => {
      await apiRequest("POST", `/api/apply/${jobId}`, {});
    },
    onSuccess: () => {
      toast({
        title: "Application Created",
        description: "Your application has been generated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
    },
    onError: (error) => {
      toast({
        title: "Application Failed",
        description: error.message || "Failed to create application",
        variant: "destructive",
      });
    },
  });

  const getMatchScoreColor = (score: string) => {
    const numScore = parseFloat(score) * 100;
    if (numScore >= 90) return "bg-green-100 text-green-800";
    if (numScore >= 80) return "bg-blue-100 text-blue-800";
    if (numScore >= 70) return "bg-yellow-100 text-yellow-800";
    return "bg-gray-100 text-gray-800";
  };

  const formatMatchScore = (score: string) => {
    return `${Math.round(parseFloat(score) * 100)}% Match`;
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    return `${Math.floor(diffInHours / 24)} days ago`;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-neutral-900">Recent Job Matches</h2>
        <Button variant="ghost" size="sm" className="text-primary hover:underline">
          View All
        </Button>
      </div>

      {matches.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-search text-primary text-xl"></i>
          </div>
          <h3 className="text-lg font-medium text-neutral-900 mb-2">No job matches yet</h3>
          <p className="text-neutral-600 mb-4">
            Upload your CV and add job sources to start finding matches.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {matches.slice(0, 3).map((match) => (
            <div
              key={match.id}
              className="flex items-center justify-between p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors"
            >
              <div className="flex items-center space-x-4">
                <img
                  src={`https://images.unsplash.com/photo-${Math.random() > 0.5 ? '1560250097-0b93528c311a' : '1497366216548-37526070297c'}?ixlib=rb-4.0.3&auto=format&fit=crop&w=48&h=48`}
                  alt="Company logo"
                  className="w-12 h-12 rounded-lg object-cover"
                />
                <div>
                  <h3 className="font-medium text-neutral-900">{match.job.title}</h3>
                  <p className="text-sm text-neutral-600">{match.job.company}</p>
                  <p className="text-xs text-neutral-500">{match.job.location}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <Badge className={`px-2.5 py-0.5 text-xs font-medium ${getMatchScoreColor(match.score)}`}>
                    {formatMatchScore(match.score)}
                  </Badge>
                  <p className="text-xs text-neutral-500 mt-1">{formatTimeAgo(match.createdAt)}</p>
                </div>
                <Button
                  onClick={() => applyMutation.mutate(match.job.id)}
                  disabled={applyMutation.isPending}
                  className="bg-primary text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
                >
                  {applyMutation.isPending ? "Applying..." : "Apply"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
