<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
=======
import React, { useState, useEffect, useRef } from 'react';
>>>>>>> da31648 (Initial commit)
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
<<<<<<< HEAD
=======
import AutomatedPresence from './components/AutomatedPresence';
import PricingPage from './components/PricingPage';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
>>>>>>> da31648 (Initial commit)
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
<<<<<<< HEAD
  CheckCircle
=======
  CheckCircle,
  Bot,
  DollarSign,
  LogIn
>>>>>>> da31648 (Initial commit)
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
<<<<<<< HEAD
=======
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'

  const emailRef = useRef(null);
  const nameRef = useRef(null);
>>>>>>> da31648 (Initial commit)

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
<<<<<<< HEAD
    if (!email || !name) {
=======
    const emailValue = emailRef.current.value;
    const nameValue = nameRef.current.value;

    if (!emailValue || !nameValue) {
>>>>>>> da31648 (Initial commit)
      toast.error('Please enter your email and name');
      return;
    }

    setIsLoading(true);
    try {
<<<<<<< HEAD
      const response = await axios.post(`${API}/users`, { email, name });
      setUser(response.data);
      localStorage.setItem('social_media_user', JSON.stringify(response.data));
      toast.success('Welcome! Your account is ready.');
      loadContentHistory(email);
    } catch (error) {
=======
      const response = await axios.post(`${API}/users`, { email: emailValue, name: nameValue });
      setUser(response.data);
      localStorage.setItem('social_media_user', JSON.stringify(response.data));
      toast.success('Welcome! Your account is ready.');
      loadContentHistory(emailValue);
    } catch (error) {
      console.error('Error creating account:', error);
>>>>>>> da31648 (Initial commit)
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
<<<<<<< HEAD
      const response = await axios.post(
        `${API}/generate?user_email=${user.email}`,
        contentForm
      );
      setGeneratedContent(response.data);
      toast.success('Content generated successfully!');
      loadContentHistory(user.email);
    } catch (error) {
      if (error.response?.status === 429) {
        toast.error('Daily limit reached! Upgrade to Pro for unlimited generations.');
        setShowPricing(true);
      } else {
        toast.error('Error generating content. Please try again.');
      }
=======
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
>>>>>>> da31648 (Initial commit)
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

  // Landing page component
  const LandingPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge className="bg-gradient-to-r from-orange-500 to-pink-500 text-white border-0 px-4 py-2">
                  <Sparkles className="h-4 w-4 mr-2" />
                  AI-Powered Content Generator
                </Badge>
                <h1 className="text-5xl lg:text-6xl font-bold bg-gradient-to-r from-orange-600 via-pink-600 to-purple-600 bg-clip-text text-transparent leading-tight">
                  Create Viral Social Media Content in Seconds
                </h1>
                <p className="text-xl text-gray-600 leading-relaxed">
                  Generate engaging captions, trending hashtags, and winning content strategies that boost engagement and grow your audience across all platforms.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="space-y-3 flex-1">
                  <Input
<<<<<<< HEAD
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 text-lg border-2 border-orange-200 focus:border-orange-500 transition-colors"
                  />
                  <Input
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
=======
                    ref={emailRef}
                    type="email"
                    placeholder="Enter your email"
                    defaultValue={email}
                    className="h-12 text-lg border-2 border-orange-200 focus:border-orange-500 transition-colors"
                  />
                  <Input
                    ref={nameRef}
                    type="text"
                    placeholder="Enter your name"
                    defaultValue={name}
>>>>>>> da31648 (Initial commit)
                    className="h-12 text-lg border-2 border-orange-200 focus:border-orange-500 transition-colors"
                  />
                </div>
                <Button 
                  onClick={createUser}
                  disabled={isLoading}
                  className="h-12 px-8 bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  {isLoading ? 'Creating...' : 'Start Creating Free'}
                </Button>
              </div>
              
              <div className="text-sm text-gray-500">
                ✨ 10 free generations daily • No credit card required
              </div>
            </div>
            
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1NzZ8MHwxfHNlYXJjaHwxfHxzb2NpYWwlMjBtZWRpYSUyMG1hcmtldGluZ3xlbnwwfHx8fDE3NTgxNzAwNDl8MA&ixlib=rb-4.1.0&q=85"
                alt="Social Media Marketing"
                className="w-full h-auto rounded-2xl shadow-2xl"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-orange-500/20 to-transparent rounded-2xl"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Everything You Need to Go Viral</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our AI analyzes millions of viral posts to create content that resonates with your audience
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-2 border-orange-100 hover:border-orange-300 transition-colors duration-300 hover:shadow-xl">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-orange-500 to-pink-500 rounded-2xl flex items-center justify-center mb-4">
                  <Sparkles className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl">Viral Captions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-center">Generate engaging captions that stop the scroll and drive engagement across all platforms.</p>
              </CardContent>
            </Card>
            
            <Card className="border-2 border-orange-100 hover:border-orange-300 transition-colors duration-300 hover:shadow-xl">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-500 rounded-2xl flex items-center justify-center mb-4">
                  <Hash className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl">Trending Hashtags</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-center">Get the perfect mix of trending and niche hashtags to maximize your content's reach.</p>
              </CardContent>
            </Card>
            
            <Card className="border-2 border-orange-100 hover:border-orange-300 transition-colors duration-300 hover:shadow-xl">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-purple-500 to-orange-500 rounded-2xl flex items-center justify-center mb-4">
                  <Target className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl">Content Strategy</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-center">Receive data-driven strategies tailored to your audience and platform preferences.</p>
              </CardContent>
            </Card>
          </div>
          
          <div className="mt-16 text-center">
            <img 
              src="https://images.unsplash.com/photo-1683721003111-070bcc053d8b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1NzZ8MHwxfHNlYXJjaHwyfHxzb2NpYWwlMjBtZWRpYSUyMG1hcmtldGluZ3xlbnwwfHx8fDE3NTgxNzAwNDl8MA&ixlib=rb-4.1.0&q=85"
              alt="Social Media Platforms"
              className="mx-auto h-64 w-auto rounded-xl shadow-lg"
            />
          </div>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Choose Your Plan</h2>
            <p className="text-xl text-gray-600">Start free, upgrade as you grow</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {pricingPlans.map((plan, index) => (
              <Card key={plan.name} className={`relative ${index === 1 ? 'border-2 border-orange-500 shadow-xl scale-105' : 'border border-gray-200'}`}>
                {index === 1 && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-orange-500 to-pink-500 text-white">Most Popular</Badge>
                  </div>
                )}
                <CardHeader className="text-center">
                  <div className="mx-auto w-16 h-16 bg-gradient-to-r from-orange-500 to-pink-500 rounded-2xl flex items-center justify-center mb-4">
                    {index === 0 && <Star className="h-8 w-8 text-white" />}
                    {index === 1 && <Zap className="h-8 w-8 text-white" />}
                    {index === 2 && <Crown className="h-8 w-8 text-white" />}
                  </div>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <div className="text-4xl font-bold text-gray-900">
                    ${plan.price}
                    {plan.price > 0 && <span className="text-lg text-gray-500">/month</span>}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <span className="text-gray-600">{feature}</span>
                    </div>
                  ))}
                  <Button className={`w-full mt-6 ${index === 1 ? 'bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600' : 'bg-gray-800 hover:bg-gray-900'} text-white`}>
                    {plan.price === 0 ? 'Get Started Free' : 'Upgrade Now'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 bg-gradient-to-r from-orange-500 to-pink-500">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white mb-6">Ready to Create Viral Content?</h2>
          <p className="text-xl text-orange-100 mb-8">Join thousands of creators who are already growing their audience with AI-powered content.</p>
          <img 
            src="https://images.unsplash.com/photo-1726066012749-f81bf4422d4e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwxfHxjb250ZW50JTIwY3JlYXRpb258ZW58MHx8fHwxNzU4MTMzMDg3fDA&ixlib=rb-4.1.0&q=85"
            alt="Content Creation"
            className="mx-auto h-48 w-auto rounded-xl shadow-2xl mb-8"
          />
          <Button 
            onClick={createUser}
            size="lg"
            className="bg-white text-orange-600 hover:bg-gray-100 px-8 py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
          >
            Start Creating Now - It's Free!
          </Button>
        </div>
      </div>
    </div>
  );

  // Dashboard component
  const Dashboard = () => (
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
          <div className="grid md:grid-cols-3 gap-6 mt-6">
            {pricingPlans.map((plan, index) => (
              <Card key={plan.name} className={`${index === 1 ? 'border-2 border-orange-500' : 'border border-gray-200'}`}>
                <CardHeader className="text-center">
                  <CardTitle>{plan.name}</CardTitle>
                  <div className="text-3xl font-bold">
                    ${plan.price}
                    {plan.price > 0 && <span className="text-lg text-gray-500">/month</span>}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
<<<<<<< HEAD
                  <Button className={`w-full mt-4 ${index === 1 ? 'bg-orange-500 hover:bg-orange-600' : 'bg-gray-800 hover:bg-gray-900'} text-white`}>
                    {plan.price === 0 ? 'Current Plan' : 'Upgrade Now'}
=======
                  <Button 
                    className={`w-full mt-4 ${index === 1 ? 'bg-orange-500 hover:bg-orange-600' : 'bg-gray-800 hover:bg-gray-900'} text-white`}
                    onClick={() => onUpgrade(plan.name.toLowerCase())}
                    disabled={plan.name.toLowerCase() === user.plan}
                  >
                    {plan.name.toLowerCase() === user.plan ? 'Current Plan' : 'Upgrade Now'}
>>>>>>> da31648 (Initial commit)
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );

  return (
    <div className="App">
      <Toaster position="top-right" />
<<<<<<< HEAD
      {user ? <Dashboard /> : <LandingPage />}
=======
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
                   onUpgrade={async (plan) => {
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
                   }} 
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
              <div className="grid md:grid-cols-3 gap-6 mt-6">
                {pricingPlans.map((plan, index) => (
                  <Card key={plan.name} className={`${index === 1 ? 'border-2 border-orange-500' : 'border border-gray-200'}`}>
                    <CardHeader className="text-center">
                      <CardTitle>{plan.name}</CardTitle>
                      <div className="text-3xl font-bold">
                        ${plan.price}
                        {plan.price > 0 && <span className="text-lg text-gray-500">/month</span>}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {plan.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                      <Button className={`w-full mt-4 ${index === 1 ? 'bg-orange-500 hover:bg-orange-600' : 'bg-gray-800 hover:bg-gray-900'} text-white`}>
                        {plan.price === 0 ? 'Current Plan' : 'Upgrade Now'}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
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
>>>>>>> da31648 (Initial commit)
    </div>
  );
}

export default App;