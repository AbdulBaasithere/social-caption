
import json
import random
from datetime import datetime

class UserMessage:
    def __init__(self, text):
        self.text = text

class LlmChat:
    def __init__(self, api_key, session_id, system_message):
        self.api_key = api_key
        self.session_id = session_id
        self.system_message = system_message
        self.content_templates = [
            "Looking to boost your {topic} strategy? Try these tips: 1) Focus on quality over quantity 2) Engage with your audience 3) Use analytics to track performance",
            "Want to improve your {topic} content? Here's what works: 1) Create authentic content 2) Tell stories that resonate 3) Be consistent with your posting schedule",
            "Elevate your {topic} game with these strategies: 1) Know your target audience 2) Create a content calendar 3) Leverage user-generated content",
            "Master {topic} with these expert tips: 1) Research trending hashtags 2) Collaborate with influencers 3) Respond to comments quickly",
            "Transform your {topic} approach with these insights: 1) Use high-quality visuals 2) Write compelling captions 3) Time your posts strategically"
        ]
        self.hashtag_options = [
            ["#trending", "#viral", "#socialmedia", "#content", "#strategy"],
            ["#growth", "#engagement", "#marketing", "#digital", "#success"],
            ["#tips", "#howto", "#learn", "#improve", "#optimize"],
            ["#business", "#entrepreneur", "#startup", "#smallbusiness", "#goals"],
            ["#creative", "#inspiration", "#ideas", "#innovation", "#design"]
        ]
        self.engagement_tip_options = [
            ["Post at optimal times for your audience", "Use eye-catching visuals", "Ask questions in your captions"],
            ["Respond to all comments", "Create interactive content like polls", "Share user-generated content"],
            ["Use trending hashtags", "Collaborate with other creators", "Create shareable content"],
            ["Be authentic and show personality", "Tell stories that resonate", "Use calls-to-action"],
            ["Analyze your metrics regularly", "Test different content types", "Be consistent with your posting schedule"]
        ]

    def with_model(self, provider, model_name):
        return self

    async def send_message(self, user_message):
        # Extract topic from user message if available
        topic = "social media"
        if hasattr(user_message, 'text') and isinstance(user_message.text, dict):
            topic = user_message.text.get('topic', 'social media')
        
        # Generate varied response based on templates
        template_index = random.randint(0, len(self.content_templates) - 1)
        content = self.content_templates[template_index].format(topic=topic)
        
        # Select random hashtags and engagement tips
        hashtags = self.hashtag_options[random.randint(0, len(self.hashtag_options) - 1)]
        # Add a topic-specific hashtag
        topic_hashtag = f"#{topic.lower().replace(' ', '')}"
        if topic_hashtag not in hashtags:
            hashtags.append(topic_hashtag)
            
        engagement_tips = self.engagement_tip_options[random.randint(0, len(self.engagement_tip_options) - 1)]
        
        # Create response
        mock_response = {
            "content": content,
            "hashtags": hashtags,
            "engagement_tips": engagement_tips
        }
        return json.dumps(mock_response)
