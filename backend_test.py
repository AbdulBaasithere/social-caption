import requests
import sys
import json
from datetime import datetime
import time

class SocialMediaAPITester:
<<<<<<< HEAD
    def __init__(self, base_url="https://caption-craft-11.preview.emergentagent.com"):
=======
    def __init__(self, base_url="http://localhost:8000"):
>>>>>>> da31648 (Initial commit)
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.test_user_email = "tester@example.com"
        self.test_user_name = "Test User"
        self.tests_run = 0
        self.tests_passed = 0
        self.user_data = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
<<<<<<< HEAD
        print(f"\n🔍 Testing {name}...")
=======
        print(f"\n🔍Testing {name}...")
>>>>>>> da31648 (Initial commit)
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, params=params)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
<<<<<<< HEAD
                print(f"✅ Passed - Status: {response.status_code}")
=======
                print(f"Passed - Status: {response.status_code}")
>>>>>>> da31648 (Initial commit)
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
<<<<<<< HEAD
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
=======
                print(f"Failed - Expected {expected_status}, got {response.status_code}")
>>>>>>> da31648 (Initial commit)
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
<<<<<<< HEAD
            print(f"❌ Failed - Error: {str(e)}")
=======
            print(f"Failed - Error: {str(e)}")
>>>>>>> da31648 (Initial commit)
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_pricing_endpoint(self):
        """Test pricing plans endpoint"""
        success, response = self.run_test("Pricing Plans", "GET", "pricing", 200)
        if success and 'plans' in response:
            plans = response['plans']
            print(f"   Found {len(plans)} pricing plans")
            for plan in plans:
                print(f"   - {plan['name']}: ${plan['price']}")
        return success

    def test_create_user(self):
        """Test user creation"""
        user_data = {
            "email": self.test_user_email,
            "name": self.test_user_name
        }
        success, response = self.run_test("Create User", "POST", "users", 200, data=user_data)
        if success:
            self.user_data = response
            print(f"   User ID: {response.get('id')}")
            print(f"   Plan: {response.get('plan')}")
            print(f"   Usage Count: {response.get('usage_count')}")
        return success

    def test_get_user(self):
        """Test getting user by email"""
        return self.run_test("Get User", "GET", f"users/{self.test_user_email}", 200)

    def test_content_generation(self, content_type, topic, platform="instagram", tone="professional"):
        """Test content generation"""
        content_request = {
            "content_type": content_type,
            "topic": topic,
            "platform": platform,
            "tone": tone,
            "target_audience": "small business owners",
            "brand_voice": "professional and engaging"
        }
        
        success, response = self.run_test(
            f"Generate {content_type.title()} Content", 
            "POST", 
            "generate", 
            200, 
            data=content_request,
            params={"user_email": self.test_user_email}
        )
        
        if success:
            print(f"   Content: {response.get('content', '')[:100]}...")
            print(f"   Hashtags: {response.get('hashtags', [])}")
            print(f"   Tips: {len(response.get('engagement_tips', []))} engagement tips")
            print(f"   Watermark: {response.get('watermark', False)}")
        
        return success

    def test_content_history(self):
        """Test content history retrieval"""
        return self.run_test("Content History", "GET", f"content/history/{self.test_user_email}", 200)

    def test_usage_limits(self):
        """Test usage limits by generating multiple content pieces"""
        print(f"\n🔍 Testing Usage Limits...")
        successful_generations = 0
        
        for i in range(12):  # Try to exceed the 10 generation limit
            content_request = {
                "content_type": "caption",
                "topic": f"Test topic {i+1}",
                "platform": "instagram",
                "tone": "casual"
            }
            
            try:
                response = requests.post(
                    f"{self.api_url}/generate",
                    json=content_request,
                    params={"user_email": self.test_user_email},
                    headers={'Content-Type': 'application/json'}
                )
                
                if response.status_code == 200:
                    successful_generations += 1
                    print(f"   Generation {i+1}: ✅ Success")
                elif response.status_code == 429:
                    print(f"   Generation {i+1}: ⚠️ Usage limit reached (expected)")
                    break
                else:
                    print(f"   Generation {i+1}: ❌ Unexpected status {response.status_code}")
                    
                # Small delay to avoid overwhelming the API
                time.sleep(0.5)
                
            except Exception as e:
                print(f"   Generation {i+1}: ❌ Error: {str(e)}")
        
        self.tests_run += 1
        if successful_generations <= 10:
            self.tests_passed += 1
            print(f"✅ Usage limits working correctly - {successful_generations} successful generations")
            return True
        else:
            print(f"❌ Usage limits not enforced - {successful_generations} successful generations")
            return False

def main():
<<<<<<< HEAD
    print("🚀 Starting Social Media Content Generator API Tests")
=======
    print("🚀Starting Social Media Content Generator API Tests")
>>>>>>> da31648 (Initial commit)
    print("=" * 60)
    
    tester = SocialMediaAPITester()
    
    # Test basic endpoints
    tester.test_root_endpoint()
    tester.test_pricing_endpoint()
    
    # Test user management
    tester.test_create_user()
    tester.test_get_user()
    
    # Test content generation for different types
    test_topics = [
        ("New product launch", "instagram", "professional"),
        ("Fitness motivation", "twitter", "inspirational"),
        ("Tech startup", "linkedin", "professional")
    ]
    
    for topic, platform, tone in test_topics:
        # Test caption generation
        tester.test_content_generation("caption", topic, platform, tone)
        time.sleep(1)  # Small delay between requests
        
        # Test hashtag generation
        tester.test_content_generation("hashtags", topic, platform, tone)
        time.sleep(1)
        
        # Test strategy generation
        tester.test_content_generation("strategy", topic, platform, tone)
        time.sleep(1)
    
    # Test content history
    tester.test_content_history()
    
    # Test usage limits (this should be last as it uses up the daily limit)
    tester.test_usage_limits()
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️ Some tests failed. Check the output above for details.")
        return 1

if __name__ == "__main__":
    sys.exit(main())