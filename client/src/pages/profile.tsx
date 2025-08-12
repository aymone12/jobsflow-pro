import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertUserProfileSchema } from "@shared/schema";
import { z } from "zod";

const profileFormSchema = insertUserProfileSchema.extend({
  preferredLanguages: z.array(z.string()).optional(),
  preferredCountries: z.array(z.string()).optional(),
  preferredJobTitles: z.array(z.string()).optional(),
  skills: z.array(z.string()).optional(),
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

export default function Profile() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: userData, isLoading } = useQuery({
    queryKey: ["/api/auth/user"],
  });

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      phone: "",
      preferredLanguages: [],
      preferredCountries: [],
      preferredJobTitles: [],
      skills: [],
      timezone: "UTC",
    },
  });

  // Update form with existing profile data
  useEffect(() => {
    if (userData?.profile) {
      form.reset({
        phone: userData.profile.phone || "",
        preferredLanguages: userData.profile.preferredLanguages || [],
        preferredCountries: userData.profile.preferredCountries || [],
        preferredJobTitles: userData.profile.preferredJobTitles || [],
        skills: userData.profile.skills || [],
        timezone: userData.profile.timezone || "UTC",
      });
    }
  }, [userData?.profile, form]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      await apiRequest("POST", "/api/profile", data);
    },
    onSuccess: () => {
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProfileFormData) => {
    updateProfileMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header user={userData?.user} />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900">Profile Settings</h1>
          <p className="text-neutral-600 mt-2">
            Manage your profile information and job preferences
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input placeholder="+49 123 456 7890" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="timezone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Timezone</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select timezone" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="UTC">UTC</SelectItem>
                              <SelectItem value="Europe/Berlin">Berlin (CET)</SelectItem>
                              <SelectItem value="Europe/London">London (GMT)</SelectItem>
                              <SelectItem value="Europe/Paris">Paris (CET)</SelectItem>
                              <SelectItem value="Europe/Amsterdam">Amsterdam (CET)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* For simplicity, we'll use textarea for array fields */}
                    <FormField
                      control={form.control}
                      name="preferredLanguages"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Preferred Languages</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="English, German, French (one per line or comma-separated)"
                              value={field.value?.join(', ') || ''}
                              onChange={(e) => {
                                const languages = e.target.value
                                  .split(/[,\n]/)
                                  .map(lang => lang.trim())
                                  .filter(lang => lang.length > 0);
                                field.onChange(languages);
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="preferredCountries"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Preferred Countries</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Germany, Netherlands, France (one per line or comma-separated)"
                              value={field.value?.join(', ') || ''}
                              onChange={(e) => {
                                const countries = e.target.value
                                  .split(/[,\n]/)
                                  .map(country => country.trim())
                                  .filter(country => country.length > 0);
                                field.onChange(countries);
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="preferredJobTitles"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Preferred Job Titles</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Frontend Developer, Full Stack Engineer, React Developer"
                              value={field.value?.join(', ') || ''}
                              onChange={(e) => {
                                const titles = e.target.value
                                  .split(/[,\n]/)
                                  .map(title => title.trim())
                                  .filter(title => title.length > 0);
                                field.onChange(titles);
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="skills"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Skills</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="React, TypeScript, Node.js, PostgreSQL, AWS"
                              value={field.value?.join(', ') || ''}
                              onChange={(e) => {
                                const skills = e.target.value
                                  .split(/[,\n]/)
                                  .map(skill => skill.trim())
                                  .filter(skill => skill.length > 0);
                                field.onChange(skills);
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="submit" 
                      disabled={updateProfileMutation.isPending}
                      className="bg-primary hover:bg-blue-700"
                    >
                      {updateProfileMutation.isPending ? "Saving..." : "Save Profile"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          {/* Profile Preview */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <img 
                      src={userData?.user?.profileImageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=48&h=48"} 
                      alt="Profile" 
                      className="w-12 h-12 rounded-full object-cover" 
                    />
                    <div>
                      <p className="font-medium text-neutral-900">
                        {userData?.user?.firstName} {userData?.user?.lastName}
                      </p>
                      <p className="text-sm text-neutral-600">{userData?.user?.email}</p>
                    </div>
                  </div>
                  
                  {userData?.profile && (
                    <>
                      {userData.profile.phone && (
                        <div className="flex items-center text-sm">
                          <i className="fas fa-phone text-neutral-500 w-4"></i>
                          <span className="text-neutral-600 ml-2">{userData.profile.phone}</span>
                        </div>
                      )}
                      
                      {userData.profile.preferredCountries?.length > 0 && (
                        <div className="flex items-center text-sm">
                          <i className="fas fa-map-marker-alt text-neutral-500 w-4"></i>
                          <span className="text-neutral-600 ml-2">
                            {userData.profile.preferredCountries.join(', ')}
                          </span>
                        </div>
                      )}
                      
                      {userData.profile.preferredLanguages?.length > 0 && (
                        <div className="flex items-center text-sm">
                          <i className="fas fa-language text-neutral-500 w-4"></i>
                          <span className="text-neutral-600 ml-2">
                            {userData.profile.preferredLanguages.join(', ')}
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start">
                    <i className="fas fa-key mr-2"></i>
                    Change Password
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <i className="fas fa-bell mr-2"></i>
                    Notification Settings
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-red-600 hover:text-red-700">
                    <i className="fas fa-trash mr-2"></i>
                    Delete Account
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
