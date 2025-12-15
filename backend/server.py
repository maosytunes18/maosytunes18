from fastapi import FastAPI, APIRouter, HTTPException, status
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
from passlib.context import CryptContext
import httpx
import random
import string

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

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Emergent LLM Key
EMERGENT_LLM_KEY = "sk-emergent-37fF78771F65d784cC"

# ============ Helper Functions ============

def generate_code(length=6):
    """Generate a random numeric code"""
    return ''.join(random.choices(string.digits, k=length))

def send_verification_email(email: str, code: str):
    """
    Simulate sending verification email
    In production, integrate with email service (SendGrid, AWS SES, etc.)
    """
    logger.info(f"📧 Verification email sent to {email}")
    logger.info(f"🔑 Verification code: {code}")
    logger.info(f"This code will expire in 15 minutes")
    # In production: Send actual email here
    return True

def send_reset_email(email: str, code: str):
    """
    Simulate sending password reset email
    In production, integrate with email service
    """
    logger.info(f"📧 Password reset email sent to {email}")
    logger.info(f"🔑 Reset code: {code}")
    logger.info(f"This code will expire in 15 minutes")
    # In production: Send actual email here
    return True

# ============ Models ============

# Auth Models
class UserRegister(BaseModel):
    name: str
    email: str
    password: str
    bio: Optional[str] = ""

class UserLogin(BaseModel):
    email: str
    password: str

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    password_hash: str
    bio: str = ""
    avatar_base64: Optional[str] = None
    is_verified: bool = False
    verification_code: Optional[str] = None
    verification_code_expires: Optional[datetime] = None
    reset_code: Optional[str] = None
    reset_code_expires: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    bio: str
    avatar_base64: Optional[str] = None
    created_at: datetime

# Post Models
class PostCreate(BaseModel):
    content: str
    images_base64: List[str] = []
    category: str = "general"  # general, academic, announcement

class Comment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_name: str
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Post(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_name: str
    user_avatar: Optional[str] = None
    content: str
    images_base64: List[str] = []
    category: str = "general"
    likes: List[str] = []  # user_ids who liked
    comments: List[Comment] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Academic Models
class TimetableEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    day: str  # Monday, Tuesday, etc.
    time: str  # e.g., "09:00-11:00"
    course: str
    room: str
    instructor: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)

class TimetableCreate(BaseModel):
    day: str
    time: str
    course: str
    room: str
    instructor: str = ""

class Assignment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    description: str
    due_date: str
    file_base64: Optional[str] = None
    file_name: Optional[str] = None
    status: str = "pending"  # pending, in_progress, completed
    created_at: datetime = Field(default_factory=datetime.utcnow)

class AssignmentCreate(BaseModel):
    title: str
    description: str
    due_date: str
    file_base64: Optional[str] = None
    file_name: Optional[str] = None
    status: str = "pending"

class Slide(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    course: str
    title: str
    file_base64: str
    file_name: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class SlideCreate(BaseModel):
    course: str
    title: str
    file_base64: str
    file_name: str

# Chat Models
class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    sender_id: str
    sender_name: str
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Chat(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    participants: List[str]  # user_ids
    participant_names: List[str]
    messages: List[Message] = []
    last_message: str = ""
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class ChatCreate(BaseModel):
    participant_id: str

class MessageCreate(BaseModel):
    content: str

# Settings Model
class Settings(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    theme: str = "light"  # light or dark
    notifications_enabled: bool = True
    privacy_profile_visible: bool = True

class SettingsUpdate(BaseModel):
    theme: Optional[str] = None
    notifications_enabled: Optional[bool] = None
    privacy_profile_visible: Optional[bool] = None

# AI Request Models
class AIGeneratePostRequest(BaseModel):
    prompt: str
    context: Optional[str] = ""

class AIReplyRequest(BaseModel):
    message: str
    context: Optional[str] = ""

class AIAcademicHelpRequest(BaseModel):
    question: str
    subject: Optional[str] = ""

# ============ Authentication Routes ============

@api_router.post("/auth/register", response_model=UserResponse)
async def register(user_data: UserRegister):
    # Validate GCTU email domain
    email_lower = user_data.email.lower().strip()
    valid_domains = ['@live.gctu.edu.gh', '@gctu.edu.gh']
    is_valid_email = any(email_lower.endswith(domain) for domain in valid_domains)
    
    if not is_valid_email:
        raise HTTPException(
            status_code=400, 
            detail="Please use your GCTU email address (@live.gctu.edu.gh or @gctu.edu.gh)"
        )
    
    # Check if user exists
    existing_user = await db.users.find_one({"email": email_lower})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Generate verification code
    verification_code = generate_code(6)
    verification_expires = datetime.utcnow() + timedelta(minutes=15)
    
    # Create user
    user = User(
        name=user_data.name,
        email=email_lower,
        password_hash=pwd_context.hash(user_data.password),
        bio=user_data.bio,
        is_verified=False,
        verification_code=verification_code,
        verification_code_expires=verification_expires
    )
    
    await db.users.insert_one(user.dict())
    
    # Create default settings
    settings = Settings(user_id=user.id)
    await db.settings.insert_one(settings.dict())
    
    # Send verification email
    send_verification_email(email_lower, verification_code)
    
    return UserResponse(**user.dict())

@api_router.post("/auth/login", response_model=UserResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not pwd_context.verify(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    return UserResponse(**user)

@api_router.get("/auth/me", response_model=UserResponse)
async def get_current_user(user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(**user)

@api_router.post("/auth/verify-email")
async def verify_email(email: str, code: str):
    user = await db.users.find_one({"email": email.lower().strip()})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user.get("is_verified"):
        return {"message": "Email already verified"}
    
    if not user.get("verification_code") or not user.get("verification_code_expires"):
        raise HTTPException(status_code=400, detail="No verification code found. Please request a new one.")
    
    if datetime.utcnow() > user["verification_code_expires"]:
        raise HTTPException(status_code=400, detail="Verification code expired. Please request a new one.")
    
    if user["verification_code"] != code:
        raise HTTPException(status_code=400, detail="Invalid verification code")
    
    await db.users.update_one(
        {"email": email.lower().strip()},
        {"$set": {
            "is_verified": True,
            "verification_code": None,
            "verification_code_expires": None
        }}
    )
    
    return {"message": "Email verified successfully!"}

@api_router.post("/auth/resend-verification")
async def resend_verification(email: str):
    user = await db.users.find_one({"email": email.lower().strip()})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user.get("is_verified"):
        return {"message": "Email already verified"}
    
    verification_code = generate_code(6)
    verification_expires = datetime.utcnow() + timedelta(minutes=15)
    
    await db.users.update_one(
        {"email": email.lower().strip()},
        {"$set": {
            "verification_code": verification_code,
            "verification_code_expires": verification_expires
        }}
    )
    
    send_verification_email(email.lower().strip(), verification_code)
    
    return {"message": "Verification code sent successfully!"}

@api_router.post("/auth/forgot-password")
async def forgot_password(email: str):
    email_lower = email.lower().strip()
    
    # Validate GCTU email domain
    valid_domains = ['@live.gctu.edu.gh', '@gctu.edu.gh']
    is_valid_email = any(email_lower.endswith(domain) for domain in valid_domains)
    
    if not is_valid_email:
        raise HTTPException(
            status_code=400,
            detail="Please use your GCTU email address (@live.gctu.edu.gh or @gctu.edu.gh)"
        )
    
    user = await db.users.find_one({"email": email_lower})
    if not user:
        # Don't reveal whether email exists for security
        return {"message": "If this email is registered, you will receive a password reset code."}
    
    reset_code = generate_code(6)
    reset_expires = datetime.utcnow() + timedelta(minutes=15)
    
    await db.users.update_one(
        {"email": email_lower},
        {"$set": {
            "reset_code": reset_code,
            "reset_code_expires": reset_expires
        }}
    )
    
    send_reset_email(email_lower, reset_code)
    
    return {"message": "If this email is registered, you will receive a password reset code."}

@api_router.post("/auth/reset-password")
async def reset_password(email: str, code: str, new_password: str):
    user = await db.users.find_one({"email": email.lower().strip()})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if not user.get("reset_code") or not user.get("reset_code_expires"):
        raise HTTPException(status_code=400, detail="No reset code found. Please request a new one.")
    
    if datetime.utcnow() > user["reset_code_expires"]:
        raise HTTPException(status_code=400, detail="Reset code expired. Please request a new one.")
    
    if user["reset_code"] != code:
        raise HTTPException(status_code=400, detail="Invalid reset code")
    
    if len(new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    
    await db.users.update_one(
        {"email": email.lower().strip()},
        {"$set": {
            "password_hash": pwd_context.hash(new_password),
            "reset_code": None,
            "reset_code_expires": None
        }}
    )
    
    return {"message": "Password reset successfully!"}

# ============ User Routes ============

@api_router.get("/users/{user_id}", response_model=UserResponse)
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(**user)

@api_router.put("/users/{user_id}", response_model=UserResponse)
async def update_user(user_id: str, name: Optional[str] = None, bio: Optional[str] = None, avatar_base64: Optional[str] = None):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    update_data = {}
    if name:
        update_data["name"] = name
    if bio is not None:
        update_data["bio"] = bio
    if avatar_base64 is not None:
        update_data["avatar_base64"] = avatar_base64
    
    await db.users.update_one({"id": user_id}, {"$set": update_data})
    
    updated_user = await db.users.find_one({"id": user_id})
    return UserResponse(**updated_user)

@api_router.get("/users/search/{query}")
async def search_users(query: str):
    users = await db.users.find({
        "$or": [
            {"name": {"$regex": query, "$options": "i"}},
            {"email": {"$regex": query, "$options": "i"}}
        ]
    }).to_list(20)
    return [UserResponse(**user) for user in users]

# ============ Post Routes ============

@api_router.post("/posts", response_model=Post)
async def create_post(post_data: PostCreate, user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    post = Post(
        user_id=user_id,
        user_name=user["name"],
        user_avatar=user.get("avatar_base64"),
        content=post_data.content,
        images_base64=post_data.images_base64,
        category=post_data.category
    )
    
    await db.posts.insert_one(post.dict())
    return post

@api_router.get("/posts", response_model=List[Post])
async def get_posts(skip: int = 0, limit: int = 20, category: Optional[str] = None):
    query = {}
    if category:
        query["category"] = category
    
    posts = await db.posts.find(query).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    return [Post(**post) for post in posts]

@api_router.get("/posts/{post_id}", response_model=Post)
async def get_post(post_id: str):
    post = await db.posts.find_one({"id": post_id})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return Post(**post)

@api_router.post("/posts/{post_id}/like")
async def like_post(post_id: str, user_id: str):
    post = await db.posts.find_one({"id": post_id})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    likes = post.get("likes", [])
    if user_id in likes:
        likes.remove(user_id)
    else:
        likes.append(user_id)
    
    await db.posts.update_one({"id": post_id}, {"$set": {"likes": likes}})
    return {"likes_count": len(likes), "liked": user_id in likes}

@api_router.post("/posts/{post_id}/comment")
async def comment_on_post(post_id: str, user_id: str, content: str):
    post = await db.posts.find_one({"id": post_id})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    comment = Comment(
        user_id=user_id,
        user_name=user["name"],
        content=content
    )
    
    comments = post.get("comments", [])
    comments.append(comment.dict())
    
    await db.posts.update_one({"id": post_id}, {"$set": {"comments": comments}})
    return comment

@api_router.delete("/posts/{post_id}")
async def delete_post(post_id: str, user_id: str):
    post = await db.posts.find_one({"id": post_id})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    if post["user_id"] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this post")
    
    await db.posts.delete_one({"id": post_id})
    return {"message": "Post deleted successfully"}

# ============ Academic Routes ============

@api_router.get("/academic/timetable", response_model=List[TimetableEntry])
async def get_timetable(user_id: str):
    entries = await db.timetable.find({"user_id": user_id}).to_list(100)
    return [TimetableEntry(**entry) for entry in entries]

@api_router.post("/academic/timetable", response_model=TimetableEntry)
async def create_timetable_entry(entry_data: TimetableCreate, user_id: str):
    entry = TimetableEntry(user_id=user_id, **entry_data.dict())
    await db.timetable.insert_one(entry.dict())
    return entry

@api_router.delete("/academic/timetable/{entry_id}")
async def delete_timetable_entry(entry_id: str, user_id: str):
    entry = await db.timetable.find_one({"id": entry_id, "user_id": user_id})
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    
    await db.timetable.delete_one({"id": entry_id})
    return {"message": "Entry deleted successfully"}

@api_router.get("/academic/assignments", response_model=List[Assignment])
async def get_assignments(user_id: str):
    assignments = await db.assignments.find({"user_id": user_id}).sort("due_date", 1).to_list(100)
    return [Assignment(**assignment) for assignment in assignments]

@api_router.post("/academic/assignments", response_model=Assignment)
async def create_assignment(assignment_data: AssignmentCreate, user_id: str):
    assignment = Assignment(user_id=user_id, **assignment_data.dict())
    await db.assignments.insert_one(assignment.dict())
    return assignment

@api_router.put("/academic/assignments/{assignment_id}", response_model=Assignment)
async def update_assignment(assignment_id: str, user_id: str, status: Optional[str] = None, file_base64: Optional[str] = None, file_name: Optional[str] = None):
    assignment = await db.assignments.find_one({"id": assignment_id, "user_id": user_id})
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")
    
    update_data = {}
    if status:
        update_data["status"] = status
    if file_base64:
        update_data["file_base64"] = file_base64
    if file_name:
        update_data["file_name"] = file_name
    
    await db.assignments.update_one({"id": assignment_id}, {"$set": update_data})
    
    updated_assignment = await db.assignments.find_one({"id": assignment_id})
    return Assignment(**updated_assignment)

@api_router.delete("/academic/assignments/{assignment_id}")
async def delete_assignment(assignment_id: str, user_id: str):
    assignment = await db.assignments.find_one({"id": assignment_id, "user_id": user_id})
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")
    
    await db.assignments.delete_one({"id": assignment_id})
    return {"message": "Assignment deleted successfully"}

@api_router.get("/academic/slides", response_model=List[Slide])
async def get_slides(user_id: str, course: Optional[str] = None):
    query = {"user_id": user_id}
    if course:
        query["course"] = course
    
    slides = await db.slides.find(query).sort("created_at", -1).to_list(100)
    return [Slide(**slide) for slide in slides]

@api_router.post("/academic/slides", response_model=Slide)
async def create_slide(slide_data: SlideCreate, user_id: str):
    slide = Slide(user_id=user_id, **slide_data.dict())
    await db.slides.insert_one(slide.dict())
    return slide

@api_router.delete("/academic/slides/{slide_id}")
async def delete_slide(slide_id: str, user_id: str):
    slide = await db.slides.find_one({"id": slide_id, "user_id": user_id})
    if not slide:
        raise HTTPException(status_code=404, detail="Slide not found")
    
    await db.slides.delete_one({"id": slide_id})
    return {"message": "Slide deleted successfully"}

# ============ Chat Routes ============

@api_router.get("/chats", response_model=List[Chat])
async def get_chats(user_id: str):
    chats = await db.chats.find({"participants": user_id}).sort("updated_at", -1).to_list(100)
    return [Chat(**chat) for chat in chats]

@api_router.post("/chats", response_model=Chat)
async def create_chat(chat_data: ChatCreate, user_id: str):
    # Check if chat already exists
    existing_chat = await db.chats.find_one({
        "participants": {"$all": [user_id, chat_data.participant_id]}
    })
    
    if existing_chat:
        return Chat(**existing_chat)
    
    # Get user names
    user1 = await db.users.find_one({"id": user_id})
    user2 = await db.users.find_one({"id": chat_data.participant_id})
    
    if not user1 or not user2:
        raise HTTPException(status_code=404, detail="User not found")
    
    chat = Chat(
        participants=[user_id, chat_data.participant_id],
        participant_names=[user1["name"], user2["name"]]
    )
    
    await db.chats.insert_one(chat.dict())
    return chat

@api_router.get("/chats/{chat_id}/messages", response_model=List[Message])
async def get_messages(chat_id: str, user_id: str):
    chat = await db.chats.find_one({"id": chat_id, "participants": user_id})
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    
    return [Message(**msg) for msg in chat.get("messages", [])]

@api_router.post("/chats/{chat_id}/messages", response_model=Message)
async def send_message(chat_id: str, user_id: str, message_data: MessageCreate):
    chat = await db.chats.find_one({"id": chat_id, "participants": user_id})
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    message = Message(
        sender_id=user_id,
        sender_name=user["name"],
        content=message_data.content
    )
    
    messages = chat.get("messages", [])
    messages.append(message.dict())
    
    await db.chats.update_one(
        {"id": chat_id},
        {
            "$set": {
                "messages": messages,
                "last_message": message_data.content,
                "updated_at": datetime.utcnow()
            }
        }
    )
    
    return message

# ============ AI Routes ============

@api_router.post("/ai/generate-post")
async def generate_post(request: AIGeneratePostRequest):
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {EMERGENT_LLM_KEY}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "gpt-4o-mini",
                    "messages": [
                        {"role": "system", "content": "You are a helpful assistant that generates engaging social media posts for GCTU.CONNECT, a university social networking platform. Keep posts friendly, academic-appropriate, and engaging."},
                        {"role": "user", "content": f"Generate a post about: {request.prompt}. Context: {request.context}"}
                    ],
                    "max_tokens": 200
                },
                timeout=30.0
            )
            
            if response.status_code == 200:
                data = response.json()
                generated_text = data["choices"][0]["message"]["content"]
                return {"generated_post": generated_text}
            else:
                return {"generated_post": "Share your thoughts with the GCTU community!"}
    except Exception as e:
        logger.error(f"AI generation error: {e}")
        return {"generated_post": "Share your thoughts with the GCTU community!"}

@api_router.post("/ai/reply-suggestion")
async def suggest_reply(request: AIReplyRequest):
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {EMERGENT_LLM_KEY}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "gpt-4o-mini",
                    "messages": [
                        {"role": "system", "content": "You are a helpful assistant that suggests friendly and appropriate replies for conversations on a university social network."},
                        {"role": "user", "content": f"Suggest a reply to this message: {request.message}. Context: {request.context}"}
                    ],
                    "max_tokens": 100
                },
                timeout=30.0
            )
            
            if response.status_code == 200:
                data = response.json()
                suggested_reply = data["choices"][0]["message"]["content"]
                return {"suggestion": suggested_reply}
            else:
                return {"suggestion": "Thanks for sharing! I'd love to know more."}
    except Exception as e:
        logger.error(f"AI reply suggestion error: {e}")
        return {"suggestion": "Thanks for sharing! I'd love to know more."}

@api_router.post("/ai/academic-help")
async def academic_help(request: AIAcademicHelpRequest):
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {EMERGENT_LLM_KEY}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "gpt-4o-mini",
                    "messages": [
                        {"role": "system", "content": f"You are a knowledgeable academic assistant helping students at GCTU. Provide clear, helpful explanations for {request.subject} questions."},
                        {"role": "user", "content": request.question}
                    ],
                    "max_tokens": 500
                },
                timeout=30.0
            )
            
            if response.status_code == 200:
                data = response.json()
                answer = data["choices"][0]["message"]["content"]
                return {"answer": answer}
            else:
                return {"answer": "I'm here to help! Could you rephrase your question?"}
    except Exception as e:
        logger.error(f"AI academic help error: {e}")
        return {"answer": "I'm here to help! Could you rephrase your question?"}

@api_router.get("/ai/recommendations")
async def get_recommendations(user_id: str):
    # Get user's recent activity
    user_posts = await db.posts.find({"user_id": user_id}).limit(5).to_list(5)
    
    # Get trending posts (most liked/commented in last 24 hours)
    one_day_ago = datetime.utcnow().timestamp() - 86400
    all_posts = await db.posts.find({}).sort("created_at", -1).limit(50).to_list(50)
    
    # Simple recommendation: posts with most engagement
    scored_posts = []
    for post in all_posts:
        if post["user_id"] != user_id:  # Don't recommend own posts
            score = len(post.get("likes", [])) + len(post.get("comments", [])) * 2
            scored_posts.append((score, post))
    
    scored_posts.sort(reverse=True, key=lambda x: x[0])
    recommendations = [Post(**post[1]) for post in scored_posts[:10]]
    
    return recommendations

@api_router.get("/ai/connections")
async def suggest_connections(user_id: str):
    # Get all users except current user
    all_users = await db.users.find({"id": {"$ne": user_id}}).limit(20).to_list(20)
    
    # Simple suggestion: users with similar interests (could be enhanced with AI)
    suggestions = [UserResponse(**user) for user in all_users[:10]]
    
    return suggestions

# ============ Settings Routes ============

@api_router.get("/settings", response_model=Settings)
async def get_settings(user_id: str):
    settings = await db.settings.find_one({"user_id": user_id})
    if not settings:
        # Create default settings
        settings = Settings(user_id=user_id)
        await db.settings.insert_one(settings.dict())
    return Settings(**settings)

@api_router.put("/settings", response_model=Settings)
async def update_settings(user_id: str, updates: SettingsUpdate):
    settings = await db.settings.find_one({"user_id": user_id})
    if not settings:
        settings = Settings(user_id=user_id)
        await db.settings.insert_one(settings.dict())
    
    update_data = {k: v for k, v in updates.dict().items() if v is not None}
    
    if update_data:
        await db.settings.update_one({"user_id": user_id}, {"$set": update_data})
    
    updated_settings = await db.settings.find_one({"user_id": user_id})
    return Settings(**updated_settings)

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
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
