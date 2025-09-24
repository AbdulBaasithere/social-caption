from datetime import datetime, timezone, timedelta
from typing import List, Dict, Any, Optional
import asyncio
import uuid
from pydantic import BaseModel, Field
from emergentintegrations.llm.chat import LlmChat, UserMessage
import random
import os


class SocialPost(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    platform: str  # instagram, twitter, linkedin, tiktok
    content_type: str  # tip, testimonial, case_study, user_content
    title: str = ""
    content: str
    hashtags: List[str] = []
    media_url: str = ""
    scheduled_time: datetime
    posted: bool = False
    engagement_count: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Comment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    post_id: str
    platform: str
    author: str
    content: str
    ai_response: str = ""
    responded: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserGeneratedContent(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_name: str
    user_handle: str
    content: str
    platform: str
    media_url: str = ""
    approved: bool = False
    featured: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Testimonial(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    customer_title: str = ""
    customer_company: str = ""
    content: str
    rating: int = 5
    featured: bool = False
    approved: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

<<<<<<< HEAD
=======
def prepare_for_mongo(data: dict) -> dict:
    """Convert datetime objects to ISO strings for MongoDB storage"""
    for key, value in data.items():
        if isinstance(value, datetime):
            data[key] = value.isoformat()
    return data


>>>>>>> da31648 (Initial commit)
class SocialMediaEngine:
    def __init__(self, llm_key: str, db):
        self.llm_key = llm_key
        self.db = db
        
        # Daily tip topics for content generation
        self.tip_topics = [
            "How to write viral captions",
            "Instagram growth hacks",
            "Twitter engagement strategies", 
            "LinkedIn content optimization",
            "TikTok viral trends",
            "Hashtag research techniques",
            "Content strategy planning",
            "Social media analytics",
            "Influencer collaboration tips",
            "Brand voice development",
            "Social media scheduling",
            "Cross-platform content adaptation",
            "Community management best practices",
            "User-generated content strategies",
            "Social media ROI measurement"
        ]
        
        # Platform-specific posting schedules (optimal times)
        self.posting_schedule = {
            "instagram": [{"hour": 11, "minute": 0}, {"hour": 19, "minute": 0}],
            "twitter": [{"hour": 9, "minute": 0}, {"hour": 15, "minute": 0}, {"hour": 21, "minute": 0}],
            "linkedin": [{"hour": 8, "minute": 0}, {"hour": 17, "minute": 0}],
            "tiktok": [{"hour": 18, "minute": 0}, {"hour": 22, "minute": 0}]
        }

<<<<<<< HEAD
    async def generate_daily_tips(self) -> List[SocialPost]:
        """Generate daily social media tips for all platforms"""
=======
    async def generate_daily_tips(self, day_offset: timedelta = timedelta(days=0)) -> List[SocialPost]:
        """Generate daily social media tips for all platforms with optional day offset"""
>>>>>>> da31648 (Initial commit)
        posts = []
        
        for platform, times in self.posting_schedule.items():
            for time_slot in times:
                topic = random.choice(self.tip_topics)
                
                # Use our own content generation system!
                content_data = await self._generate_content_with_tool({
                    "content_type": "caption",
                    "topic": f"Daily tip: {topic}",
                    "platform": platform,
                    "tone": "professional",
                    "target_audience": "content creators and marketers",
                    "brand_voice": "helpful, expert, encouraging"
                })
                
                # Schedule for today at optimal time
                now = datetime.now(timezone.utc)
                scheduled_time = now.replace(
                    hour=time_slot["hour"], 
                    minute=time_slot["minute"], 
<<<<<<< HEAD
                    second=0, 
                    microsecond=0
                )
                
                # If time has passed, schedule for tomorrow
                if scheduled_time <= now:
                    scheduled_time += timedelta(days=1)
                
=======
                    second=0,
                    microsecond=0
                )
                
>>>>>>> da31648 (Initial commit)
                post = SocialPost(
                    platform=platform,
                    content_type="tip",
                    title=f"Daily {platform.title()} Tip",
                    content=content_data.get("content", ""),
                    hashtags=content_data.get("hashtags", []),
                    scheduled_time=scheduled_time
                )
                
                posts.append(post)
        
        return posts

    async def _generate_content_with_tool(self, request: Dict[str, Any]) -> Dict[str, Any]:
        """Use our own content generation tool to create social media posts"""
        try:
            # Create system message for social media tips
            system_message = f"""You are a social media expert creating {request['content_type']} for {request['platform']}. 
            Create content that:
            - Is highly engaging and actionable
            - Uses a {request['tone']} tone
            - Targets {request['target_audience']}
            - Includes a clear call-to-action mentioning our social media content generator tool
            - Is optimized for {request['platform']} best practices
            - Brand voice: {request['brand_voice']}
            
            Format your response as JSON:
            {{"content": "the post content with CTA", "hashtags": ["hashtag1", "hashtag2"], "engagement_tips": ["tip1", "tip2"]}}"""

            chat = LlmChat(
                api_key=self.llm_key,
                session_id=f"social-engine-{uuid.uuid4()}",
                system_message=system_message
            ).with_model("openai", "gpt-4o")

            user_message = UserMessage(
                text=f"Create a {request['content_type']} about: {request['topic']}. Include a subtle CTA about using our AI content generator tool."
            )

            response = await chat.send_message(user_message)
            
            # Parse JSON response with improved error handling
            import json
            import re
            try:
                cleaned_response = response.strip()
                if cleaned_response.startswith('```json'):
                    cleaned_response = cleaned_response[7:]
                if cleaned_response.endswith('```'):
                    cleaned_response = cleaned_response[:-3]
                cleaned_response = cleaned_response.strip()
                
                parsed_response = json.loads(cleaned_response)
            except:
                # Fallback content with CTA
                parsed_response = {
                    "content": f"💡 Pro tip: {request['topic']}\n\nTry our AI content generator to create engaging posts like this in seconds! What's your biggest social media challenge? 🚀",
                    "hashtags": ["#SocialMediaTips", "#ContentCreation", "#DigitalMarketing"],
                    "engagement_tips": ["Ask questions to boost engagement", "Include relevant CTAs"]
                }
            
            return parsed_response
            
        except Exception as e:
            # Fallback content
            return {
                "content": f"🚀 {request['topic']}\n\nCreate amazing content like this with our AI-powered social media generator! Link in bio 👆",
                "hashtags": ["#SocialMediaTips", "#AIContent", "#MarketingTools"],
                "engagement_tips": ["Engage with your audience", "Post consistently"]
            }

<<<<<<< HEAD
    async def auto_respond_to_comments(self, comments: List[Dict[str, Any]]) -> List[Comment]:
=======
    async def auto_respond_to_comments(self, comments: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
>>>>>>> da31648 (Initial commit)
        """Generate AI responses to social media comments"""
        responses = []
        
        for comment_data in comments:
            try:
                # Create context-aware response
                system_message = """You are a friendly social media manager for an AI content generation tool. 
                Respond to comments in a helpful, engaging way. Keep responses short (1-2 sentences max).
                - Be genuine and personable
                - Answer questions about the tool when relevant
                - Thank users for positive feedback
                - Provide helpful tips when appropriate
                - Always maintain a professional but friendly tone
                - Include emojis sparingly and appropriately"""

                chat = LlmChat(
                    api_key=self.llm_key,
                    session_id=f"comment-response-{uuid.uuid4()}",
                    system_message=system_message
                ).with_model("openai", "gpt-4o")

                user_message = UserMessage(
                    text=f"Respond to this comment on {comment_data.get('platform', 'social media')}: '{comment_data.get('content', '')}'"
                )

                ai_response = await chat.send_message(user_message)
                
                comment = Comment(
                    post_id=comment_data.get('post_id', ''),
                    platform=comment_data.get('platform', ''),
                    author=comment_data.get('author', ''),
                    content=comment_data.get('content', ''),
                    ai_response=ai_response[:280],  # Keep responses concise
                    responded=True
                )
                
<<<<<<< HEAD
                responses.append(comment)
                
=======
                responses.append(comment.model_dump())
>>>>>>> da31648 (Initial commit)
            except Exception as e:
                # Fallback response
                comment = Comment(
                    post_id=comment_data.get('post_id', ''),
                    platform=comment_data.get('platform', ''),
                    author=comment_data.get('author', ''),
                    content=comment_data.get('content', ''),
                    ai_response="Thanks for your comment! 😊 We appreciate your engagement!",
                    responded=True
                )
<<<<<<< HEAD
                responses.append(comment)
=======
                responses.append(comment.model_dump())
>>>>>>> da31648 (Initial commit)
        
        return responses

    async def generate_testimonial_post(self, testimonial: Testimonial, platform: str) -> SocialPost:
        """Create a social media post from a customer testimonial"""
        content_data = await self._generate_content_with_tool({
            "content_type": "caption",
            "topic": f"Customer success story: {testimonial.content[:100]}...",
            "platform": platform,
            "tone": "grateful",
            "target_audience": "potential customers and content creators",
            "brand_voice": "authentic, grateful, inspiring"
        })
        
        # Schedule for optimal time
        now = datetime.now(timezone.utc)
        optimal_times = self.posting_schedule.get(platform, [{"hour": 12, "minute": 0}])
        next_time = optimal_times[0]
        
        scheduled_time = now.replace(
            hour=next_time["hour"], 
            minute=next_time["minute"], 
            second=0, 
            microsecond=0
        )
        
        if scheduled_time <= now:
            scheduled_time += timedelta(days=1)
        
        return SocialPost(
            platform=platform,
            content_type="testimonial",
            title=f"Customer Success - {testimonial.customer_name}",
            content=content_data.get("content", ""),
            hashtags=content_data.get("hashtags", []),
            scheduled_time=scheduled_time
        )

    async def save_posts_to_db(self, posts: List[SocialPost]):
        """Save generated posts to database"""
        for post in posts:
            post_dict = post.dict()
            # Convert datetime to ISO string for MongoDB
            post_dict['scheduled_time'] = post_dict['scheduled_time'].isoformat()
            post_dict['created_at'] = post_dict['created_at'].isoformat()
            
            await self.db.social_posts.insert_one(post_dict)

    async def get_scheduled_posts(self, limit: int = 50) -> List[Dict[str, Any]]:
        """Get upcoming scheduled posts"""
        now = datetime.now(timezone.utc).isoformat()
        
        posts = await self.db.social_posts.find({
            "posted": False,
            "scheduled_time": {"$gte": now}
        }).sort("scheduled_time", 1).limit(limit).to_list(limit)
        
        return posts

    async def get_engagement_stats(self) -> Dict[str, Any]:
        """Get social media engagement statistics"""
        total_posts = await self.db.social_posts.count_documents({})
        published_posts = await self.db.social_posts.count_documents({"posted": True})
        total_responses = await self.db.comment_responses.count_documents({})
        
        # Get posts by platform
        platforms = ["instagram", "twitter", "linkedin", "tiktok"]
        platform_stats = {}
        
        for platform in platforms:
            count = await self.db.social_posts.count_documents({"platform": platform})
            platform_stats[platform] = count
        
        return {
            "total_posts": total_posts,
            "published_posts": published_posts,
            "scheduled_posts": total_posts - published_posts,
            "total_responses": total_responses,
            "platform_breakdown": platform_stats
<<<<<<< HEAD
        }
=======
        }
        
    async def share_user_generated_content(self, content: UserGeneratedContent, platforms: List[str] = None) -> List[SocialPost]:
        """Share approved user-generated content across specified platforms"""
        if platforms is None:
            platforms = ["instagram", "twitter", "linkedin", "tiktok"]
            
        posts = []
        
        for platform in platforms:
            # Generate a caption that highlights the user's content
            content_data = await self._generate_content_with_tool({
                "content_type": "caption",
                "topic": f"User-generated content from {content.user_name}",
                "platform": platform,
                "tone": "appreciative",
                "target_audience": "followers and potential customers",
                "brand_voice": "community-focused, authentic, grateful"
            })
            
            # Schedule for optimal time
            now = datetime.now(timezone.utc)
            optimal_times = self.posting_schedule.get(platform, [{"hour": 12, "minute": 0}])
            next_time = optimal_times[0]
            
            scheduled_time = now.replace(
                hour=next_time["hour"], 
                minute=next_time["minute"], 
                second=0, 
                microsecond=0
            )
            
            if scheduled_time <= now:
                scheduled_time += timedelta(days=1)
            
            post = SocialPost(
                platform=platform,
                content_type="user_content",
                title=f"Community Spotlight - {content.user_name}",
                content=content_data.get("content", ""),
                hashtags=content_data.get("hashtags", []) + ["#UserGenerated", "#CommunitySpotlight"],
                media_url=content.media_url,
                scheduled_time=scheduled_time
            )
            
            posts.append(post)
            
        return posts
        
    async def schedule_automated_content(self, days_ahead: int = 7) -> Dict[str, Any]:
        """Schedule automated content for the specified number of days ahead"""
        scheduled_posts = []
        
        # 1. Generate daily tips for each day
        for day in range(days_ahead):
            day_delta = timedelta(days=day)
            daily_tips = await self.generate_daily_tips(day_delta)
            scheduled_posts.extend(daily_tips)
            
        # 2. Schedule testimonials (2 per week)
        testimonials = await self.db.testimonials.find({"approved": True}).limit(10).to_list(10)
        for testimonial in testimonials:
            testimonial_obj = Testimonial(**testimonial)
            for platform in ["instagram", "linkedin"]:  # Best platforms for testimonials
                post = await self.generate_testimonial_post(testimonial_obj, platform)
                scheduled_posts.append(post)
                
        # 3. Schedule case studies (1 per week)
        case_studies = await self.db.case_studies.find({"approved": True}).limit(5).to_list(5)
        for case_study in case_studies:
            content_data = await self._generate_content_with_tool({
                "content_type": "caption",
                "topic": f"Case Study: {case_study.get('title', 'Success Story')}",
                "platform": "linkedin",  # Best for case studies
                "tone": "professional",
                "target_audience": "potential customers and industry professionals",
                "brand_voice": "authoritative, helpful, data-driven"
            })
            
            now = datetime.now(timezone.utc)
            scheduled_time = now.replace(hour=10, minute=0, second=0, microsecond=0) + timedelta(days=3)
            
            post = SocialPost(
                platform="linkedin",
                content_type="case_study",
                title=case_study.get('title', 'Success Story'),
                content=content_data.get("content", ""),
                hashtags=content_data.get("hashtags", []),
                scheduled_time=scheduled_time
            )
            
            scheduled_posts.append(post)
            
        # Save all scheduled posts to database
        for post in scheduled_posts:
            post_dict = prepare_for_mongo(post.dict())
            await self.db.social_posts.insert_one(post_dict)
            
        return {
            "scheduled_posts": len(scheduled_posts),
            "days_covered": days_ahead,
            "platforms": list(set(post.platform for post in scheduled_posts))
        }
        
    async def generate_daily_tips(self, day_offset: timedelta = timedelta(days=0)) -> List[SocialPost]:
        """Generate daily social media tips for all platforms with optional day offset"""
        posts = []
        
        for platform, times in self.posting_schedule.items():
            for time_slot in times:
                topic = random.choice(self.tip_topics)
                
                # Use our own content generation system!
                content_data = await self._generate_content_with_tool({
                    "content_type": "caption",
                    "topic": f"Daily tip: {topic}",
                    "platform": platform,
                    "tone": "professional",
                    "target_audience": "content creators and marketers",
                    "brand_voice": "helpful, expert, encouraging"
                })
                
                # Schedule for today at optimal time
                now = datetime.now(timezone.utc)
                scheduled_time = now.replace(
                    hour=time_slot["hour"], 
                    minute=time_slot["minute"], 
                    second=0, 
                    microsecond=0
                )
                
                # Apply day offset
                scheduled_time += day_offset
                
                # If time has passed, schedule for tomorrow
                if scheduled_time <= now:
                    scheduled_time += timedelta(days=1)
                
                post = SocialPost(
                    platform=platform,
                    content_type="tip",
                    title=f"Daily {platform.title()} Tip",
                    content=content_data.get("content", ""),
                    hashtags=content_data.get("hashtags", []),
                    scheduled_time=scheduled_time
                )
                
                posts.append(post)
        
        return posts
>>>>>>> da31648 (Initial commit)
