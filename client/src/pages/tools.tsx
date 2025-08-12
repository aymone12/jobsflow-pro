import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import type { CV } from "@shared/schema";
import Header from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Tools() {
  const [selectedCV, setSelectedCV] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [textToTranslate, setTextToTranslate] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [translation, setTranslation] = useState("");
  
  const { toast } = useToast();

  const { user } = useAuth();

  const { data: cvs } = useQuery<CV[]>({
    queryKey: ["/api/cvs"],
  });

  const cvFixMutation = useMutation({
    mutationFn: async (data: { cvId: string; jobDescription?: string }) => {
      const response = await apiRequest("POST", "/api/tools/fix-cv", data);
      return response.json();
    },
    onSuccess: (data) => {
      setSuggestions(data.suggestions || []);
      toast({
        title: "CV Analysis Complete",
        description: "Generated suggestions for your CV improvement.",
      });
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze CV",
        variant: "destructive",
      });
    },
  });

  const translateMutation = useMutation({
    mutationFn: async (data: { text: string; targetLanguage: string }) => {
      const response = await apiRequest("POST", "/api/tools/translate", data);
      return response.json();
    },
    onSuccess: (data) => {
      setTranslation(data.translation || "");
      toast({
        title: "Translation Complete",
        description: "Your text has been translated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Translation Failed",
        description: error.message || "Failed to translate text",
        variant: "destructive",
      });
    },
  });

  const handleCVFix = () => {
    if (!selectedCV) {
      toast({
        title: "No CV Selected",
        description: "Please select a CV to analyze",
        variant: "destructive",
      });
      return;
    }

    cvFixMutation.mutate({
      cvId: selectedCV,
      jobDescription: jobDescription || undefined,
    });
  };

  const handleTranslate = () => {
    if (!textToTranslate.trim()) {
      toast({
        title: "No Text Provided",
        description: "Please enter text to translate",
        variant: "destructive",
      });
      return;
    }

    if (!targetLanguage) {
      toast({
        title: "No Language Selected",
        description: "Please select a target language",
        variant: "destructive",
      });
      return;
    }

    translateMutation.mutate({
      text: textToTranslate,
      targetLanguage,
    });
  };

  const tools = [
    {
      id: "cv-fixer",
      title: "CV Fixer & Optimizer",
      description: "Get AI-powered suggestions to improve your CV",
      icon: "fas fa-file-medical",
      iconBg: "bg-blue-100",
      iconColor: "text-primary",
    },
    {
      id: "motivation-generator",
      title: "Motivation Letter Generator",
      description: "Generate personalized cover letters for specific jobs",
      icon: "fas fa-edit",
      iconBg: "bg-green-100",
      iconColor: "text-accent",
    },
    {
      id: "translator",
      title: "Document Translator",
      description: "Translate your CV and cover letters to different languages",
      icon: "fas fa-language",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
    },
    {
      id: "formatter",
      title: "Country Formatter",
      description: "Format your CV according to different country standards",
      icon: "fas fa-globe",
      iconBg: "bg-orange-100",
      iconColor: "text-orange-600",
    },
  ];

  const languages = [
    { value: "german", label: "German" },
    { value: "french", label: "French" },
    { value: "spanish", label: "Spanish" },
    { value: "italian", label: "Italian" },
    { value: "dutch", label: "Dutch" },
    { value: "portuguese", label: "Portuguese" },
    { value: "english", label: "English" },
  ];

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header user={user} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900">CV & Application Tools</h1>
          <p className="text-neutral-600 mt-2">
            Optimize your applications with our AI-powered tools
          </p>
        </div>

        {/* Tools Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {tools.map((tool) => (
            <Card key={tool.id} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className={`w-12 h-12 ${tool.iconBg} rounded-lg flex items-center justify-center mb-4`}>
                  <i className={`${tool.icon} ${tool.iconColor} text-xl`}></i>
                </div>
                <h3 className="font-semibold text-neutral-900 mb-2">{tool.title}</h3>
                <p className="text-sm text-neutral-600">{tool.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* CV Fixer Tool */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <i className="fas fa-file-medical text-primary"></i>
                CV Fixer & Optimizer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Select CV to Analyze
                </label>
                <Select value={selectedCV} onValueChange={setSelectedCV}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a CV to analyze" />
                  </SelectTrigger>
                  <SelectContent>
                    {cvs?.map((cv: any) => (
                      <SelectItem key={cv.id} value={cv.id}>
                        {cv.filename}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Job Description (Optional)
                </label>
                <Textarea
                  placeholder="Paste the job description here to get tailored suggestions..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={4}
                />
              </div>

              <Button
                onClick={handleCVFix}
                disabled={cvFixMutation.isPending || !selectedCV}
                className="w-full bg-primary hover:bg-blue-700"
              >
                {cvFixMutation.isPending ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Analyzing CV...
                  </>
                ) : (
                  <>
                    <i className="fas fa-search mr-2"></i>
                    Analyze & Fix CV
                  </>
                )}
              </Button>

              {suggestions.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-medium text-neutral-900 mb-3">CV Improvement Suggestions:</h4>
                  <div className="space-y-2">
                    {suggestions.map((suggestion, index) => (
                      <div key={index} className="flex items-start space-x-2 p-3 bg-blue-50 rounded-lg">
                        <i className="fas fa-lightbulb text-primary mt-0.5"></i>
                        <p className="text-sm text-neutral-700">{suggestion}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Translation Tool */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <i className="fas fa-language text-purple-600"></i>
                Document Translator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Text to Translate
                </label>
                <Textarea
                  placeholder="Enter text to translate (CV content, cover letter, etc.)"
                  value={textToTranslate}
                  onChange={(e) => setTextToTranslate(e.target.value)}
                  rows={4}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Target Language
                </label>
                <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select target language" />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((lang) => (
                      <SelectItem key={lang.value} value={lang.value}>
                        {lang.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleTranslate}
                disabled={translateMutation.isPending || !textToTranslate.trim() || !targetLanguage}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {translateMutation.isPending ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Translating...
                  </>
                ) : (
                  <>
                    <i className="fas fa-language mr-2"></i>
                    Translate Text
                  </>
                )}
              </Button>

              {translation && (
                <div className="mt-6">
                  <h4 className="font-medium text-neutral-900 mb-3">Translation Result:</h4>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <p className="text-sm text-neutral-700 whitespace-pre-wrap">{translation}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => navigator.clipboard.writeText(translation)}
                  >
                    <i className="fas fa-copy mr-2"></i>Copy Translation
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <i className="fas fa-bolt text-orange-600"></i>
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                  <i className="fas fa-download text-primary text-xl"></i>
                  <div className="text-center">
                    <p className="font-medium">Download CV</p>
                    <p className="text-xs text-neutral-600">Export in different formats</p>
                  </div>
                </Button>

                <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                  <i className="fas fa-palette text-accent text-xl"></i>
                  <div className="text-center">
                    <p className="font-medium">CV Templates</p>
                    <p className="text-xs text-neutral-600">Choose from professional templates</p>
                  </div>
                </Button>

                <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                  <i className="fas fa-chart-bar text-purple-600 text-xl"></i>
                  <div className="text-center">
                    <p className="font-medium">Skills Analysis</p>
                    <p className="text-xs text-neutral-600">Analyze market demand for your skills</p>
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Tips & Best Practices */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <i className="fas fa-lightbulb text-yellow-600"></i>
                Tips & Best Practices
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
                  <Badge variant="secondary" className="mt-0.5">1</Badge>
                  <p className="text-sm text-neutral-700">
                    <strong>CV Length:</strong> Keep your CV to 2 pages maximum for most European countries
                  </p>
                </div>
                <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                  <Badge variant="secondary" className="mt-0.5">2</Badge>
                  <p className="text-sm text-neutral-700">
                    <strong>Keywords:</strong> Include relevant keywords from job descriptions to improve ATS compatibility
                  </p>
                </div>
                <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                  <Badge variant="secondary" className="mt-0.5">3</Badge>
                  <p className="text-sm text-neutral-700">
                    <strong>Localization:</strong> Adapt your CV format and content for each target country
                  </p>
                </div>
                <div className="flex items-start space-x-3 p-3 bg-purple-50 rounded-lg">
                  <Badge variant="secondary" className="mt-0.5">4</Badge>
                  <p className="text-sm text-neutral-700">
                    <strong>Languages:</strong> List your language proficiency levels (A1-C2) clearly
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
