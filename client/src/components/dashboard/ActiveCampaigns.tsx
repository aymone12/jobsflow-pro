import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface ActiveCampaignsProps {
  campaigns?: Array<{
    id: string;
    name: string;
    status: string;
    description?: string;
    targetJobIds?: string[];
    createdAt: string;
    settings?: any;
  }>;
}

export default function ActiveCampaigns({ campaigns = [] }: ActiveCampaignsProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "running":
        return "bg-green-100 text-green-800";
      case "scheduled":
        return "bg-blue-100 text-blue-800";
      case "paused":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "running":
        return "fas fa-play-circle";
      case "scheduled":
        return "fas fa-clock";
      case "paused":
        return "fas fa-pause-circle";
      case "completed":
        return "fas fa-check-circle";
      default:
        return "fas fa-circle";
    }
  };

  // Mock data for demonstration
  const mockCampaigns = campaigns.length === 0 ? [
    {
      id: "1",
      name: "Frontend Developer Campaign",
      status: "running",
      targetJobIds: Array(45).fill(""),
      sent: 32,
      responses: 8,
      progress: 71,
    },
    {
      id: "2", 
      name: "Backend Developer Campaign",
      status: "scheduled",
      targetJobIds: Array(28).fill(""),
      sent: 0,
      startDate: "Tomorrow 9:00 AM",
    },
  ] : campaigns;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-neutral-900">Active Campaigns</h2>
        <Button className="bg-primary text-white hover:bg-blue-700 transition-colors">
          <i className="fas fa-plus mr-2"></i>New Campaign
        </Button>
      </div>

      {mockCampaigns.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-rocket text-purple-600 text-xl"></i>
          </div>
          <h3 className="text-lg font-medium text-neutral-900 mb-2">No active campaigns</h3>
          <p className="text-neutral-600 mb-4">
            Create your first campaign to start automating job applications.
          </p>
          <Button className="bg-primary hover:bg-blue-700">
            <i className="fas fa-plus mr-2"></i>Create Campaign
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {mockCampaigns.map((campaign: any) => (
            <div key={campaign.id} className="border border-neutral-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-neutral-900">{campaign.name}</h3>
                <Badge className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium ${getStatusColor(campaign.status)}`}>
                  <i className={`${getStatusIcon(campaign.status)} mr-1`}></i>
                  {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                </Badge>
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-neutral-600">Jobs Targeted</p>
                  <p className="font-medium text-neutral-900">{campaign.targetJobIds?.length || 0}</p>
                </div>
                <div>
                  <p className="text-neutral-600">
                    {campaign.status === "scheduled" ? "Start Date" : "Applications Sent"}
                  </p>
                  <p className="font-medium text-neutral-900">
                    {campaign.status === "scheduled" ? campaign.startDate : (campaign.sent || 0)}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-600">
                    {campaign.status === "scheduled" ? "Estimated Time" : "Responses"}
                  </p>
                  <p className="font-medium text-neutral-900">
                    {campaign.status === "scheduled" ? "2-3 hours" : (campaign.responses || 0)}
                  </p>
                </div>
              </div>
              
              {campaign.progress && (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-neutral-600">Progress</span>
                    <span className="font-medium text-neutral-900">{campaign.progress}% complete</span>
                  </div>
                  <Progress value={campaign.progress} className="w-full h-2" />
                </div>
              )}
              
              {campaign.status === "running" && (
                <div className="mt-4 flex space-x-2">
                  <Button variant="outline" size="sm">
                    <i className="fas fa-pause mr-1"></i>Pause
                  </Button>
                  <Button variant="outline" size="sm">
                    <i className="fas fa-chart-line mr-1"></i>View Stats
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
