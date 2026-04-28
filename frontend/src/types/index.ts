export type LLMProvider = 'groq' | 'openai' | 'gemini'

export type AgentName = 'planner' | 'researcher' | 'reasoner' | 'generator'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  isStreaming?: boolean
  agentPath?: AgentName[]
  sources?: string[]
  plan?: string
  toolUsed?: string
  timestamp: number
}

export interface ChatSession {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: number
}

export interface StreamTokenEvent {
  type: 'token'
  content: string
}

export interface StreamDoneEvent {
  type: 'done'
  session_id: string
  agent_path: AgentName[]
  sources: string[]
  plan: string
  tool_used?: string
}

export type StreamEvent = StreamTokenEvent | StreamDoneEvent

export interface ChatRequest {
  query: string
  session_id?: string
  provider: LLMProvider
  model?: string
  stream?: boolean
}

export interface UploadResponse {
  filename: string
  chunks_indexed: number
  message: string
}

export interface HealthResponse {
  status: string
  version: string
  services: Record<string, string>
}

export interface AuthUser {
  id: string
  name: string
  email: string
  created_at: number
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: AuthUser
}

export interface SignupPayload {
  name: string
  email: string
  password: string
}

export interface LoginPayload {
  email: string
  password: string
}
