import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import type { Campaign, JobMatch, Job } from "@shared/schema";
import Header from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertCampaignSchema } from "@shared/schema";
import { z } from "zod";

const campaignFormSchema = insertCampaignSchema.extend({
  targetJobIds: z.array(z.string()).optional(),
});

type CampaignFormData = z.infer<typeof campaignFormSchema>;

export default function Campaigns() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { user } = useAuth();

  const { data: campaigns, isLoading } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const { data: jobMatches } = useQuery<(JobMatch & { job: Job | null })[]>({
    queryKey: ["/api/job-matches"],
  });

  const form = useForm<CampaignFormData>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues: {
      name: "",
      description: "",
      status: "draft",
      targetJobIds: [],
    },
  });

  const createCampaignMutation = useMutation({
    mutationFn: async (data: CampaignFormData) => {
      await apiRequest("POST", "/api/campaigns", data);
    },
    onSuccess: () => {
      toast({
        title: "Campaign Created",
        description: "Your campaign has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
      setIsCreateModalOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create campaign",
        variant: "destructive",
      });
    },
  });

  const startCampaignMutation = useMutation({
    mutationFn: async (campaignId: string) => {
      await apiRequest("POST", `/api/campaigns/${campaignId}/start`, {});
    },
    onSuccess: () => {
      toast({
        title: "Campaign Started",
        description: "Your campaign is now running.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to start campaign",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CampaignFormData) => {
    createCampaignMutation.mutate(data);
  };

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
      case "draft":
        return "bg-purple-100 text-purple-800";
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
      case "draft":
        return "fas fa-edit";
      default:
        return "fas fa-circle";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="mb-6">
                <CardContent className="p-6">
                  <div className="h-32 bg-gray-200 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header user={user} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">Application Campaigns</h1>
            <p className="text-neutral-600 mt-2">
              Automate your job applications with intelligent campaigns
            </p>
          </div>
          
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-blue-700">
                <i className="fas fa-plus mr-2"></i>New Campaign
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create New Campaign</DialogTitle>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Campaign Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Frontend Developer Campaign" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Target frontend development roles in European tech companies..."
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex space-x-3 pt-4">
                    <Button 
                      type="button"
                      variant="outline" 
                      onClick={() => setIsCreateModalOpen(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      disabled={createCampaignMutation.isPending}
                      className="flex-1 bg-primary hover:bg-blue-700"
                    >
                      {createCampaignMutation.isPending ? "Creating..." : "Create Campaign"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Campaign Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-rocket text-primary text-sm"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-neutral-600">Active Campaigns</p>
                  <p className="text-2xl font-bold text-neutral-900">
                    {campaigns?.filter((c) => c.status === 'running').length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-paper-plane text-accent text-sm"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-neutral-600">Total Applications</p>
                  <p className="text-2xl font-bold text-neutral-900">
                    {user?.stats?.sentCount || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-eye text-purple-600 text-sm"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-neutral-600">Open Rate</p>
                  <p className="text-2xl font-bold text-neutral-900">
                    {user?.stats?.openRate || 0}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-reply text-orange-600 text-sm"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-neutral-600">Reply Rate</p>
                  <p className="text-2xl font-bold text-neutral-900">
                    {user?.stats?.replyRate || 0}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Campaigns List */}
        <div className="space-y-6">
          {campaigns && campaigns.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-rocket text-primary text-2xl"></i>
                </div>
                <h3 className="text-lg font-medium text-neutral-900 mb-2">No campaigns yet</h3>
                <p className="text-neutral-600 mb-6">
                  Create your first campaign to start automating job applications.
                </p>
                <Button 
                  onClick={() => setIsCreateModalOpen(true)}
                  className="bg-primary hover:bg-blue-700"
                >
                  <i className="fas fa-plus mr-2"></i>Create Your First Campaign
                </Button>
              </CardContent>
            </Card>
          ) : (
            campaigns?.map((campaign) => (
              <Card key={campaign.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-xl font-semibold text-neutral-900">{campaign.name}</h3>
                        <Badge className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium ${getStatusColor(campaign.status)}`}>
                          <i className={`${getStatusIcon(campaign.status)} mr-1`}></i>
                          {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                        </Badge>
                      </div>
                      
                      {campaign.description && (
                        <p className="text-neutral-600 mb-4">{campaign.description}</p>
                      )}
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-neutral-600">Target Jobs</p>
                          <p className="font-medium text-neutral-900">
                            {campaign.targetJobIds?.length || 0}
                          </p>
                        </div>
                        <div>
                          <p className="text-neutral-600">Applications Sent</p>
                          <p className="font-medium text-neutral-900">0</p>
                        </div>
                        <div>
                          <p className="text-neutral-600">Responses</p>
                          <p className="font-medium text-neutral-900">0</p>
                        </div>
                        <div>
                          <p className="text-neutral-600">Created</p>
                          <p className="font-medium text-neutral-900">
                            {new Date(campaign.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col space-y-2 ml-6">
                      {campaign.status === "draft" && (
                        <Button
                          onClick={() => startCampaignMutation.mutate(campaign.id)}
                          disabled={startCampaignMutation.isPending}
                          className="bg-primary hover:bg-blue-700"
                        >
                          <i className="fas fa-play mr-2"></i>
                          {startCampaignMutation.isPending ? "Starting..." : "Start Campaign"}
                        </Button>
                      )}
                      
                      {campaign.status === "running" && (
                        <>
                          <Button variant="outline">
                            <i className="fas fa-pause mr-2"></i>Pause
                          </Button>
                          <Button variant="outline">
                            <i className="fas fa-chart-line mr-2"></i>View Stats
                          </Button>
                        </>
                      )}
                      
                      <Button variant="outline" size="sm">
                        <i className="fas fa-edit mr-2"></i>Edit
                      </Button>
                    </div>
                  </div>
                  
                  {campaign.status === "running" && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-neutral-600">Progress</span>
                        <span className="font-medium text-neutral-900">0% complete</span>
                      </div>
                      <Progress value={0} className="w-full h-2" />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
