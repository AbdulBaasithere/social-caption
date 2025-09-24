import React, { useState } from 'react';
import axios from 'axios';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from './ui/card';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { toast } from 'sonner';
import { 
  Calendar, 
  MessageSquare, 
  Users, 
  Award,
  FileText,
  Sparkles,
  Zap,
  Clock,
  CheckCircle
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AutomatedPresence = ({ user }) => {
  const [isScheduling, setIsScheduling] = useState(false);
  const [isResponding, setIsResponding] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [daysAhead, setDaysAhead] = useState(7);
  const [schedulingResult, setSchedulingResult] = useState(null);
  
  // UGC form
  const [ugcForm, setUgcForm] = useState({
    user_name: '',
    user_handle: '',
    content: '',
    platform: 'instagram',
    media_url: ''
  });
  
  // Comments form
  const [comments, setComments] = useState([
    { post_id: '', platform: 'instagram', author: '', content: '' }
  ]);
  const [responses, setResponses] = useState([]);

  // Handle scheduling automated content
  const handleScheduleContent = async () => {
    if (!user) {
      toast.error('Please log in to use this feature');
      return;
    }
    
    if (user.plan === 'free') {
      toast.error('Automated content scheduling requires Pro or Agency plan');
      return;
    }
    
    setIsScheduling(true);
    try {
      const response = await axios.post(`${API}/automated/schedule`, {
        days_ahead: daysAhead,
        user_email: user.email
      });
      
      setSchedulingResult(response.data);
      toast.success(`Successfully scheduled ${response.data.scheduled_posts} posts for the next ${response.data.days_covered} days`);
    } catch (error) {
      console.error('Error scheduling content:', error);
      toast.error(error.response?.data?.detail || 'Failed to schedule content');
    } finally {
      setIsScheduling(false);
    }
  };
  
  // Handle auto-responding to comments
  const handleAutoRespond = async () => {
    if (!user) {
      toast.error('Please log in to use this feature');
      return;
    }
    
    if (user.plan === 'free') {
      toast.error('Auto-response requires Pro or Agency plan');
      return;
    }
    
    // Validate comments
    const validComments = comments.filter(c => c.content.trim() !== '');
    if (validComments.length === 0) {
      toast.error('Please add at least one comment to respond to');
      return;
    }
    
    setIsResponding(true);
    try {
      const response = await axios.post(`${API}/automated/respond`, {
        comments: validComments,
        user_email: user.email
      });
      
      setResponses(response.data);
      toast.success(`Successfully generated ${response.data.length} AI responses`);
    } catch (error) {
      console.error('Error responding to comments:', error);
      toast.error(error.response?.data?.detail || 'Failed to generate responses');
    } finally {
      setIsResponding(false);
    }
  };
  
  // Handle sharing user-generated content
  const handleShareUGC = async () => {
    if (!user) {
      toast.error('Please log in to use this feature');
      return;
    }
    
    if (user.plan === 'free') {
      toast.error('Sharing UGC requires Pro or Agency plan');
      return;
    }
    
    // Validate UGC form
    if (!ugcForm.user_name || !ugcForm.content) {
      toast.error('Please fill in the required fields');
      return;
    }
    
    setIsSharing(true);
    try {
      const response = await axios.post(`${API}/automated/share-ugc`, {
        ...ugcForm,
        user_email: user.email
      });
      
      toast.success(`Successfully scheduled UGC posts across ${response.data.platforms.length} platforms`);
      // Reset form
      setUgcForm({
        user_name: '',
        user_handle: '',
        content: '',
        platform: 'instagram',
        media_url: ''
      });
    } catch (error) {
      console.error('Error sharing UGC:', error);
      toast.error(error.response?.data?.detail || 'Failed to share UGC');
    } finally {
      setIsSharing(false);
    }
  };
  
  // Handle adding a new comment field
  const handleAddComment = () => {
    setComments([...comments, { post_id: '', platform: 'instagram', author: '', content: '' }]);
  };
  
  // Handle updating comment fields
  const handleCommentChange = (index, field, value) => {
    const updatedComments = [...comments];
    updatedComments[index] = { ...updatedComments[index], [field]: value };
    setComments(updatedComments);
  };
  
  // Handle UGC form changes
  const handleUgcChange = (field, value) => {
    setUgcForm({ ...ugcForm, [field]: value });
  };

  return (
    <div className="w-full">
      <Tabs defaultValue="schedule" className="w-full">
        <TabsList className="grid grid-cols-3 mb-8">
          <TabsTrigger value="schedule" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Schedule Content
          </TabsTrigger>
          <TabsTrigger value="respond" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Auto-Respond
          </TabsTrigger>
          <TabsTrigger value="share" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Share UGC
          </TabsTrigger>
        </TabsList>
        
        {/* Schedule Automated Content */}
        <TabsContent value="schedule">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-orange-500" />
                Schedule Automated Content
              </CardTitle>
              <CardDescription>
                Let AI generate and schedule daily tips, testimonials, and case studies across all your platforms
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Days to Schedule Ahead</label>
                  <div className="flex items-center gap-4 mt-2">
                    <Input 
                      type="number" 
                      min="1" 
                      max="30" 
                      value={daysAhead} 
                      onChange={(e) => setDaysAhead(parseInt(e.target.value))}
                      className="w-24"
                    />
                    <span className="text-sm text-gray-500">
                      This will generate content for {daysAhead} days
                    </span>
                  </div>
                </div>
                
                {schedulingResult && (
                  <div className="bg-orange-50 p-4 rounded-lg mt-4">
                    <h3 className="font-medium flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      Content Scheduled Successfully
                    </h3>
                    <div className="mt-2 space-y-2 text-sm">
                      <p>• {schedulingResult.scheduled_posts} posts scheduled</p>
                      <p>• Content for {schedulingResult.days_covered} days</p>
                      <p>• Platforms: {schedulingResult.platforms.join(', ')}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handleScheduleContent} 
                disabled={isScheduling || user?.plan === 'free'}
                className="w-full"
              >
                {isScheduling ? (
                  <>
                    <Clock className="mr-2 h-4 w-4 animate-spin" />
                    Scheduling...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-4 w-4" />
                    Schedule Automated Content
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* Auto-Respond to Comments */}
        <TabsContent value="respond">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-orange-500" />
                Auto-Respond to Comments
              </CardTitle>
              <CardDescription>
                Let AI generate personalized responses to comments across your social platforms
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {comments.map((comment, index) => (
                  <div key={index} className="space-y-3 p-4 border rounded-lg">
                    <div className="flex items-center gap-2">
                      <Select 
                        value={comment.platform} 
                        onValueChange={(value) => handleCommentChange(index, 'platform', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Platform" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="instagram">Instagram</SelectItem>
                          <SelectItem value="twitter">Twitter</SelectItem>
                          <SelectItem value="linkedin">LinkedIn</SelectItem>
                          <SelectItem value="tiktok">TikTok</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input 
                        placeholder="Post ID (optional)" 
                        value={comment.post_id} 
                        onChange={(e) => handleCommentChange(index, 'post_id', e.target.value)}
                      />
                    </div>
                    <div>
                      <Input 
                        placeholder="Comment Author" 
                        value={comment.author} 
                        onChange={(e) => handleCommentChange(index, 'author', e.target.value)}
                        className="mb-2"
                      />
                      <Textarea 
                        placeholder="Comment Content" 
                        value={comment.content} 
                        onChange={(e) => handleCommentChange(index, 'content', e.target.value)}
                        rows={2}
                      />
                    </div>
                  </div>
                ))}
                
                <Button 
                  variant="outline" 
                  onClick={handleAddComment}
                  className="w-full"
                >
                  Add Another Comment
                </Button>
                
                {responses.length > 0 && (
                  <div className="mt-6 space-y-4">
                    <h3 className="font-medium">AI-Generated Responses</h3>
                    <Separator />
                    {responses.map((response, index) => (
                      <div key={index} className="p-4 bg-orange-50 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <Badge variant="outline">{response.platform}</Badge>
                            <span className="ml-2 text-sm font-medium">{response.author}</span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mb-2">{response.content}</p>
                        <Separator className="my-2" />
                        <div>
                          <span className="text-xs text-gray-500">AI Response:</span>
                          <p className="text-sm font-medium mt-1">{response.ai_response}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handleAutoRespond} 
                disabled={isResponding || user?.plan === 'free'}
                className="w-full"
              >
                {isResponding ? (
                  <>
                    <Clock className="mr-2 h-4 w-4 animate-spin" />
                    Generating Responses...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-4 w-4" />
                    Generate AI Responses
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* Share User-Generated Content */}
        <TabsContent value="share">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-orange-500" />
                Share User-Generated Content
              </CardTitle>
              <CardDescription>
                Repurpose and share user content across all your social platforms with AI-generated captions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">User Information</label>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <Input 
                      placeholder="User Name *" 
                      value={ugcForm.user_name} 
                      onChange={(e) => handleUgcChange('user_name', e.target.value)}
                    />
                    <Input 
                      placeholder="User Handle (optional)" 
                      value={ugcForm.user_handle} 
                      onChange={(e) => handleUgcChange('user_handle', e.target.value)}
                    />
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Content</label>
                  <Textarea 
                    placeholder="User Content *" 
                    value={ugcForm.content} 
                    onChange={(e) => handleUgcChange('content', e.target.value)}
                    rows={4}
                    className="mt-2"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Original Platform</label>
                    <Select 
                      value={ugcForm.platform} 
                      onValueChange={(value) => handleUgcChange('platform', value)}
                      className="mt-2"
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Platform" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="instagram">Instagram</SelectItem>
                        <SelectItem value="twitter">Twitter</SelectItem>
                        <SelectItem value="linkedin">LinkedIn</SelectItem>
                        <SelectItem value="tiktok">TikTok</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Media URL (optional)</label>
                    <Input 
                      placeholder="https://..." 
                      value={ugcForm.media_url} 
                      onChange={(e) => handleUgcChange('media_url', e.target.value)}
                      className="mt-2"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handleShareUGC} 
                disabled={isSharing || user?.plan === 'free'}
                className="w-full"
              >
                {isSharing ? (
                  <>
                    <Clock className="mr-2 h-4 w-4 animate-spin" />
                    Scheduling UGC...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-4 w-4" />
                    Share Across Platforms
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
      
      {user?.plan === 'free' && (
        <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <h3 className="font-medium flex items-center gap-2">
            <Award className="h-5 w-5 text-orange-500" />
            Upgrade to Pro
          </h3>
          <p className="text-sm mt-2">
            Automated social presence features require a Pro or Agency plan. Upgrade to access these powerful automation tools.
          </p>
        </div>
      )}
    </div>
  );
};

export default AutomatedPresence;