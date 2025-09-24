import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from social_media_engine import SocialMediaEngine

async def main():
    # Set up the database connection
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]

    # Initialize the SocialMediaEngine
    engine = SocialMediaEngine(llm_key=os.environ['EMERGENT_LLM_KEY'], db=db)

    # Test the schedule_automated_content function
    print("Testing schedule_automated_content...")
    try:
        result = await engine.schedule_automated_content(days_ahead=7)
        print(f"Scheduled {result['scheduled_posts']} posts for {result['days_covered']} days on platforms: {', '.join(result['platforms'])}")
    except Exception as e:
        print(f"Error: {e}")

    # Test the auto_respond_to_comments function
    print("\nTesting auto_respond_to_comments...")
    try:
        comments = [
            {"platform": "twitter", "content": "This is a great tool!"},
            {"platform": "instagram", "content": "How do I get started?"}
        ]
        responses = await engine.auto_respond_to_comments(comments)
        for response in responses:
            print(f"AI Response for '{response['content']}': {response['ai_response']}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(main())