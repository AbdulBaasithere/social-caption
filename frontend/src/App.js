import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import axios from 'axios';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Textarea } from './components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Alert, AlertDescription } from './components/ui/alert';
import { Separator } from './components/ui/separator';
import { Progress } from './components/ui/progress';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';
import AutomatedPresence from './components/AutomatedPresence';
import PricingPage from './components/PricingPage';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import { 
  Sparkles, 
  Hash, 
  Target, 
  Users, 
  Star, 
  Zap, 
  Crown, 
  Building2,
  Instagram,
  Twitter,
  Linkedin,
  Play,
  Copy,
  Download,
  TrendingUp,
  BarChart3,
  Calendar,
  CheckCircle,
  Bot,
  DollarSign,
  LogIn
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedContent, setGeneratedContent] = useState(null);
  const [contentHistory, setContentHistory] = useState([]);
  const [showPricing, setShowPricing] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'

  const emailRef = useRef(null);
  const nameRef = useRef(null);

  // Content generation form
  const [contentForm, setContentForm] = useState({
    content_type: 'caption',
    topic: '',
    platform: 'instagram',
    tone: 'professional',
    target_audience: '',
    brand_voice: ''
  });

  const [pricingPlans, setPricingPlans] = useState([]);

  useEffect(() => {
    // Load pricing plans
    loadPricingPlans();
    
    // Check for existing user in localStorage
    const savedUser = localStorage.getItem('social_media_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setEmail(parsedUser.email);
      loadContentHistory(parsedUser.email);
    }
  }, []);

  const loadPricingPlans = async () => {
    try {
      const response = await axios.get(`${API}/pricing`);
      setPricingPlans(response.data.plans);
    } catch (error) {
      console.error('Error loading pricing:', error);
    }
  };

  const createUser = async () => {
    const emailValue = emailRef.current.value;
    const nameValue = nameRef.current.value;

    if (!emailValue || !nameValue) {
      toast.error('Please enter your email and name');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(`${API}/users`, { email: emailValue, name: nameValue });
      setUser(response.data);
      localStorage.setItem('social_media_user', JSON.stringify(response.data));
      toast.success('Welcome! Your account is ready.');
      loadContentHistory(emailValue);
    } catch (error) {
      console.error('Error creating account:', error);
      toast.error('Error creating account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const generateContent = async () => {
    if (!contentForm.topic) {
      toast.error('Please enter a topic');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/generate?user_email=${encodeURIComponent(user.email)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content_type: contentForm.content_type,
          topic: contentForm.topic,
          platform: contentForm.platform,
          tone: contentForm.tone,
          target_audience: contentForm.target_audience,
          brand_voice: contentForm.brand_voice || ''
        })
      });

      if (!response.ok) {
        if (response.status === 429) {
          const userResponse = await axios.get(`${API}/users/${user.email}`);
          const updatedUser = userResponse.data;
          setUser(updatedUser);
          localStorage.setItem('social_media_user', JSON.stringify(updatedUser));
          toast.error('Daily limit reached! Upgrade to Pro for unlimited generations.');
          setShowPricing(true);
        } else {
          throw new Error('Failed to generate content');
        }
        return;
      }

      const data = await response.json();
      setGeneratedContent(data);
      toast.success('Content generated successfully!');
      
      // Update user data to reflect new usage count
      const updatedUser = { ...user, usage_count: user.usage_count + 1 };
      setUser(updatedUser);
      localStorage.setItem('social_media_user', JSON.stringify(updatedUser));
      
      loadContentHistory(user.email);
    } catch (error) {
        toast.error('Error generating content. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadContentHistory = async (userEmail) => {
    try {
      const response = await axios.get(`${API}/content/history/${userEmail}`);
      setContentHistory(response.data);
    } catch (error) {
      console.error('Error loading history:', error);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const getRemainingUsage = () => {
    if (!user) return 0;
    if (user.plan === 'free') return Math.max(0, 10 - user.usage_count);
    return 'unlimited';
  };

  const getUsageProgress = () => {
    if (!user || user.plan !== 'free') return 0;
    return (user.usage_count / 10) * 100;
  };

  const onUpgrade = async (plan) => {
    try {
      const response = await axios.post(`${API}/users/${user.email}/upgrade`, { plan });
      setUser(response.data);
      localStorage.setItem('social_media_user', JSON.stringify(response.data));
      toast.success(`Successfully upgraded to ${plan} plan!`);
      setShowPricing(false);
    } catch (error) {
      console.error('Error upgrading plan:', error);
      toast.error('Error upgrading plan. Please try again.');
    }
  };


  return (
    <div className="App">
      <Toaster position="top-right" />
      {user ? (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50">
          {/* Header */}
          <div className="bg-white border-b border-gray-200 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent">
                    Content Generator
                  </h1>
                  <p className="text-gray-600">Welcome back, {user.name}</p>
                </div>
                <div className="flex items-center space-x-4">
                  <Badge variant={user.plan === 'free' ? 'secondary' : 'default'} className="px-3 py-1">
                    {user.plan.charAt(0).toUpperCase() + user.plan.slice(1)} Plan
                  </Badge>
                  <Button
                    variant="outline"
                    onClick={() => setShowPricing(true)}
                    className="border-orange-300 text-orange-600 hover:bg-orange-50"
                  >
                    <Crown className="h-4 w-4 mr-2" />
                    Upgrade
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Usage Progress */}
            {user.plan === 'free' && (
              <Card className="mb-8 border-orange-200">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Daily Usage</span>
                    <span className="text-sm font-normal text-gray-600">
                      {user.usage_count}/10 generations used
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Progress value={getUsageProgress()} className="h-3" />
                  <p className="text-sm text-gray-600 mt-2">
                    {getRemainingUsage()} generations remaining today
                  </p>
                </CardContent>
              </Card>
            )}

            <Tabs defaultValue="generate" className="w-full">
                <TabsList className="grid grid-cols-5 mb-8">
                  <TabsTrigger value="generate" className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    Generate Content
                  </TabsTrigger>
                  <TabsTrigger value="automated" className="flex items-center gap-2">
                    <Bot className="h-4 w-4" />
                    Automated Presence
                  </TabsTrigger>
                  <TabsTrigger value="history" className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Content History
                  </TabsTrigger>
                  <TabsTrigger value="analytics" className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    Analytics
                  </TabsTrigger>
                  <TabsTrigger value="pricing" className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Pricing
                  </TabsTrigger>
                </TabsList>

              <TabsContent value="generate">
                <div className="grid lg:grid-cols-3 gap-8">
                  {/* Content Generator */}
                  <div className="lg:col-span-2">
                    <Card className="border-2 border-orange-100">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Sparkles className="h-5 w-5 mr-2 text-orange-500" />
                          Generate Content
                        </CardTitle>
                        <CardDescription>
                          Create viral captions, hashtags, and content strategies with AI
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <Tabs value={contentForm.content_type} onValueChange={(value) => setContentForm({...contentForm, content_type: value})}>
                          <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="caption">Caption</TabsTrigger>
                            <TabsTrigger value="hashtags">Hashtags</TabsTrigger>
                            <TabsTrigger value="strategy">Strategy</TabsTrigger>
                          </TabsList>
                        </Tabs>

                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">Topic *</label>
                            <Textarea
                              placeholder="Describe your topic, product, or message..."
                              value={contentForm.topic}
                              onChange={(e) => setContentForm({...contentForm, topic: e.target.value})}
                              className="min-h-[100px] border-orange-200 focus:border-orange-500"
                            />
                          </div>

                          <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium text-gray-700 mb-2 block">Platform</label>
                              <Select value={contentForm.platform} onValueChange={(value) => setContentForm({...contentForm, platform: value})}>
                                <SelectTrigger className="border-orange-200 focus:border-orange-500">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="instagram">
                                    <div className="flex items-center">
                                      <Instagram className="h-4 w-4 mr-2" />
                                      Instagram
                                    </div>
                                  </SelectItem>
                                  <SelectItem value="twitter">
                                    <div className="flex items-center">
                                      <Twitter className="h-4 w-4 mr-2" />
                                      Twitter
                                    </div>
                                  </SelectItem>
                                  <SelectItem value="linkedin">
                                    <div className="flex items-center">
                                      <Linkedin className="h-4 w-4 mr-2" />
                                      LinkedIn
                                    </div>
                                  </SelectItem>
                                  <SelectItem value="tiktok">
                                    <div className="flex items-center">
                                      <Play className="h-4 w-4 mr-2" />
                                      TikTok
                                    </div>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <div>
                              <label className="text-sm font-medium text-gray-700 mb-2 block">Tone</label>
                              <Select value={contentForm.tone} onValueChange={(value) => setContentForm({...contentForm, tone: value})}>
                                <SelectTrigger className="border-orange-200 focus:border-orange-500">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="professional">Professional</SelectItem>
                                  <SelectItem value="casual">Casual</SelectItem>
                                  <SelectItem value="funny">Funny</SelectItem>
                                  <SelectItem value="inspirational">Inspirational</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">Target Audience (Optional)</label>
                            <Input
                              placeholder="e.g., Small business owners, fitness enthusiasts..."
                              value={contentForm.target_audience}
                              onChange={(e) => setContentForm({...contentForm, target_audience: e.target.value})}
                              className="border-orange-200 focus:border-orange-500"
                            />
                          </div>

                          <Button
                            onClick={generateContent}
                            disabled={isLoading || !contentForm.topic}
                            className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white py-3 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                          >
                            {isLoading ? 'Generating...' : `Generate ${contentForm.content_type.charAt(0).toUpperCase() + contentForm.content_type.slice(1)}`}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Generated Content & History */}
                  <div className="space-y-8">
                    {/* Generated Content */}
                    {generatedContent && (
                      <Card className="border-2 border-green-200">
                        <CardHeader>
                          <CardTitle className="flex items-center justify-between">
                            <span className="flex items-center">
                              <Sparkles className="h-5 w-5 mr-2 text-green-500" />
                              Generated Content
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyToClipboard(generatedContent.content)}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {generatedContent.content && (
                            <div>
                              <h4 className="font-medium text-gray-700 mb-2">Content:</h4>
                              <p className="bg-gray-50 p-3 rounded-lg text-sm">{generatedContent.content}</p>
                            </div>
                          )}
                          
                          {generatedContent.hashtags && generatedContent.hashtags.length > 0 && (
                            <div>
                              <h4 className="font-medium text-gray-700 mb-2">Hashtags:</h4>
                              <div className="flex flex-wrap gap-2">
                                {generatedContent.hashtags.map((tag, index) => (
                                  <Badge key={index} variant="secondary" className="text-xs">
                                    {tag.startsWith('#') ? tag : `#${tag}`}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {generatedContent.engagement_tips && generatedContent.engagement_tips.length > 0 && (
                            <div>
                              <h4 className="font-medium text-gray-700 mb-2">Engagement Tips:</h4>
                              <ul className="text-sm text-gray-600 space-y-1">
                                {generatedContent.engagement_tips.map((tip, index) => (
                                  <li key={index} className="flex items-start">
                                    <span className="text-orange-500 mr-2">•</span>
                                    {tip}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          {generatedContent.watermark && (
                            <Alert>
                              <AlertDescription className="text-sm">
                                Upgrade to Pro to remove watermarks and unlock unlimited generations.
                              </AlertDescription>
                            </Alert>
                          )}
                        </CardContent>
                      </Card>
                    )}

                    {/* Recent History */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <TrendingUp className="h-5 w-5 mr-2 text-purple-500" />
                          Recent Generations
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {contentHistory.length === 0 ? (
                          <p className="text-gray-500 text-center py-4">No content generated yet</p>
                        ) : (
                          <div className="space-y-3 max-h-96 overflow-y-auto">
                            {contentHistory.slice(0, 5).map((item, index) => (
                              <div key={index} className="p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center justify-between mb-2">
                                  <Badge variant="outline" className="text-xs">
                                    {item.content_type}
                                  </Badge>
                                  <span className="text-xs text-gray-500">
                                    {new Date(item.created_at).toLocaleDateString()}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-700 truncate">{item.topic}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="automated">
                <AutomatedPresence user={user} />
              </TabsContent>

              <TabsContent value="history">
                <Card>
                  <CardHeader>
                    <CardTitle>Content History</CardTitle>
                    <CardDescription>View all your previously generated content</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {contentHistory.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">No content generated yet</p>
                    ) : (
                      <div className="space-y-4">
                        {contentHistory.map((item, index) => (
                          <div key={index} className="p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <Badge variant="outline">
                                {item.content_type}
                              </Badge>
                              <span className="text-sm text-gray-500">
                                {new Date(item.created_at).toLocaleDateString()}
                              </span>
                            </div>
                            <h3 className="font-medium mb-2">{item.topic}</h3>
                            <p className="text-sm text-gray-700">{item.content}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analytics">
                 <Card>
                   <CardHeader>
                     <CardTitle>Analytics</CardTitle>
                     <CardDescription>Track your content performance</CardDescription>
                   </CardHeader>
                   <CardContent className="h-96 flex items-center justify-center">
                     <div className="text-center">
                       <Building2 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                       <h3 className="text-lg font-medium text-gray-700">Coming Soon</h3>
                       <p className="text-gray-500">Analytics features will be available in the next update</p>
                     </div>
                   </CardContent>
                 </Card>
               </TabsContent>
               
               <TabsContent value="pricing">
                 <PricingPage 
                   currentPlan={user.plan} 
                   onUpgrade={onUpgrade}
                 />
               </TabsContent>
            </Tabs>
          </div>

          {/* Pricing Modal */}
          <Dialog open={showPricing} onOpenChange={setShowPricing}>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>Upgrade Your Plan</DialogTitle>
                <DialogDescription>
                  Choose the plan that fits your content creation needs
                </DialogDescription>
              </DialogHeader>
              <PricingPage
                   currentPlan={user.plan}
                   onUpgrade={onUpgrade}
                 />
            </DialogContent>
          </Dialog>
        </div>
      ) : (
        authMode === 'login' ? (
          <LoginPage 
            onLogin={(userData) => {
              setUser(userData);
              localStorage.setItem('social_media_user', JSON.stringify(userData));
              loadContentHistory(userData.email);
            }} 
            onSwitchToSignup={() => setAuthMode('signup')}
          />
        ) : (
          <SignupPage 
            onSignup={(userData) => {
              setUser(userData);
              localStorage.setItem('social_media_user', JSON.stringify(userData));
              loadContentHistory(userData.email);
            }}
            onSwitchToLogin={() => setAuthMode('login')}
          />
        )
      )}
    </div>
  );
}

export default App;