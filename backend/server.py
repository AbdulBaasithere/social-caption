from fastapi import FastAPI, APIRouter, HTTPException, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
from emergentintegrations.llm.chat import LlmChat, UserMessage
import asyncio


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Initialize LLM Chat
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Pydantic Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    plan: str = "free"  # free, pro, agency
    usage_count: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    last_reset: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: str
    name: str

class ContentRequest(BaseModel):
    content_type: str  # caption, hashtags, strategy
    topic: str
    platform: str = "instagram"  # instagram, twitter, linkedin, tiktok
    tone: str = "professional"  # professional, casual, funny, inspirational
    target_audience: str = ""
    brand_voice: str = ""

class GeneratedContent(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    content_type: str
    platform: str
    topic: str
    tone: str
    generated_text: str
    hashtags: List[str] = []
    engagement_tips: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ContentResponse(BaseModel):
    content: str
    hashtags: List[str] = []
    engagement_tips: List[str] = []
    watermark: bool = True

# Helper functions
def prepare_for_mongo(data: dict) -> dict:
    """Convert datetime objects to ISO strings for MongoDB storage"""
    for key, value in data.items():
        if isinstance(value, datetime):
            data[key] = value.isoformat()
    return data

def parse_from_mongo(item: dict) -> dict:
    """Parse datetime strings from MongoDB back to datetime objects"""
    for key, value in item.items():
        if key in ['created_at', 'last_reset'] and isinstance(value, str):
            item[key] = datetime.fromisoformat(value)
    return item

async def get_user_by_email(email: str) -> Optional[User]:
    """Get user by email"""
    user_data = await db.users.find_one({"email": email})
    if user_data:
        user_data = parse_from_mongo(user_data)
        return User(**user_data)
    return None

async def check_usage_limits(user: User) -> bool:
    """Check if user can generate more content based on their plan"""
    now = datetime.now(timezone.utc)
    
    # Reset daily usage if needed
    if (now - user.last_reset).days >= 1:
        await db.users.update_one(
            {"id": user.id},
            {"$set": {"usage_count": 0, "last_reset": now.isoformat()}}
        )
        user.usage_count = 0
    
    # Check limits based on plan
    if user.plan == "free":
        return user.usage_count < 10
    elif user.plan == "pro":
        return user.usage_count < 1000  # High limit for pro
    else:  # agency
        return True  # Unlimited

async def increment_usage(user_id: str):
    """Increment user's usage count"""
    await db.users.update_one(
        {"id": user_id},
        {"$inc": {"usage_count": 1}}
    )

async def generate_content_with_ai(request: ContentRequest) -> Dict[str, Any]:
    """Generate content using AI"""
    try:
        # Create system message based on content type
        if request.content_type == "caption":
            system_message = f"""You are a viral social media content creator. Generate engaging {request.platform} captions that:
- Are optimized for {request.platform}
- Use a {request.tone} tone
- Target audience: {request.target_audience or 'general audience'}
- Include call-to-action elements
- Are likely to go viral
- Match the brand voice: {request.brand_voice or 'authentic and engaging'}

Format your response as JSON with:
{{"content": "the caption text", "hashtags": ["hashtag1", "hashtag2"], "engagement_tips": ["tip1", "tip2"]}}"""
        
        elif request.content_type == "hashtags":
            system_message = f"""You are a hashtag optimization expert. Generate trending hashtags for {request.platform} that:
- Are relevant to the topic
- Mix popular and niche hashtags
- Include trending hashtags
- Are optimized for discoverability
- Follow {request.platform} best practices

Format your response as JSON with:
{{"hashtags": ["hashtag1", "hashtag2", "hashtag3"], "engagement_tips": ["tip1", "tip2"]}}"""
        
        else:  # strategy
            system_message = f"""You are a social media strategist. Create a comprehensive content strategy for {request.platform} that:
- Provides actionable insights
- Includes posting schedule recommendations
- Suggests content types and formats
- Optimizes for engagement and growth
- Considers the target audience: {request.target_audience or 'general audience'}

Format your response as JSON with:
{{"content": "detailed strategy", "engagement_tips": ["strategy1", "strategy2", "strategy3"]}}"""

        # Initialize chat
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"content-gen-{uuid.uuid4()}",
            system_message=system_message
        ).with_model("openai", "gpt-4o")

        # Create user message
        user_message = UserMessage(
            text=f"Topic: {request.topic}\nPlatform: {request.platform}\nTone: {request.tone}\nCreate {request.content_type} for this topic."
        )

        # Get response
        response = await chat.send_message(user_message)
        
        # Parse JSON response
        import json
        import re
        try:
            # Clean the response first - remove markdown code blocks
            cleaned_response = response.strip()
            if cleaned_response.startswith('```json'):
                cleaned_response = cleaned_response[7:]
            if cleaned_response.endswith('```'):
                cleaned_response = cleaned_response[:-3]
            cleaned_response = cleaned_response.strip()
            
            # Remove any extraneous formatting
            cleaned_response = re.sub(r'^```.*?\n', '', cleaned_response, flags=re.MULTILINE)
            cleaned_response = re.sub(r'\n```$', '', cleaned_response, flags=re.MULTILINE)
            
            parsed_response = json.loads(cleaned_response)
        except Exception as json_error:
            # Advanced fallback parsing for malformed responses
            try:
                # Try to extract JSON-like content using regex
                json_pattern = r'\{.*\}'
                json_match = re.search(json_pattern, response, re.DOTALL)
                if json_match:
                    parsed_response = json.loads(json_match.group())
                else:
                    raise json_error
            except:
                # Final fallback if JSON parsing fails completely
                if request.content_type == "caption":
                    parsed_response = {
                        "content": response,
                        "hashtags": ["#viral", "#socialmedia", "#content"],
                        "engagement_tips": ["Post at peak hours", "Engage with comments quickly"]
                    }
                elif request.content_type == "hashtags":
                    # Extract hashtags from response text
                    hashtag_pattern = r'#\w+'
                    found_hashtags = re.findall(hashtag_pattern, response)
                    if not found_hashtags:
                        found_hashtags = ["#trending", "#viral", "#socialmedia"]
                    parsed_response = {
                        "hashtags": found_hashtags,
                        "engagement_tips": ["Use mix of popular and niche hashtags"]
                    }
                else:
                    parsed_response = {
                        "content": response,
                        "engagement_tips": ["Post consistently", "Analyze your metrics"]
                    }
        
        return parsed_response
        
    except Exception as e:
        # Fallback content generation
        if request.content_type == "caption":
            return {
                "content": f"🚀 Exciting update about {request.topic}! What are your thoughts? Let us know in the comments! 👇",
                "hashtags": ["#trending", "#viral", "#socialmedia"],
                "engagement_tips": ["Ask questions to increase engagement", "Use emojis to make content more appealing"]
            }
        elif request.content_type == "hashtags":
            return {
                "hashtags": ["#trending", "#viral", f"#{request.topic.lower().replace(' ', '')}", "#socialmedia", "#content"],
                "engagement_tips": ["Mix popular and niche hashtags", "Research trending hashtags daily"]
            }
        else:
            return {
                "content": f"Content Strategy for {request.topic}: 1. Create educational content 2. Share behind-the-scenes 3. Engage with your audience 4. Post consistently 5. Analyze and optimize",
                "engagement_tips": ["Post 3-5 times per week", "Use analytics to optimize posting times", "Engage with your community"]
            }

# API Routes
@api_router.post("/users", response_model=User)
async def create_user(user_data: UserCreate):
    """Create a new user"""
    # Check if user already exists
    existing_user = await get_user_by_email(user_data.email)
    if existing_user:
        return existing_user
    
    user = User(**user_data.dict())
    user_dict = prepare_for_mongo(user.dict())
    await db.users.insert_one(user_dict)
    return user

@api_router.get("/users/{email}")
async def get_user(email: str):
    """Get user by email"""
    user = await get_user_by_email(email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@api_router.post("/generate", response_model=ContentResponse)
async def generate_content(request: ContentRequest, user_email: str):
    """Generate social media content"""
    # Get user
    user = await get_user_by_email(user_email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check usage limits
    can_generate = await check_usage_limits(user)
    if not can_generate:
        raise HTTPException(status_code=429, detail="Usage limit exceeded. Upgrade to continue.")
    
    # Generate content
    ai_response = await generate_content_with_ai(request)
    
    # Increment usage
    await increment_usage(user.id)
    
    # Save generated content
    content_data = GeneratedContent(
        user_id=user.id,
        content_type=request.content_type,
        platform=request.platform,
        topic=request.topic,
        tone=request.tone,
        generated_text=ai_response.get("content", ""),
        hashtags=ai_response.get("hashtags", []),
        engagement_tips=ai_response.get("engagement_tips", [])
    )
    
    content_dict = prepare_for_mongo(content_data.dict())
    await db.generated_content.insert_one(content_dict)
    
    # Return response with watermark for free users
    return ContentResponse(
        content=ai_response.get("content", ""),
        hashtags=ai_response.get("hashtags", []),
        engagement_tips=ai_response.get("engagement_tips", []),
        watermark=user.plan == "free"
    )

@api_router.get("/content/history/{user_email}")
async def get_content_history(user_email: str):
    """Get user's content generation history"""
    user = await get_user_by_email(user_email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    content_history = await db.generated_content.find(
        {"user_id": user.id}
    ).sort("created_at", -1).limit(50).to_list(50)
    
    # Convert MongoDB documents to proper format
    formatted_history = []
    for content in content_history:
        # Remove MongoDB ObjectId fields
        if '_id' in content:
            del content['_id']
        # Parse datetime strings back to proper format
        content = parse_from_mongo(content)
        formatted_history.append(content)
    
    return formatted_history

@api_router.get("/pricing")
async def get_pricing():
    """Get pricing plans"""
    return {
        "plans": [
            {
                "name": "Free",
                "price": 0,
                "features": [
                    "10 captions/day",
                    "Basic templates",
                    "Standard hashtags",
                    "Watermarked content"
                ]
            },
            {
                "name": "Pro",
                "price": 29,
                "features": [
                    "Unlimited captions",
                    "Advanced AI models",
                    "Custom brand voice training",
                    "Hashtag analytics",
                    "Content calendar",
                    "No watermarks",
                    "Priority support"
                ]
            },
            {
                "name": "Agency",
                "price": 99,
                "features": [
                    "Multiple brand profiles",
                    "Team collaboration",
                    "White-label option",
                    "Analytics dashboard",
                    "API access",
                    "Custom integrations"
                ]
            }
        ]
    }

@api_router.get("/")
async def root():
    return {"message": "Social Media Content Generator API"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()