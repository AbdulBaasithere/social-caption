import pytest
import asyncio
import sys
import os
from fastapi.testclient import TestClient
from unittest.mock import AsyncMock, Mock, patch
from datetime import datetime, timezone

# Add backend to path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'backend'))

from server import app, prepare_for_mongo
# Import SocialMediaEngine from the correct module
from social_media_engine import SocialMediaEngine

client = TestClient(app)

@pytest.fixture
def mock_user():
    return {
        "id": "test_user_id",
        "email": "test@example.com",
        "name": "Test User",
        "plan": "pro",  # Pro plan needed for automated features
        "usage_count": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "last_reset": datetime.now(timezone.utc).isoformat()
    }

@pytest.fixture
def mock_free_user():
    return {
        "id": "free_user_id",
        "email": "free@example.com",
        "name": "Free User",
        "plan": "free",
        "usage_count": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "last_reset": datetime.now(timezone.utc).isoformat()
    }

def test_schedule_automated_content_success(mock_user):
    """Test successful scheduling of automated content"""
    # First create a user
    with patch('server.db.users.find_one') as mock_find_user, \
         patch('server.db.users.update_one') as mock_update_user, \
         patch('server.SocialMediaEngine') as mock_engine_class, \
         patch('server.db.social_posts.insert_one') as mock_insert_posts:
        
        # Mock user lookup
        mock_find_user.return_value = prepare_for_mongo(mock_user)
        
        # Mock social media engine
        mock_engine_instance = Mock()
        mock_engine_instance.schedule_automated_content.return_value = {
            "scheduled_posts": 25,
            "days_covered": 7,
            "platforms": ["instagram", "twitter", "linkedin", "tiktok"]
        }
        mock_engine_class.return_value = mock_engine_instance
        
        # Test the endpoint
        response = client.post("/api/automated/schedule", json={
            "days_ahead": 7,
            "user_email": "test@example.com"
        })
        
        # Verify response
        assert response.status_code == 200
        data = response.json()
        assert data["scheduled_posts"] == 25
        assert data["days_covered"] == 7
        assert "instagram" in data["platforms"]

def test_schedule_automated_content_free_user(mock_free_user):
    """Test that free users cannot schedule automated content"""
    with patch('server.db.users.find_one') as mock_find_user:
        # Mock user lookup
        mock_find_user.return_value = prepare_for_mongo(mock_free_user)
        
        # Test the endpoint
        response = client.post("/api/automated/schedule", json={
            "days_ahead": 7,
            "user_email": "free@example.com"
        })
        
        # Verify response - should be forbidden
        assert response.status_code == 403
        assert "requires Pro or Agency plan" in response.json()["detail"]

def test_schedule_automated_content_user_not_found():
    """Test scheduling with non-existent user"""
    with patch('server.db.users.find_one') as mock_find_user:
        # Mock user not found
        mock_find_user.return_value = None
        
        # Test the endpoint
        response = client.post("/api/automated/schedule", json={
            "days_ahead": 7,
            "user_email": "nonexistent@example.com"
        })
        
        # Verify response - should be not found
        assert response.status_code == 404
        assert "User not found" in response.json()["detail"]

def test_auto_respond_to_comments_success(mock_user):
    """Test successful auto-response to comments"""
    with patch('server.db.users.find_one') as mock_find_user, \
         patch('server.SocialMediaEngine') as mock_engine_class:
        
        # Mock user lookup
        mock_find_user.return_value = prepare_for_mongo(mock_user)
        
        # Mock social media engine
        mock_engine_instance = Mock()
        mock_engine_instance.auto_respond_to_comments.return_value = [
            {
                "post_id": "post1",
                "platform": "twitter",
                "author": "user1",
                "content": "Great post!",
                "ai_response": "Thank you for your comment!",
                "responded": True
            }
        ]
        mock_engine_class.return_value = mock_engine_instance
        
        # Test the endpoint
        response = client.post("/api/automated/respond", json={
            "comments": [
                {
                    "post_id": "post1",
                    "platform": "twitter",
                    "author": "user1",
                    "content": "Great post!"
                }
            ],
            "user_email": "test@example.com"
        })
        
        # Verify response
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 1
        assert data[0]["ai_response"] == "Thank you for your comment!"

def test_auto_respond_to_comments_free_user(mock_free_user):
    """Test that free users cannot auto-respond to comments"""
    with patch('server.db.users.find_one') as mock_find_user:
        # Mock user lookup
        mock_find_user.return_value = prepare_for_mongo(mock_free_user)
        
        # Test the endpoint
        response = client.post("/api/automated/respond", json={
            "comments": [
                {
                    "post_id": "post1",
                    "platform": "twitter",
                    "author": "user1",
                    "content": "Great post!"
                }
            ],
            "user_email": "free@example.com"
        })
        
        # Verify response - should be forbidden
        assert response.status_code == 403
        assert "requires Pro or Agency plan" in response.json()["detail"]

def test_share_user_generated_content_success(mock_user):
    """Test successful sharing of user-generated content"""
    with patch('server.db.users.find_one') as mock_find_user, \
         patch('server.SocialMediaEngine') as mock_engine_class, \
         patch('server.db.user_generated_content.insert_one') as mock_insert_ugc, \
         patch('server.db.social_posts.insert_one') as mock_insert_posts:
        
        # Mock user lookup
        mock_find_user.return_value = prepare_for_mongo(mock_user)
        
        # Mock social media engine
        mock_engine_instance = Mock()
        mock_engine_instance.share_user_generated_content.return_value = [
            Mock(platform="instagram"),
            Mock(platform="twitter")
        ]
        mock_engine_class.return_value = mock_engine_instance
        
        # Test the endpoint
        response = client.post("/api/automated/share-ugc", json={
            "user_name": "Test User",
            "user_handle": "@testuser",
            "content": "This is amazing content!",
            "platform": "instagram",
            "media_url": "https://example.com/image.jpg",
            "user_email": "test@example.com"
        })
        
        # Verify response
        assert response.status_code == 200
        data = response.json()
        assert data["scheduled_posts"] == 2
        assert "instagram" in data["platforms"]

def test_share_user_generated_content_free_user(mock_free_user):
    """Test that free users cannot share user-generated content"""
    with patch('server.db.users.find_one') as mock_find_user:
        # Mock user lookup
        mock_find_user.return_value = prepare_for_mongo(mock_free_user)
        
        # Test the endpoint
        response = client.post("/api/automated/share-ugc", json={
            "user_name": "Test User",
            "user_handle": "@testuser",
            "content": "This is amazing content!",
            "platform": "instagram",
            "media_url": "https://example.com/image.jpg",
            "user_email": "free@example.com"
        })
        
        # Verify response - should be forbidden
        assert response.status_code == 403
        assert "requires Pro or Agency plan" in response.json()["detail"]

if __name__ == "__main__":
    pytest.main([__file__, "-v"])