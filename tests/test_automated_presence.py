import sys
import os
import asyncio
import pytest
from datetime import datetime, timezone, timedelta
from motor.motor_asyncio import AsyncIOMotorClient
from unittest.mock import AsyncMock, Mock, patch
import json

# Add backend to path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'backend'))

from social_media_engine import SocialMediaEngine, SocialPost, Comment, UserGeneratedContent, Testimonial
from server import prepare_for_mongo, parse_from_mongo

# Mock database for testing
class MockDB:
    def __init__(self):
        self.collections = {}
        
    def __getitem__(self, name):
        if name not in self.collections:
            self.collections[name] = MockCollection()
        return self.collections[name]
        
    def __getattr__(self, name):
        # Support attribute-style access (e.g., db.testimonials)
        if name not in self.collections:
            self.collections[name] = MockCollection()
        return self.collections[name]
        
    async def list_collection_names(self):
        return list(self.collections.keys())

class MockCollection:
    def __init__(self):
        self.documents = []
        
    async def insert_one(self, document):
        self.documents.append(document)
        return Mock(inserted_id="mock_id")
        
    async def find_one(self, query):
        for doc in self.documents:
            if all(doc.get(k) == v for k, v in query.items()):
                return doc
        return None
        
    def find(self, query):
        # Return a mock object that can be used with limit().to_list()
        class MockCursor:
            def __init__(self, documents):
                self.documents = documents
                
            def limit(self, limit_val):
                class MockLimitedCursor:
                    def __init__(self, documents):
                        self.documents = documents
                        
                    async def to_list(self, length):
                        # Simple mock implementation - filter documents by query
                        filtered_docs = []
                        for doc in self.documents:
                            match = True
                            for k, v in query.items():
                                if doc.get(k) != v:
                                    match = False
                                    break
                            if match:
                                filtered_docs.append(doc)
                        return filtered_docs[:length]
                return MockLimitedCursor(self.documents)
                
        return MockCursor(self.documents)
        
    async def count_documents(self, query):
        count = 0
        for doc in self.documents:
            if all(doc.get(k) == v for k, v in query.items()):
                count += 1
        return count
        
    async def update_one(self, filter, update):
        for doc in self.documents:
            if all(doc.get(k) == v for k, v in filter.items()):
                for key, value in update.get("$set", {}).items():
                    doc[key] = value
                break

@pytest.fixture
def mock_db():
    return MockDB()

@pytest.fixture
def social_media_engine(mock_db):
    # Create a real SocialMediaEngine with a mock database
    engine = SocialMediaEngine(llm_key="test_key", db=mock_db)
    return engine

@pytest.mark.asyncio
async def test_generate_daily_tips(social_media_engine):
    """Test that daily tips are generated for all platforms"""
    posts = await social_media_engine.generate_daily_tips()
    
    # Should generate posts for all platforms
    platforms = {post.platform for post in posts}
    expected_platforms = {"instagram", "twitter", "linkedin", "tiktok"}
    assert platforms == expected_platforms
    
    # Should have multiple posts per platform (morning and evening)
    assert len(posts) >= 4
    
    # Each post should have required fields
    for post in posts:
        assert post.content_type == "tip"
        assert post.content
        assert isinstance(post.hashtags, list)
        assert post.scheduled_time

@pytest.mark.asyncio
async def test_generate_daily_tips_with_offset(social_media_engine):
    """Test that daily tips can be generated with a day offset"""
    day_offset = timedelta(days=2)
    posts = await social_media_engine.generate_daily_tips(day_offset)
    
    # All posts should be scheduled for the future
    now = datetime.now(timezone.utc)
    for post in posts:
        assert post.scheduled_time > now + timedelta(days=1)

@pytest.mark.asyncio
async def test_auto_respond_to_comments(social_media_engine):
    """Test that AI responses are generated for comments"""
    comments = [
        {
            "post_id": "test_post_1",
            "platform": "twitter",
            "author": "user1",
            "content": "This is a great tool!"
        },
        {
            "post_id": "test_post_2", 
            "platform": "instagram",
            "author": "user2",
            "content": "How do I get started?"
        }
    ]
    
    # Mock the LLM response
    with patch('social_media_engine.LlmChat') as mock_llm:
        mock_chat_instance = AsyncMock()
        mock_chat_instance.send_message = AsyncMock(return_value="Thanks for your comment! We're glad you like it.")
        mock_llm.return_value.with_model.return_value = mock_chat_instance
        
        responses = await social_media_engine.auto_respond_to_comments(comments)
    
    # Should have responses for all comments
    assert len(responses) == 2
    
    # Each response should have required fields
    for response in responses:
        assert response['post_id']
        assert response['platform']
        assert response['author']
        assert response['content']
        assert response['ai_response']
        assert response['responded'] == True

@pytest.mark.asyncio
async def test_share_user_generated_content(social_media_engine):
    """Test that UGC is shared across platforms"""
    ugc = UserGeneratedContent(
        user_name="Test User",
        user_handle="@testuser",
        content="This is amazing content!",
        platform="instagram",
        media_url="https://example.com/image.jpg"
    )
    
    # Mock the LLM response
    with patch('social_media_engine.LlmChat') as mock_llm:
        mock_chat_instance = AsyncMock()
        mock_chat_instance.send_message = AsyncMock(return_value='{"content": "Check out this awesome content from @testuser!", "hashtags": ["#usergenerated", "#awesome"]}')
        mock_llm.return_value.with_model.return_value = mock_chat_instance
        
        posts = await social_media_engine.share_user_generated_content(ugc)
    
    # Should generate posts for all platforms
    platforms = {post.platform for post in posts}
    expected_platforms = {"instagram", "twitter", "linkedin", "tiktok"}
    assert platforms == expected_platforms
    
    # Each post should have UGC content
    for post in posts:
        assert post.content_type == "user_content"
        assert "#UserGenerated" in post.hashtags
        assert "#CommunitySpotlight" in post.hashtags

@pytest.mark.asyncio
async def test_schedule_automated_content(social_media_engine, mock_db):
    """Test that automated content is scheduled"""
    # Add some mock testimonials and case studies
    testimonial = {
        "customer_name": "Test Customer",
        "content": "This tool helped me grow my business!",
        "approved": True
    }
    mock_db["testimonials"].documents.append(testimonial)
    
    case_study = {
        "title": "Test Success Story",
        "content": "How we helped a customer succeed",
        "approved": True
    }
    mock_db["case_studies"].documents.append(case_study)
    
    # Mock the LLM responses
    def mock_llm_chat(*args, **kwargs):
        mock_chat_instance = AsyncMock()
        mock_chat_instance.send_message = AsyncMock(return_value='{"content": "Test content", "hashtags": ["#test"]}')
        return mock_chat_instance
    
    with patch('social_media_engine.LlmChat', side_effect=mock_llm_chat):
        # Access the collections through the mock_db
        result = await social_media_engine.schedule_automated_content(days_ahead=3)
    
    # Should return scheduling results
    assert "scheduled_posts" in result
    assert "days_covered" in result
    assert "platforms" in result
    assert result["days_covered"] == 3
    
    # Should have saved posts to database
    assert len(mock_db["social_posts"].documents) > 0

@pytest.mark.asyncio
async def test_get_engagement_stats(social_media_engine, mock_db):
    """Test that engagement statistics are calculated correctly"""
    # Add some mock posts
    post1 = SocialPost(
        platform="instagram",
        content_type="tip",
        content="Test tip 1",
        hashtags=["#test"],
        scheduled_time=datetime.now(timezone.utc) + timedelta(days=1)
    )
    post2 = SocialPost(
        platform="twitter",
        content_type="tip",
        content="Test tip 2",
        hashtags=["#test"],
        scheduled_time=datetime.now(timezone.utc) + timedelta(days=1),
        posted=True
    )
    
    post1_dict = prepare_for_mongo(post1.model_dump())
    post2_dict = prepare_for_mongo(post2.model_dump())
    
    mock_db["social_posts"].documents.extend([post1_dict, post2_dict])
    
    # Add mock responses
    response = {
        "post_id": "test",
        "platform": "twitter",
        "author": "user",
        "content": "comment",
        "ai_response": "response",
        "responded": True
    }
    mock_db["comment_responses"].documents.append(response)
    
    stats = await social_media_engine.get_engagement_stats()
    
    # Should return correct statistics
    assert stats["total_posts"] == 2
    assert stats["published_posts"] == 1
    assert stats["scheduled_posts"] == 1
    assert stats["total_responses"] == 1
    assert "instagram" in stats["platform_breakdown"]
    assert "twitter" in stats["platform_breakdown"]

if __name__ == "__main__":
    pytest.main([__file__])