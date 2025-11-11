const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface AskQuestionRequest {
    query: string;
    language: 'ar' | 'en' | 'fr';
    session_id?: string;
}

export interface AskQuestionResponse {
    success: boolean;
    conversation_id: number;
    session_id: string;
    query: string;
    response: string;
    language: string;
    model: string;
    response_time: number;
}

export interface FeedbackRequest {
    conversation_id: number;
    rating: number;
    legal_accuracy?: boolean;
    correction?: string;
    comment?: string;
}

export interface Conversation {
    id: number;
    query: string;
    response: string;
    language: string;
    created_at: string;
}

export class LawyerAPI {
    private baseURL: string;

    constructor() {
        this.baseURL = API_URL;
    }

    async askQuestion(request: AskQuestionRequest): Promise<AskQuestionResponse> {
        const response = await fetch(`${this.baseURL}/api/ask`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(request),
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.statusText}`);
        }

        return response.json();
    }

    async submitFeedback(request: FeedbackRequest): Promise<any> {
        const response = await fetch(`${this.baseURL}/api/feedback`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(request),
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.statusText}`);
        }

        return response.json();
    }

    async getHistory(sessionId: string): Promise<Conversation[]> {
        const response = await fetch(`${this.baseURL}/api/history/${sessionId}`);

        if (!response.ok) {
            throw new Error(`API error: ${response.statusText}`);
        }

        const data = await response.json();
        return data.conversations;
    }

    async getStats(): Promise<any> {
        const response = await fetch(`${this.baseURL}/api/stats`);

        if (!response.ok) {
            throw new Error(`API error: ${response.statusText}`);
        }

        return response.json();
    }
}

export const api = new LawyerAPI();