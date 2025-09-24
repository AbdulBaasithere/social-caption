<<<<<<< HEAD
=======
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

>>>>>>> da31648 (Initial commit)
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

<<<<<<< HEAD
=======
from passlib.context import CryptContext

# Define PricingPlan class
class PricingPlan(BaseModel):
    name: str
    price: float
    features: List[str]
    limits: Dict[str, Any]

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

>>>>>>> da31648 (Initial commit)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

<<<<<<< HEAD
# Create the main app without a prefix
app = FastAPI()

=======
# Ensure MongoDB collections exist
async def ensure_collections():
    collections = await db.list_collection_names()
    if 'users' not in collections:
        await db.create_collection('users')
        print("Created users collection")
    if 'generated_content' not in collections:
        await db.create_collection('generated_content')
        print("Created generated_content collection")
    if 'social_posts' not in collections:
        await db.create_collection('social_posts')
        print("Created social_posts collection")
    
    # Create index on email field for faster lookups
    await db.users.create_index("email", unique=True)

# Create the main app without a prefix
app = FastAPI()

@app.on_event("startup")
async def startup_event():
    """Initialize database collections on startup"""
    await ensure_collections()

>>>>>>> da31648 (Initial commit)
# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Initialize LLM Chat
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

<<<<<<< HEAD
# Pydantic Models
=======
# Define pricing plans
pricing_plans = {
    "free": PricingPlan(
        name="Free",
        price=0,
        features=[
            "10 captions/day",
            "Basic templates",
            "Standard hashtags",
            "Watermarked content"
        ],
        limits={
            "daily_generations": 10,
            "advanced_models": False,
            "watermark": True
        }
    ),
    "pro": PricingPlan(
        name="Pro",
        price=29,
        features=[
            "Unlimited captions",
            "Advanced AI models",
            "Custom brand voice training",
            "Hashtag analytics",
            "Content calendar",
            "No watermarks",
            "Priority support"
        ],
        limits={
            "daily_generations": float('inf'),
            "advanced_models": True,
            "watermark": False
        }
    ),
    "agency": PricingPlan(
        name="Agency",
        price=99,
        features=[
            "Multiple brand profiles",
            "Team collaboration",
            "White-label option",
            "Analytics dashboard",
            "API access",
            "Custom integrations"
        ],
        limits={
            "daily_generations": float('inf'),
            "advanced_models": True,
            "watermark": False,
            "brand_profiles": 10,
            "team_members": 5
        }
    )
}

# Pydantic Models
class PricingPlan(BaseModel):
    name: str
    price: float
    features: List[str]
    limits: Dict[str, Any]

>>>>>>> da31648 (Initial commit)
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
<<<<<<< HEAD
=======
    password: str = ""
>>>>>>> da31648 (Initial commit)
    plan: str = "free"  # free, pro, agency
    usage_count: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    last_reset: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: str
    name: str
<<<<<<< HEAD
=======
    password: str = ""
    
class UserLogin(BaseModel):
    email: str
    password: str

class UpgradeRequest(BaseModel):
    plan: str
>>>>>>> da31648 (Initial commit)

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

<<<<<<< HEAD
async def generate_content_with_ai(request: ContentRequest) -> Dict[str, Any]:
    """Generate content using AI"""
    try:
        # Create system message based on content type
        if request.content_type == "caption":
            system_message = f"""You are a viral social media content creator. Generate engaging {request.platform} captions that:
=======
def get_system_message(request: ContentRequest) -> str:
    """Get the system message for the AI based on the content type"""
    if request.content_type == "caption":
        return f"""You are a viral social media content creator. Generate engaging {request.platform} captions that:
>>>>>>> da31648 (Initial commit)
- Are optimized for {request.platform}
- Use a {request.tone} tone
- Target audience: {request.target_audience or 'general audience'}
- Include call-to-action elements
- Are likely to go viral
- Match the brand voice: {request.brand_voice or 'authentic and engaging'}

Format your response as JSON with:
{{"content": "the caption text", "hashtags": ["hashtag1", "hashtag2"], "engagement_tips": ["tip1", "tip2"]}}"""
<<<<<<< HEAD
        
        elif request.content_type == "hashtags":
            system_message = f"""You are a hashtag optimization expert. Generate trending hashtags for {request.platform} that:
=======
    
    elif request.content_type == "hashtags":
        return f"""You are a hashtag optimization expert. Generate trending hashtags for {request.platform} that:
>>>>>>> da31648 (Initial commit)
- Are relevant to the topic
- Mix popular and niche hashtags
- Include trending hashtags
- Are optimized for discoverability
- Follow {request.platform} best practices

Format your response as JSON with:
{{"hashtags": ["hashtag1", "hashtag2", "hashtag3"], "engagement_tips": ["tip1", "tip2"]}}"""
<<<<<<< HEAD
        
        else:  # strategy
            system_message = f"""You are a social media strategist. Create a comprehensive content strategy for {request.platform} that:
=======
    
    else:  # strategy
        return f"""You are a social media strategist. Create a comprehensive content strategy for {request.platform} that:
>>>>>>> da31648 (Initial commit)
- Provides actionable insights
- Includes posting schedule recommendations
- Suggests content types and formats
- Optimizes for engagement and growth
- Considers the target audience: {request.target_audience or 'general audience'}

Format your response as JSON with:
{{"content": "detailed strategy", "engagement_tips": ["strategy1", "strategy2", "strategy3"]}}"""

<<<<<<< HEAD
=======
def get_fallback_content(request: ContentRequest) -> Dict[str, Any]:
    """Get fallback content if AI generation fails"""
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

async def generate_content_with_ai(request: ContentRequest) -> Dict[str, Any]:
    """Generate content using AI"""
    try:
        system_message = get_system_message(request)

>>>>>>> da31648 (Initial commit)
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
<<<<<<< HEAD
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
=======
        return parse_ai_response(response, request.content_type)
        
    except Exception as e:
        # Fallback content generation
        return get_fallback_content(request)

def parse_ai_response(response: str, content_type: str) -> Dict[str, Any]:
    """Parse AI response with fallback mechanisms"""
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
        cleaned_response = re.sub(r'^```.*$', '', cleaned_response, flags=re.MULTILINE)
        cleaned_response = re.sub(r'^```.*$', '', cleaned_response, flags=re.MULTILINE)
        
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
            if content_type == "caption":
                parsed_response = {
                    "content": response,
                    "hashtags": ["#viral", "#socialmedia", "#content"],
                    "engagement_tips": ["Post at peak hours", "Engage with comments quickly"]
                }
            elif content_type == "hashtags":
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
>>>>>>> da31648 (Initial commit)

# API Routes
@api_router.post("/users", response_model=User)
async def create_user(user_data: UserCreate):
    """Create a new user"""
    # Check if user already exists
    existing_user = await get_user_by_email(user_data.email)
    if existing_user:
<<<<<<< HEAD
        return existing_user
    
=======
        # If user exists but doesn't have a password, update it
        if not existing_user.password and user_data.password:
            hashed_password = pwd_context.hash(user_data.password)
            await db.users.update_one(
                {"email": user_data.email},
                {"$set": {"password": hashed_password}}
            )
            existing_user.password = hashed_password
        return existing_user
    
    user_data.password = pwd_context.hash(user_data.password)
>>>>>>> da31648 (Initial commit)
    user = User(**user_data.dict())
    user_dict = prepare_for_mongo(user.dict())
    await db.users.insert_one(user_dict)
    return user

<<<<<<< HEAD
@api_router.get("/users/{email}")
async def get_user(email: str):
    """Get user by email"""
    user = await get_user_by_email(email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

=======
@api_router.post("/login")
async def login_user(login_data: UserLogin):
    """Login a user"""
    user = await get_user_by_email(login_data.email)
    if not user or not pwd_context.verify(login_data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    return user

@api_router.post("/users/{email}/upgrade", response_model=User)
async def upgrade_user_plan(email: str, upgrade_request: UpgradeRequest):
    """Upgrade user's plan"""
    user = await get_user_by_email(email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    new_plan = upgrade_request.plan
    if new_plan not in ["free", "pro", "agency"]:
        raise HTTPException(status_code=400, detail="Invalid plan")

    await db.users.update_one(
        {"email": email},
        {"$set": {"plan": new_plan}}
    )

    user.plan = new_plan
    return user

# Automated Social Presence Endpoints
class AutomatedContentRequest(BaseModel):
    days_ahead: int = 7
    user_email: str

class CommentResponse(BaseModel):
    post_id: str
    platform: str
    author: str
    content: str
    ai_response: str
    responded: bool

class CommentRequest(BaseModel):
    comments: List[Dict[str, Any]]
    user_email: str

class UserGeneratedContentRequest(BaseModel):
    user_name: str
    user_handle: str
    content: str
    platform: str
    media_url: str = ""
    user_email: str

@api_router.post("/automated/schedule")
async def schedule_automated_content(request: AutomatedContentRequest):
    """Schedule automated content for multiple days ahead"""
    # Get user
    user = await get_user_by_email(request.user_email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if user has pro plan
    if user.plan != "pro" and user.plan != "agency":
        raise HTTPException(status_code=403, detail="Automated content scheduling requires Pro or Agency plan")
    
    # Initialize social media engine
    from social_media_engine import SocialMediaEngine
    engine = SocialMediaEngine(EMERGENT_LLM_KEY, db)
    
    # Schedule automated content
    result = await engine.schedule_automated_content(request.days_ahead)
    
    return result

@api_router.post("/automated/respond")
async def auto_respond_to_comments(request: CommentRequest):
    """Auto-respond to comments using AI"""
    # Get user
    user = await get_user_by_email(request.user_email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if user has pro plan
    if user.plan != "pro" and user.plan != "agency":
        raise HTTPException(status_code=403, detail="Auto-response requires Pro or Agency plan")
    
    # Initialize social media engine
    from social_media_engine import SocialMediaEngine
    engine = SocialMediaEngine(EMERGENT_LLM_KEY, db)
    
    # Generate responses
    responses = await engine.auto_respond_to_comments(request.comments)
    
    # Save responses to database
    for response in responses:
        response_dict = prepare_for_mongo(response)
        await db.comment_responses.insert_one(response_dict)
    
    return responses

@api_router.post("/automated/share-ugc")
async def share_user_generated_content(request: UserGeneratedContentRequest):
    """Share user-generated content across platforms"""
    # Get user
    user = await get_user_by_email(request.user_email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if user has pro plan
    if user.plan != "pro" and user.plan != "agency":
        raise HTTPException(status_code=403, detail="Sharing UGC requires Pro or Agency plan")
    
    # Initialize social media engine
    from social_media_engine import SocialMediaEngine
    engine = SocialMediaEngine(EMERGENT_LLM_KEY, db)
    
    # Create UGC object
    from social_media_engine import UserGeneratedContent
    ugc = UserGeneratedContent(
        user_name=request.user_name,
        user_handle=request.user_handle,
        content=request.content,
        platform=request.platform,
        media_url=request.media_url,
        approved=True
    )
    
    # Save UGC to database
    ugc_dict = prepare_for_mongo(ugc.dict())
    await db.user_generated_content.insert_one(ugc_dict)
    
    # Share across platforms
    posts = await engine.share_user_generated_content(ugc)
    
    # Save scheduled posts
    for post in posts:
        post_dict = prepare_for_mongo(post.dict())
        await db.social_posts.insert_one(post_dict)
    
    return {"scheduled_posts": len(posts), "platforms": [post.platform for post in posts]}

>>>>>>> da31648 (Initial commit)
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

<<<<<<< HEAD
=======
# Pricing plans endpoint
@api_router.get("/pricing-plans")
async def get_pricing_plans():
    return {
        "plans": [
            {
                "name": plan.name,
                "price": plan.price,
                "features": plan.features,
                "limits": plan.limits
            } for plan_id, plan in pricing_plans.items()
        ]
    }

>>>>>>> da31648 (Initial commit)
# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
<<<<<<< HEAD
    client.close()
=======
    client.close()
>>>>>>> da31648 (Initial commit)
