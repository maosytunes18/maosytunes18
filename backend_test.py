#!/usr/bin/env python3
"""
GCTU.CONNECT Backend API Testing Suite
Tests all backend APIs in priority order as specified in test_result.md
"""

import requests
import json
import sys
from datetime import datetime
import uuid

# Backend URL from frontend/.env
BASE_URL = "https://campus-connect-412.preview.emergentagent.com/api"

class GCTUBackendTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.session = requests.Session()
        self.test_user_id = None
        self.test_user_email = f"testuser_{uuid.uuid4().hex[:8]}@gctu.edu.gh"
        self.test_user_name = "John Kwame Asante"
        self.test_password = "SecurePass123!"
        self.test_post_id = None
        self.test_chat_id = None
        self.test_assignment_id = None
        self.test_timetable_id = None
        self.results = {
            "passed": 0,
            "failed": 0,
            "errors": []
        }

    def log_result(self, test_name, success, message="", response_data=None):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name}")
        if message:
            print(f"   {message}")
        if response_data and not success:
            print(f"   Response: {response_data}")
        
        if success:
            self.results["passed"] += 1
        else:
            self.results["failed"] += 1
            self.results["errors"].append(f"{test_name}: {message}")
        print()

    def test_auth_register(self):
        """Test user registration"""
        print("🔐 Testing Authentication API - Registration")
        
        payload = {
            "name": self.test_user_name,
            "email": self.test_user_email,
            "password": self.test_password,
            "bio": "Computer Science student at GCTU"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/auth/register", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and "email" in data:
                    self.test_user_id = data["id"]
                    self.log_result("POST /api/auth/register", True, f"User registered with ID: {self.test_user_id}")
                    return True
                else:
                    self.log_result("POST /api/auth/register", False, "Missing required fields in response", data)
            else:
                self.log_result("POST /api/auth/register", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("POST /api/auth/register", False, f"Exception: {str(e)}")
        
        return False

    def test_auth_login(self):
        """Test user login"""
        print("🔐 Testing Authentication API - Login")
        
        payload = {
            "email": self.test_user_email,
            "password": self.test_password
        }
        
        try:
            response = self.session.post(f"{self.base_url}/auth/login", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and data["id"] == self.test_user_id:
                    self.log_result("POST /api/auth/login", True, "Login successful")
                    return True
                else:
                    self.log_result("POST /api/auth/login", False, "User ID mismatch", data)
            else:
                self.log_result("POST /api/auth/login", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("POST /api/auth/login", False, f"Exception: {str(e)}")
        
        return False

    def test_auth_me(self):
        """Test get current user"""
        print("🔐 Testing Authentication API - Get Current User")
        
        try:
            response = self.session.get(f"{self.base_url}/auth/me?user_id={self.test_user_id}")
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and data["id"] == self.test_user_id:
                    self.log_result("GET /api/auth/me", True, "User info retrieved successfully")
                    return True
                else:
                    self.log_result("GET /api/auth/me", False, "User data mismatch", data)
            else:
                self.log_result("GET /api/auth/me", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("GET /api/auth/me", False, f"Exception: {str(e)}")
        
        return False

    def test_posts_create(self):
        """Test post creation"""
        print("📝 Testing Posts API - Create Post")
        
        payload = {
            "content": "Excited to be part of the GCTU community! Looking forward to connecting with fellow students and sharing knowledge. #GCTU #StudentLife",
            "category": "general",
            "images_base64": []
        }
        
        try:
            response = self.session.post(f"{self.base_url}/posts?user_id={self.test_user_id}", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and "content" in data:
                    self.test_post_id = data["id"]
                    self.log_result("POST /api/posts", True, f"Post created with ID: {self.test_post_id}")
                    return True
                else:
                    self.log_result("POST /api/posts", False, "Missing required fields in response", data)
            else:
                self.log_result("POST /api/posts", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("POST /api/posts", False, f"Exception: {str(e)}")
        
        return False

    def test_posts_get(self):
        """Test get all posts"""
        print("📝 Testing Posts API - Get All Posts")
        
        try:
            response = self.session.get(f"{self.base_url}/posts")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("GET /api/posts", True, f"Retrieved {len(data)} posts")
                    return True
                else:
                    self.log_result("GET /api/posts", False, "Response is not a list", data)
            else:
                self.log_result("GET /api/posts", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("GET /api/posts", False, f"Exception: {str(e)}")
        
        return False

    def test_posts_like(self):
        """Test post like functionality"""
        print("📝 Testing Posts API - Like Post")
        
        if not self.test_post_id:
            self.log_result("POST /api/posts/{post_id}/like", False, "No test post available")
            return False
        
        try:
            response = self.session.post(f"{self.base_url}/posts/{self.test_post_id}/like?user_id={self.test_user_id}")
            
            if response.status_code == 200:
                data = response.json()
                if "likes_count" in data and "liked" in data:
                    self.log_result("POST /api/posts/{post_id}/like", True, f"Post liked. Likes: {data['likes_count']}")
                    return True
                else:
                    self.log_result("POST /api/posts/{post_id}/like", False, "Missing required fields in response", data)
            else:
                self.log_result("POST /api/posts/{post_id}/like", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("POST /api/posts/{post_id}/like", False, f"Exception: {str(e)}")
        
        return False

    def test_posts_comment(self):
        """Test post comment functionality"""
        print("📝 Testing Posts API - Comment on Post")
        
        if not self.test_post_id:
            self.log_result("POST /api/posts/{post_id}/comment", False, "No test post available")
            return False
        
        comment_content = "Great to see more students joining! Welcome to GCTU.CONNECT!"
        
        try:
            response = self.session.post(f"{self.base_url}/posts/{self.test_post_id}/comment?user_id={self.test_user_id}&content={comment_content}")
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and "content" in data:
                    self.log_result("POST /api/posts/{post_id}/comment", True, "Comment added successfully")
                    return True
                else:
                    self.log_result("POST /api/posts/{post_id}/comment", False, "Missing required fields in response", data)
            else:
                self.log_result("POST /api/posts/{post_id}/comment", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("POST /api/posts/{post_id}/comment", False, f"Exception: {str(e)}")
        
        return False

    def test_academic_timetable_create(self):
        """Test timetable entry creation"""
        print("📚 Testing Academic API - Create Timetable Entry")
        
        payload = {
            "day": "Monday",
            "time": "09:00-11:00",
            "course": "Computer Networks",
            "room": "Lab 101",
            "instructor": "Dr. Kwame Nkrumah"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/academic/timetable?user_id={self.test_user_id}", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and "course" in data:
                    self.test_timetable_id = data["id"]
                    self.log_result("POST /api/academic/timetable", True, f"Timetable entry created: {data['course']}")
                    return True
                else:
                    self.log_result("POST /api/academic/timetable", False, "Missing required fields in response", data)
            else:
                self.log_result("POST /api/academic/timetable", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("POST /api/academic/timetable", False, f"Exception: {str(e)}")
        
        return False

    def test_academic_timetable_get(self):
        """Test get timetable"""
        print("📚 Testing Academic API - Get Timetable")
        
        try:
            response = self.session.get(f"{self.base_url}/academic/timetable?user_id={self.test_user_id}")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("GET /api/academic/timetable", True, f"Retrieved {len(data)} timetable entries")
                    return True
                else:
                    self.log_result("GET /api/academic/timetable", False, "Response is not a list", data)
            else:
                self.log_result("GET /api/academic/timetable", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("GET /api/academic/timetable", False, f"Exception: {str(e)}")
        
        return False

    def test_academic_assignments_create(self):
        """Test assignment creation"""
        print("📚 Testing Academic API - Create Assignment")
        
        payload = {
            "title": "Network Security Project",
            "description": "Design and implement a secure network architecture for a small business",
            "due_date": "2024-02-15",
            "status": "pending"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/academic/assignments?user_id={self.test_user_id}", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and "title" in data:
                    self.test_assignment_id = data["id"]
                    self.log_result("POST /api/academic/assignments", True, f"Assignment created: {data['title']}")
                    return True
                else:
                    self.log_result("POST /api/academic/assignments", False, "Missing required fields in response", data)
            else:
                self.log_result("POST /api/academic/assignments", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("POST /api/academic/assignments", False, f"Exception: {str(e)}")
        
        return False

    def test_academic_assignments_get(self):
        """Test get assignments"""
        print("📚 Testing Academic API - Get Assignments")
        
        try:
            response = self.session.get(f"{self.base_url}/academic/assignments?user_id={self.test_user_id}")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("GET /api/academic/assignments", True, f"Retrieved {len(data)} assignments")
                    return True
                else:
                    self.log_result("GET /api/academic/assignments", False, "Response is not a list", data)
            else:
                self.log_result("GET /api/academic/assignments", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("GET /api/academic/assignments", False, f"Exception: {str(e)}")
        
        return False

    def test_academic_assignments_update(self):
        """Test assignment update"""
        print("📚 Testing Academic API - Update Assignment")
        
        if not self.test_assignment_id:
            self.log_result("PUT /api/academic/assignments/{id}", False, "No test assignment available")
            return False
        
        try:
            response = self.session.put(f"{self.base_url}/academic/assignments/{self.test_assignment_id}?user_id={self.test_user_id}&status=completed")
            
            if response.status_code == 200:
                data = response.json()
                if "status" in data and data["status"] == "completed":
                    self.log_result("PUT /api/academic/assignments/{id}", True, "Assignment status updated to completed")
                    return True
                else:
                    self.log_result("PUT /api/academic/assignments/{id}", False, "Status not updated correctly", data)
            else:
                self.log_result("PUT /api/academic/assignments/{id}", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("PUT /api/academic/assignments/{id}", False, f"Exception: {str(e)}")
        
        return False

    def test_ai_generate_post(self):
        """Test AI post generation"""
        print("🤖 Testing AI Integration API - Generate Post")
        
        payload = {
            "prompt": "study tips for computer science students",
            "context": "GCTU academic environment"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/ai/generate-post", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "generated_post" in data and data["generated_post"]:
                    self.log_result("POST /api/ai/generate-post", True, f"Generated post: {data['generated_post'][:50]}...")
                    return True
                else:
                    self.log_result("POST /api/ai/generate-post", False, "No generated post in response", data)
            else:
                self.log_result("POST /api/ai/generate-post", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("POST /api/ai/generate-post", False, f"Exception: {str(e)}")
        
        return False

    def test_ai_reply_suggestion(self):
        """Test AI reply suggestion"""
        print("🤖 Testing AI Integration API - Reply Suggestion")
        
        payload = {
            "message": "I'm struggling with my programming assignment",
            "context": "Computer Science course discussion"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/ai/reply-suggestion", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "suggestion" in data and data["suggestion"]:
                    self.log_result("POST /api/ai/reply-suggestion", True, f"Suggestion: {data['suggestion'][:50]}...")
                    return True
                else:
                    self.log_result("POST /api/ai/reply-suggestion", False, "No suggestion in response", data)
            else:
                self.log_result("POST /api/ai/reply-suggestion", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("POST /api/ai/reply-suggestion", False, f"Exception: {str(e)}")
        
        return False

    def test_ai_academic_help(self):
        """Test AI academic help"""
        print("🤖 Testing AI Integration API - Academic Help")
        
        payload = {
            "question": "What are the key principles of network security?",
            "subject": "Computer Networks"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/ai/academic-help", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "answer" in data and data["answer"]:
                    self.log_result("POST /api/ai/academic-help", True, f"Answer: {data['answer'][:50]}...")
                    return True
                else:
                    self.log_result("POST /api/ai/academic-help", False, "No answer in response", data)
            else:
                self.log_result("POST /api/ai/academic-help", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("POST /api/ai/academic-help", False, f"Exception: {str(e)}")
        
        return False

    def test_ai_recommendations(self):
        """Test AI recommendations"""
        print("🤖 Testing AI Integration API - Get Recommendations")
        
        try:
            response = self.session.get(f"{self.base_url}/ai/recommendations?user_id={self.test_user_id}")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("GET /api/ai/recommendations", True, f"Retrieved {len(data)} recommendations")
                    return True
                else:
                    self.log_result("GET /api/ai/recommendations", False, "Response is not a list", data)
            else:
                self.log_result("GET /api/ai/recommendations", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("GET /api/ai/recommendations", False, f"Exception: {str(e)}")
        
        return False

    def test_ai_connections(self):
        """Test AI connection suggestions"""
        print("🤖 Testing AI Integration API - Connection Suggestions")
        
        try:
            response = self.session.get(f"{self.base_url}/ai/connections?user_id={self.test_user_id}")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("GET /api/ai/connections", True, f"Retrieved {len(data)} connection suggestions")
                    return True
                else:
                    self.log_result("GET /api/ai/connections", False, "Response is not a list", data)
            else:
                self.log_result("GET /api/ai/connections", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("GET /api/ai/connections", False, f"Exception: {str(e)}")
        
        return False

    def test_user_get_profile(self):
        """Test get user profile"""
        print("👤 Testing User API - Get Profile")
        
        try:
            response = self.session.get(f"{self.base_url}/users/{self.test_user_id}")
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and data["id"] == self.test_user_id:
                    self.log_result("GET /api/users/{user_id}", True, "User profile retrieved successfully")
                    return True
                else:
                    self.log_result("GET /api/users/{user_id}", False, "User data mismatch", data)
            else:
                self.log_result("GET /api/users/{user_id}", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("GET /api/users/{user_id}", False, f"Exception: {str(e)}")
        
        return False

    def test_user_update_profile(self):
        """Test update user profile"""
        print("👤 Testing User API - Update Profile")
        
        try:
            response = self.session.put(f"{self.base_url}/users/{self.test_user_id}?name=John+Kwame+Asante+Updated")
            
            if response.status_code == 200:
                data = response.json()
                if "name" in data and "Updated" in data["name"]:
                    self.log_result("PUT /api/users/{user_id}", True, "User profile updated successfully")
                    return True
                else:
                    self.log_result("PUT /api/users/{user_id}", False, "Name not updated correctly", data)
            else:
                self.log_result("PUT /api/users/{user_id}", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("PUT /api/users/{user_id}", False, f"Exception: {str(e)}")
        
        return False

    def test_user_search(self):
        """Test user search"""
        print("👤 Testing User API - Search Users")
        
        try:
            response = self.session.get(f"{self.base_url}/users/search/John")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("GET /api/users/search/{query}", True, f"Found {len(data)} users")
                    return True
                else:
                    self.log_result("GET /api/users/search/{query}", False, "Response is not a list", data)
            else:
                self.log_result("GET /api/users/search/{query}", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("GET /api/users/search/{query}", False, f"Exception: {str(e)}")
        
        return False

    def test_chat_create(self):
        """Test chat creation"""
        print("💬 Testing Chat API - Create Chat")
        
        # Create a second user for chat testing
        second_user_payload = {
            "name": "Ama Serwaa Osei",
            "email": f"testuser2_{uuid.uuid4().hex[:8]}@gctu.edu.gh",
            "password": "SecurePass123!",
            "bio": "Information Technology student"
        }
        
        try:
            # Register second user
            reg_response = self.session.post(f"{self.base_url}/auth/register", json=second_user_payload)
            if reg_response.status_code != 200:
                self.log_result("POST /api/chats", False, "Failed to create second user for chat test")
                return False
            
            second_user_id = reg_response.json()["id"]
            
            # Create chat
            chat_payload = {"participant_id": second_user_id}
            response = self.session.post(f"{self.base_url}/chats?user_id={self.test_user_id}", json=chat_payload)
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and "participants" in data:
                    self.test_chat_id = data["id"]
                    self.log_result("POST /api/chats", True, f"Chat created with ID: {self.test_chat_id}")
                    return True
                else:
                    self.log_result("POST /api/chats", False, "Missing required fields in response", data)
            else:
                self.log_result("POST /api/chats", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("POST /api/chats", False, f"Exception: {str(e)}")
        
        return False

    def test_chat_get_chats(self):
        """Test get user chats"""
        print("💬 Testing Chat API - Get Chats")
        
        try:
            response = self.session.get(f"{self.base_url}/chats?user_id={self.test_user_id}")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("GET /api/chats", True, f"Retrieved {len(data)} chats")
                    return True
                else:
                    self.log_result("GET /api/chats", False, "Response is not a list", data)
            else:
                self.log_result("GET /api/chats", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("GET /api/chats", False, f"Exception: {str(e)}")
        
        return False

    def test_chat_send_message(self):
        """Test send message"""
        print("💬 Testing Chat API - Send Message")
        
        if not self.test_chat_id:
            self.log_result("POST /api/chats/{chat_id}/messages", False, "No test chat available")
            return False
        
        message_payload = {"content": "Hello! Looking forward to collaborating on our Computer Networks project!"}
        
        try:
            response = self.session.post(f"{self.base_url}/chats/{self.test_chat_id}/messages?user_id={self.test_user_id}", json=message_payload)
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and "content" in data:
                    self.log_result("POST /api/chats/{chat_id}/messages", True, "Message sent successfully")
                    return True
                else:
                    self.log_result("POST /api/chats/{chat_id}/messages", False, "Missing required fields in response", data)
            else:
                self.log_result("POST /api/chats/{chat_id}/messages", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("POST /api/chats/{chat_id}/messages", False, f"Exception: {str(e)}")
        
        return False

    def test_chat_get_messages(self):
        """Test get chat messages"""
        print("💬 Testing Chat API - Get Messages")
        
        if not self.test_chat_id:
            self.log_result("GET /api/chats/{chat_id}/messages", False, "No test chat available")
            return False
        
        try:
            response = self.session.get(f"{self.base_url}/chats/{self.test_chat_id}/messages?user_id={self.test_user_id}")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("GET /api/chats/{chat_id}/messages", True, f"Retrieved {len(data)} messages")
                    return True
                else:
                    self.log_result("GET /api/chats/{chat_id}/messages", False, "Response is not a list", data)
            else:
                self.log_result("GET /api/chats/{chat_id}/messages", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("GET /api/chats/{chat_id}/messages", False, f"Exception: {str(e)}")
        
        return False

    def test_settings_get(self):
        """Test get settings"""
        print("⚙️ Testing Settings API - Get Settings")
        
        try:
            response = self.session.get(f"{self.base_url}/settings?user_id={self.test_user_id}")
            
            if response.status_code == 200:
                data = response.json()
                if "user_id" in data and "theme" in data:
                    self.log_result("GET /api/settings", True, f"Settings retrieved: theme={data['theme']}")
                    return True
                else:
                    self.log_result("GET /api/settings", False, "Missing required fields in response", data)
            else:
                self.log_result("GET /api/settings", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("GET /api/settings", False, f"Exception: {str(e)}")
        
        return False

    def test_settings_update(self):
        """Test update settings"""
        print("⚙️ Testing Settings API - Update Settings")
        
        payload = {
            "theme": "dark",
            "notifications_enabled": False
        }
        
        try:
            response = self.session.put(f"{self.base_url}/settings?user_id={self.test_user_id}", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "theme" in data and data["theme"] == "dark":
                    self.log_result("PUT /api/settings", True, "Settings updated successfully")
                    return True
                else:
                    self.log_result("PUT /api/settings", False, "Settings not updated correctly", data)
            else:
                self.log_result("PUT /api/settings", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("PUT /api/settings", False, f"Exception: {str(e)}")
        
        return False

    def test_posts_delete(self):
        """Test post deletion"""
        print("📝 Testing Posts API - Delete Post")
        
        if not self.test_post_id:
            self.log_result("DELETE /api/posts/{post_id}", False, "No test post available")
            return False
        
        try:
            response = self.session.delete(f"{self.base_url}/posts/{self.test_post_id}?user_id={self.test_user_id}")
            
            if response.status_code == 200:
                data = response.json()
                if "message" in data:
                    self.log_result("DELETE /api/posts/{post_id}", True, "Post deleted successfully")
                    return True
                else:
                    self.log_result("DELETE /api/posts/{post_id}", False, "No success message in response", data)
            else:
                self.log_result("DELETE /api/posts/{post_id}", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_result("DELETE /api/posts/{post_id}", False, f"Exception: {str(e)}")
        
        return False

    def run_all_tests(self):
        """Run all tests in priority order"""
        print("🚀 Starting GCTU.CONNECT Backend API Testing Suite")
        print(f"Testing against: {self.base_url}")
        print("=" * 80)
        
        # Priority 1 - High Priority APIs
        print("\n🔥 PRIORITY 1 - HIGH PRIORITY APIs")
        print("=" * 50)
        
        # Authentication API
        if self.test_auth_register():
            self.test_auth_login()
            self.test_auth_me()
        
        # Posts API (Social Feed)
        if self.test_user_id:
            self.test_posts_create()
            self.test_posts_get()
            self.test_posts_like()
            self.test_posts_comment()
        
        # Academic API
        if self.test_user_id:
            self.test_academic_timetable_create()
            self.test_academic_timetable_get()
            self.test_academic_assignments_create()
            self.test_academic_assignments_get()
            self.test_academic_assignments_update()
        
        # AI Integration API
        if self.test_user_id:
            self.test_ai_generate_post()
            self.test_ai_reply_suggestion()
            self.test_ai_academic_help()
            self.test_ai_recommendations()
            self.test_ai_connections()
        
        # Priority 2 - Medium Priority APIs
        print("\n🔶 PRIORITY 2 - MEDIUM PRIORITY APIs")
        print("=" * 50)
        
        # User API
        if self.test_user_id:
            self.test_user_get_profile()
            self.test_user_update_profile()
            self.test_user_search()
        
        # Chat API
        if self.test_user_id:
            self.test_chat_create()
            self.test_chat_get_chats()
            self.test_chat_send_message()
            self.test_chat_get_messages()
        
        # Settings API
        if self.test_user_id:
            self.test_settings_get()
            self.test_settings_update()
        
        # Cleanup - Delete test post
        if self.test_user_id and self.test_post_id:
            self.test_posts_delete()
        
        # Print final results
        print("\n" + "=" * 80)
        print("🏁 TESTING COMPLETE")
        print("=" * 80)
        print(f"✅ PASSED: {self.results['passed']}")
        print(f"❌ FAILED: {self.results['failed']}")
        print(f"📊 SUCCESS RATE: {(self.results['passed'] / (self.results['passed'] + self.results['failed']) * 100):.1f}%")
        
        if self.results['errors']:
            print("\n🚨 FAILED TESTS:")
            for error in self.results['errors']:
                print(f"   • {error}")
        
        return self.results['failed'] == 0

if __name__ == "__main__":
    tester = GCTUBackendTester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)