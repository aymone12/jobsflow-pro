import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import type { JobMatch, Job } from "@shared/schema";
import Header from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function Jobs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");

  const { user } = useAuth();

  const { data: jobMatches, isLoading } = useQuery<(JobMatch & { job: Job | null })[]>({
    queryKey: ["/api/job-matches"],
  });

  const { data: allJobs } = useQuery({
    queryKey: ["/api/jobs"],
  });

  // Filter jobs based on search and location
  const filteredMatches = jobMatches?.filter((match: any) => {
    const job = match.job;
    const matchesSearch = !searchTerm || 
      job?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job?.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job?.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesLocation = !locationFilter || locationFilter === "all" ||
      job?.location?.toLowerCase().includes(locationFilter.toLowerCase());

    return matchesSearch && matchesLocation;
  });

  const getMatchScoreColor = (score: string | number) => {
    const numScore = typeof score === 'string' ? parseFloat(score) * 100 : score;
    if (numScore >= 90) return "bg-green-100 text-green-800";
    if (numScore >= 80) return "bg-blue-100 text-blue-800";
    if (numScore >= 70) return "bg-yellow-100 text-yellow-800";
    return "bg-gray-100 text-gray-800";
  };

  const formatMatchScore = (score: string | number) => {
    const numScore = typeof score === 'string' ? parseFloat(score) * 100 : score;
    return `${Math.round(numScore)}% Match`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            {Array.from({ length: 5 }).map((_, i) => (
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900">Job Matches</h1>
          <p className="text-neutral-600 mt-2">
            Discover relevant job opportunities tailored to your skills and preferences
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Search Jobs
                </label>
                <Input
                  placeholder="Job title, company, or keywords..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Location
                </label>
                <Select value={locationFilter} onValueChange={setLocationFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All locations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All locations</SelectItem>
                    <SelectItem value="germany">Germany</SelectItem>
                    <SelectItem value="netherlands">Netherlands</SelectItem>
                    <SelectItem value="france">France</SelectItem>
                    <SelectItem value="austria">Austria</SelectItem>
                    <SelectItem value="spain">Spain</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm("");
                    setLocationFilter("all");
                  }}
                  className="w-full"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Job Matches */}
        <div className="space-y-6">
          {filteredMatches?.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-search text-primary text-xl"></i>
                </div>
                <h3 className="text-lg font-medium text-neutral-900 mb-2">No job matches found</h3>
                <p className="text-neutral-600 mb-4">
                  {searchTerm || locationFilter 
                    ? "Try adjusting your filters to see more results." 
                    : "Upload your CV and set up job sources to start finding matches."}
                </p>
                <Button className="bg-primary hover:bg-blue-700">
                  {searchTerm || locationFilter ? "Clear Filters" : "Upload CV"}
                </Button>
              </CardContent>
            </Card>
          ) : (
            filteredMatches?.map((match: any) => {
              const job = match.job;
              return (
                <Card key={match.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-start space-x-4">
                          <img 
                            src={`https://images.unsplash.com/photo-${Math.random() > 0.5 ? '1560250097-0b93528c311a' : '1497366216548-37526070297c'}?ixlib=rb-4.0.3&auto=format&fit=crop&w=64&h=64`}
                            alt={job?.company || 'Company'} 
                            className="w-16 h-16 rounded-lg object-cover"
                          />
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold text-neutral-900 mb-1">
                              {job?.title || 'Job Title'}
                            </h3>
                            <p className="text-lg text-neutral-700 mb-2">
                              {job?.company || 'Company Name'}
                            </p>
                            <div className="flex items-center space-x-4 text-sm text-neutral-600 mb-3">
                              <span className="flex items-center">
                                <i className="fas fa-map-marker-alt mr-1"></i>
                                {job?.location || 'Location'}
                              </span>
                              {job?.salary && (
                                <span className="flex items-center">
                                  <i className="fas fa-euro-sign mr-1"></i>
                                  {job.salary}
                                </span>
                              )}
                              <span className="flex items-center">
                                <i className="fas fa-clock mr-1"></i>
                                {new Date(match.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            
                            {job?.description && (
                              <p className="text-neutral-600 mb-4 line-clamp-3">
                                {job.description.length > 200 
                                  ? `${job.description.substring(0, 200)}...` 
                                  : job.description}
                              </p>
                            )}

                            {match.matchedKeywords?.length > 0 && (
                              <div className="mb-4">
                                <p className="text-sm font-medium text-neutral-700 mb-2">Matched Skills:</p>
                                <div className="flex flex-wrap gap-2">
                                  {match.matchedKeywords.slice(0, 5).map((keyword: string, index: number) => (
                                    <Badge key={index} variant="secondary" className="text-xs">
                                      {keyword}
                                    </Badge>
                                  ))}
                                  {match.matchedKeywords.length > 5 && (
                                    <Badge variant="secondary" className="text-xs">
                                      +{match.matchedKeywords.length - 5} more
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end space-y-3 ml-4">
                        <Badge 
                          className={`px-3 py-1 font-medium ${getMatchScoreColor(match.score)}`}
                        >
                          {formatMatchScore(match.score)}
                        </Badge>
                        
                        <div className="flex flex-col space-y-2">
                          <Button 
                            className="bg-primary hover:bg-blue-700 px-6"
                            onClick={() => {
                              // Handle apply action
                              console.log('Apply to job:', job?.id);
                            }}
                          >
                            Apply Now
                          </Button>
                          
                          {job?.jobUrl && (
                            <Button 
                              variant="outline" 
                              onClick={() => window.open(job.jobUrl, '_blank')}
                              className="px-6"
                            >
                              View Job
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Pagination placeholder */}
        {filteredMatches?.length > 0 && (
          <div className="mt-8 flex justify-center">
            <div className="flex space-x-2">
              <Button variant="outline" disabled>Previous</Button>
              <Button className="bg-primary hover:bg-blue-700">1</Button>
              <Button variant="outline">2</Button>
              <Button variant="outline">3</Button>
              <Button variant="outline">Next</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
