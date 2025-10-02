# Chat with LLM Feature

## คำอธิบาย

ฟีเจอร์แชทกับ LLM เป็นระบบที่ช่วยให้ผู้ใช้สามารถสนทนากับปัญญาประดิษฐ์เพื่อวิเคราะห์และสรุปเนื้อหาจากไฟล์เสียงที่อัปโหลดไว้ได้ ผู้ใช้สามารถสื่อสารกับ AI ผ่านข้อความหรือเสียง และได้รับคำตอบที่มีความเกี่ยวข้องกับเนื้อหาในแต่ละ record

ฟีเจอร์นี้ใช้ OpenAI API สำหรับ:
1. **LLM (GPT)** - สำหรับการสนทนาและวิเคราะห์เนื้อหา
2. **Speech-to-Text (Whisper)** - สำหรับแปลงเสียงเป็นข้อความในการสนทนา

## Technical Flow & Architecture

### 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js 15 + React 19)             │
├─────────────────────────────────────────────────────────────────┤
│  Record Detail Page (/record/[id])                             │
│  ├─ ContentTabs Component                                       │
│     ├─ Tab 1: RecordContentCard (existing content)             │
│     └─ Tab 2: ChatSection (new chat interface)                 │
│        ├─ Initial Summary & Suggested Questions                │
│        ├─ MessageBubble Components (chat history)              │
│        ├─ ChatInput Component (text + voice input)             │
│        └─ ChatLoadingStates Components                         │
└─────────────────────────────────────────────────────────────────┘
                              ↕️ HTTP Requests
┌─────────────────────────────────────────────────────────────────┐
│                       API ROUTES (Server-side)                  │
├─────────────────────────────────────────────────────────────────┤
│  /api/chat/send      - Send messages to OpenAI                 │
│  /api/chat/summary   - Generate summary & questions            │
└─────────────────────────────────────────────────────────────────┘
                              ↕️ API Calls
┌─────────────────────────────────────────────────────────────────┐
│                     EXTERNAL SERVICES                          │
├─────────────────────────────────────────────────────────────────┤
│  OpenAI API          - GPT-4o-mini for chat responses          │
│  Supabase            - Database for chat history               │
└─────────────────────────────────────────────────────────────────┘
```

### 🔄 Data Flow

#### 1. เริ่มต้นการสนทนา (Chat Initialization)
```
User clicks "สนทนากับ AI" tab
         ↓
ContentTabs renders ChatSection
         ↓
ChatSection loads with transcript context
         ↓
useChat hook calls useInitialSummary()
         ↓
generateInitialSummaryAndQuestions() API call
         ↓
POST /api/chat/summary { transcript }
         ↓
OpenAI API generates summary + questions
         ↓
UI shows summary + clickable question buttons
```

#### 2. การส่งข้อความ (Message Sending)
```
User types message or clicks suggested question
         ↓
ChatInput validates input
         ↓
useChatMessages hook calls sendMessage()
         ↓
1. Save user message to Supabase
2. Call sendChatMessage() API
         ↓
POST /api/chat/send {
  messages: [...chatHistory, userMessage],
  recordContext: transcript
}
         ↓
OpenAI API generates response with context
         ↓
3. Save AI response to Supabase  
4. Update UI with new messages
```

#### 3. การจัดการ State (State Management)
```
useChat (combined hook)
├─ useChatMessages()     - TanStack Query for messages
├─ useChatSession()      - Session management
├─ useInitialSummary()   - Summary & questions
├─ useSuggestedQuestion() - Handle question clicks
├─ useChatState()        - UI state (composing, etc.)
├─ useVoiceInput()       - Voice recording state
└─ useChatNotifications() - Error/success messages
```

### 🛡️ Security & Performance

#### Security Architecture
```
Frontend (Client-side)
├─ No direct OpenAI API key access
├─ Calls secure API routes only  
└─ Supabase RLS policies enforce data access

API Routes (Server-side)  
├─ OpenAI API key in environment variables
├─ Input validation & sanitization
└─ Rate limiting & error handling

Database (Supabase)
├─ Row Level Security (RLS) enabled
├─ Foreign key constraints
└─ Indexed queries for performance
```

#### Performance Optimizations
```
React Query (TanStack Query)
├─ Caching chat history (5 min stale time)
├─ Optimistic updates for messages
└─ Background refetching

Component Optimizations  
├─ React.memo() for MessageBubble
├─ useCallback() for event handlers
└─ Lazy loading for chat history

Database Optimizations
├─ Indexes on record_id, timestamp
├─ Full-text search on chat content
└─ Pagination for long conversations
```

### 📱 User Experience Flow

#### Complete Chat Experience
```
1. User enters Record Detail page
   └─ Sees existing content in "เนื้อหา" tab

2. User clicks "สนทนากับ AI" tab  
   ├─ Loading: Shows summary generation skeleton
   ├─ Success: Shows transcript summary + 3-5 suggested questions
   └─ Error: Shows fallback questions

3. User interaction options:
   ├─ Click suggested question → Auto-sends to AI
   ├─ Type custom message → Manual send
   ├─ Use voice input → Record → Convert to text
   └─ Clear history → Confirm → Reset conversation

4. AI Response Process:
   ├─ Shows typing indicator "AI กำลังคิด..."
   ├─ Streams or shows complete response  
   ├─ Displays response with metadata (tokens, time)
   └─ Auto-scrolls to latest message

5. Conversation Management:
   ├─ All messages saved to database
   ├─ Chat history persists across sessions
   ├─ Context from transcript included in all AI responses
   └─ Session metadata tracks token usage
```

### 🔧 Technical Implementation

#### Key Technologies Used
- **Frontend**: Next.js 15, React 19, TypeScript, Material-UI v7
- **State Management**: TanStack Query v5, Zustand (ready)
- **Styling**: TailwindCSS + Material-UI + Emotion
- **Database**: Supabase (PostgreSQL + RLS)
- **AI**: OpenAI GPT-4o-mini + Whisper (ready)
- **Build**: Bun (package manager + bundler)

#### File Structure
```
src/
├── app/
│   ├── api/chat/
│   │   ├── send/route.ts      # Chat API endpoint
│   │   └── summary/route.ts   # Summary API endpoint
│   └── record/[id]/components/
│       ├── ContentTabs.tsx    # Tab navigation
│       ├── ChatSection.tsx    # Main chat interface  
│       ├── MessageBubble.tsx  # Individual messages
│       ├── ChatInput.tsx      # Message input field
│       ├── SuggestedQuestions.tsx # Question buttons
│       └── ChatLoadingStates.tsx  # Loading UI
├── api/
│   └── chat.ts               # Client-side API functions
├── hooks/
│   └── useChat.ts            # Combined chat hooks
├── services/
│   └── openai.ts             # OpenAI utilities
├── types/
│   ├── chat.ts               # Chat type definitions
│   └── database.ts           # Database schema types
└── lib/
    └── openai.ts             # OpenAI client (server-only)
```

### 🚀 Production Ready Features

✅ **Implemented & Working:**
- Secure API key management (server-side only)
- Real-time chat interface with typing indicators  
- Message persistence with Supabase
- Context-aware AI responses using transcript
- Responsive design (mobile + desktop)
- Error handling & user feedback
- TypeScript type safety throughout
- Performance optimized with React Query

🔄 **Optional Enhancements:**
- Whisper API integration for voice-to-text
- Text-to-speech for AI responses  
- Advanced voice features (noise reduction)
- Message search & export functionality
- Multi-session management per record

## Function

### Core Functions

#### `generateInitialSummaryAndQuestions(transcript: string)`
- ส่ง transcript ไปให้ GPT สรุปเนื้อหาและแนะนำคำถาม
- สร้าง prompt สำหรับการสรุปและแนะนำคำถาม 3-5 ข้อ
- ส่งคืนบทสรุปและรายการคำถามแนะนำ
- ใช้เมื่อเปิดหน้า chat ครั้งแรก

#### `sendChatMessage(recordId: string, message: string, context?: string)`
- ส่งข้อความไปยัง OpenAI API พร้อมกับบริบทจาก record
- รวมประวัติการสนทนาที่ผ่านมา (chat history)
- จัดการ streaming response (หากต้องการ)
- ส่งคืนคำตอบจาก AI

#### `processSuggestedQuestion(recordId: string, selectedQuestion: string)`
- ประมวลผลคำถามที่ผู้ใช้เลือกจาก suggestions
- ส่งคำถามไปยัง OpenAI API พร้อมบริบท
- ส่งคืนคำตอบและบันทึกลงประวัติการสนทนา

#### `getChatHistory(recordId: string)`
- ดึงประวัติการสนทนาจากฐานข้อมูล
- เรียงลำดับตามเวลาที่สนทนา
- ส่งคืนรายการข้อความทั้งหมดในเซสชัน

#### `saveChatMessage(recordId: string, messageData: ChatMessage)`
- บันทึกข้อความสนทนาลงฐานข้อมูล
- เก็บทั้งข้อความจากผู้ใช้และคำตอบจาก AI
- เพิ่ม timestamp และ metadata

#### `clearChatHistory(recordId: string)`
- ลบประวัติการสนทนาทั้งหมดของ record
- แสดง confirmation dialog ก่อนลบ
- อัปเดต UI ให้กลับเป็นสถานะเริ่มต้น

### Helper Functions

#### `formatChatMessage(message: ChatMessage)`
- จัดรูปแบบข้อความสำหรับแสดงผล
- แปลง timestamp เป็นรูปแบบที่อ่านได้
- จัดการ styling สำหรับ user/assistant messages

#### `generateChatPrompt(recordContent: string, chatHistory: ChatMessage[], userQuestion: string)`
- สร้าง prompt สำหรับส่งไปยัง OpenAI API
- รวมบริบทจาก record transcript
- รวมประวัติการสนทนาที่ผ่านมา
- จัดรูปแบบให้เหมาะสำหรับ Thai language context

#### `validateChatInput(input: string)`
- ตรวจสอบความถูกต้องของข้อความ
- จำกัดความยาวข้อความ
- กรองคำหยาบหรือเนื้อหาที่ไม่เหมาะสม
- ส่งคืน validation result

#### `estimateTokenUsage(prompt: string, history: ChatMessage[])`
- ประมาณจำนวน token ที่จะใช้
- ช่วยในการจัดการ cost และ rate limiting
- แจ้งเตือนหาก token usage เกินขีดจำกัด

### Question Suggestion Functions

#### `generateQuestionSuggestions(transcript: string, context?: string)`
- สร้างคำถามแนะนำจากเนื้อหา transcript
- วิเคราะห์เนื้อหาและสร้างคำถามที่น่าสนใจ
- ส่งคืนรายการคำถาม 3-5 ข้อพร้อม category
- ใช้ AI ในการสร้างคำถามที่เหมาะสม

#### `formatSuggestedQuestions(questions: string[])`
- จัดรูปแบบคำถามแนะนำสำหรับแสดงผล
- แยกประเภทคำถาม (สรุป, วิเคราะห์, ขยายความ)
- ส่งคืน formatted questions พร้อม UI metadata

### State Management Functions

#### `useChatState(recordId: string)`
- จัดการ state ของการสนทนาสำหรับ record
- เก็บสถานะ: idle, sending, receiving, error
- จัดการ chat history และ current message

#### `useQuestionSuggestionState()`
- จัดการ state ของคำถามแนะนำ
- เก็บรายการคำถามแนะนำและสถานะการโหลด
- จัดการการเลือกคำถามและส่งต่อไป API

#### `useChatNotifications()`
- จัดการ notifications สำหรับ chat feature
- แสดงข้อความ error, success, หรือ warning
- จัดการ loading states และ progress indicators

### API Integration Functions

#### `openAIChatAPI(messages: ChatMessage[], systemPrompt: string)`
- เรียก OpenAI Chat Completions API
- จัดการ API key และ authentication
- รองรับ streaming และ non-streaming responses
- จัดการ error handling และ rate limiting

#### `generateSummaryAndQuestionsAPI(transcript: string)`
- เรียก OpenAI API เพื่อสร้างบทสรุปและคำถามแนะนำ
- ใช้ prompt พิเศษสำหรับการสรุปและแนะนำคำถาม
- ส่งคืนทั้งบทสรุปและรายการคำถามแนะนำ
- จัดการ error และ fallback responses

#### `saveChatToDB(chatData: ChatMessage)`
- บันทึกข้อมูลการสนทนาลงฐานข้อมูล
- เก็บข้อมูล: record_id, message, role, timestamp, metadata
- จัดการ database transactions

## Data Schema

### Chat Message Schema

```typescript
export interface ChatMessage {
  id: string
  record_id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  
  // Question suggestion metadata
  is_suggested_question?: boolean
  question_category?: 'summary' | 'analysis' | 'details' | 'related'
  suggestion_order?: number
  
  // AI response metadata
  model_used?: string
  token_usage?: number
  response_time?: number
  
  // Processing status
  status: 'sending' | 'sent' | 'received' | 'error'
  error_message?: string
}
```

### Chat Session Schema

```typescript
export interface ChatSession {
  id: string
  record_id: string
  started_at: Date
  last_activity: Date
  message_count: number
  total_tokens_used: number
  
  // Session metadata
  context_summary?: string
  session_title?: string
  is_active: boolean
}
```

### Database Table Schema

```sql
-- Chat Messages Table
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    record_id UUID NOT NULL REFERENCES records(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    
    -- Question suggestion metadata
    is_suggested_question BOOLEAN DEFAULT FALSE,
    question_category TEXT CHECK (question_category IN ('summary', 'analysis', 'details', 'related')),
    suggestion_order INTEGER,
    
    -- AI response metadata
    model_used TEXT,
    token_usage INTEGER,
    response_time INTEGER,
    
    -- Processing status
    status TEXT DEFAULT 'sent' CHECK (status IN ('sending', 'sent', 'received', 'error')),
    error_message TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat Sessions Table
CREATE TABLE chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    record_id UUID NOT NULL REFERENCES records(id) ON DELETE CASCADE,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    last_activity TIMESTAMPTZ DEFAULT NOW(),
    message_count INTEGER DEFAULT 0,
    total_tokens_used INTEGER DEFAULT 0,
    
    -- Session metadata
    context_summary TEXT,
    session_title TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_chat_messages_record_id ON chat_messages(record_id);
CREATE INDEX idx_chat_messages_timestamp ON chat_messages(timestamp);
CREATE INDEX idx_chat_sessions_record_id ON chat_sessions(record_id);
CREATE INDEX idx_chat_sessions_active ON chat_sessions(record_id, is_active);

-- Full-text search for chat content
CREATE INDEX idx_chat_messages_content ON chat_messages USING gin(to_tsvector('english', content));
```

### TypeScript Type Definitions

```typescript
export type ChatRole = 'user' | 'assistant'
export type ChatStatus = 'sending' | 'sent' | 'received' | 'error'

export interface CreateChatMessageData {
  record_id: string
  role: ChatRole
  content: string
  is_suggested_question?: boolean
  question_category?: 'summary' | 'analysis' | 'details' | 'related'
  suggestion_order?: number
}

export interface InitialSummaryResponse {
  summary: string
  suggested_questions: SuggestedQuestion[]
}

export interface SuggestedQuestion {
  question: string
  category: 'summary' | 'analysis' | 'details' | 'related'
  order: number
}

export interface ChatAPIRequest {
  messages: ChatMessage[]
  record_context: string
  model?: string
  max_tokens?: number
  temperature?: number
}

export interface ChatAPIResponse {
  content: string
  model_used: string
  token_usage: number
  response_time: number
  finish_reason: string
}

export interface QuestionSuggestion {
  question: string
  category: 'summary' | 'analysis' | 'details' | 'related'
  order: number
  icon?: string
  description?: string
}
```

## UI/UX Design Guidelines

### Chat Interface Layout
- **แท็บหรือ Section ใหม่** ใน Record Detail page ชื่อ "สนทนากับ AI"
- **Chat Container** ที่มีขนาดสูงประมาณ 400-500px
- **Message Area** แสดงประวัติการสนทนาแบบ scrollable
- **Input Area** ที่มีทั้งช่องพิมพ์และปุ่มไมค์

### Message Bubble Design
- **User Messages**: จัดชิดขวา สีพื้นหลังอ่อน
- **AI Messages**: จัดชิดซ้าย สีพื้นหลังขาว
- **แสดง timestamp** เมื่อ hover หรือคลิก
- **แสดงสถานะ** กำลังส่ง/ส่งแล้ว/ข้อผิดพลาด

### Question Suggestions UI
- **Suggestion Buttons** แสดงคำถามแนะนำเป็นปุ่มที่คลิกได้
- **Category Icons** แสดงประเภทของคำถาม (สรุป, วิเคราะห์, รายละเอียด)
- **Hover Effects** แสดง preview ของคำตอบที่คาดว่าจะได้
- **Quick Select** สามารถเลือกคำถามได้ง่ายด้วยการคลิกเดียว

### Loading States
- **Typing Indicator** สำหรับ AI responses
- **Summary Loading** สำหรับการสร้างบทสรุปและคำถามแนะนำ
- **Skeleton Messages** ระหว่างโหลดประวัติ
- **Question Generation Loading** ระหว่างสร้างคำถามแนะนำ

### Error Handling
- **Retry Button** สำหรับข้อความที่ส่งล้มเหลว
- **Error Messages** ที่ชัดเจนและเป็นภาษาไทย
- **Network Error Detection** และการแสดงผลที่เหมาะสม