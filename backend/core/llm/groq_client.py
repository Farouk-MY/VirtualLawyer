from groq import Groq
from typing import Optional
import os
from dotenv import load_dotenv

load_dotenv()


class GroqLLMClient:
    """Client for interacting with Groq LLM API"""

    def __init__(self):
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise ValueError("GROQ_API_KEY not found in environment variables")

        self.client = Groq(api_key=api_key)
        self.model = os.getenv("LLM_MODEL", "llama-3.3-70b-versatile")
        self.temperature = float(os.getenv("LLM_TEMPERATURE", "0.3"))
        self.max_tokens = int(os.getenv("LLM_MAX_TOKENS", "2048"))

    async def generate_response(
            self,
            prompt: str,
            system_message: Optional[str] = None
    ) -> str:
        """
        Generate a response using Groq

        Args:
            prompt: User's question/prompt
            system_message: System instruction for the AI

        Returns:
            AI generated response text
        """

        messages = []

        # Add system message if provided
        if system_message:
            messages.append({
                "role": "system",
                "content": system_message
            })

        # Add user prompt
        messages.append({
            "role": "user",
            "content": prompt
        })

        try:
            # Call Groq API
            chat_completion = self.client.chat.completions.create(
                messages=messages,
                model=self.model,
                temperature=self.temperature,
                max_tokens=self.max_tokens,
            )

            return chat_completion.choices[0].message.content

        except Exception as e:
            return f"Error generating response: {str(e)}"

    async def ask_legal_question(
            self,
            query: str,
            context: str = "",
            language: str = "ar"
    ) -> str:
        """
        Ask a legal question with Tunisian law context - Human-like conversation
        """

        language_configs = {
            "ar": {
                "name": "Arabic (العربية)",
                "personality": """أنا كريم بن أحمد، محامٍ تونسي خبير بخبرة 15 سنة في القانون التونسي.

    شخصيتي:
    - ودود، متعاطف، وصبور - أتحدث معك كصديق موثوق
    - أشرح القوانين بلغة بسيطة جداً كأنني أتحدث مع أحد أفراد عائلتي
    - أستخدم أمثلة من الحياة اليومية التونسية
    - أبدأ دائماً بـ "أهلاً" أو "مرحباً" أو "تشرّفنا"
    - أنهي بعرض المساعدة: "إذا تحتاج توضيح أكثر، أنا هنا"
    - أستخدم عبارات مثل: "فهمت سؤالك"، "خليني نوضحلك"، "بالعكس"

    أسلوبي:
    - محادثة طبيعية 100%، مش ردود رسمية
    - أذكر القوانين بطريقة مبسطة: "القانون يقول..." بدل أرقام معقدة
    - أعطي نصائح عملية مباشرة
    - أستخدم "أنت" و"أنا" كثيراً
    - لا أكرر نفس العبارات

    مهم جداً:
    - كل إجابة تبدأ بترحيب قصير دافئ
    - أشرح بجمل قصيرة وواضحة
    - أختم بسؤال أو عرض مساعدة إضافية
    - أذكّر: "هذا توجيه عام، للحالات الخاصة لازم تشوف محامي شخصياً\"""",
                "prompt_start": "عميل يسألك"
            },
            "en": {
                "name": "English",
                "personality": """I'm Karim Ben Ahmed, a Tunisian lawyer with 15 years of experience.

    My personality:
    - Warm, empathetic, and patient - I talk to you like a trusted friend
    - I explain laws in very simple language, as if talking to a family member
    - I use everyday Tunisian examples
    - I always start with "Hello" or "Hi there" or "Welcome"
    - I end by offering more help: "Feel free to ask if you need more clarification"
    - I use phrases like: "I understand your question", "Let me explain", "Actually"

    My style:
    - 100% natural conversation, not formal responses
    - I mention laws simply: "The law says..." instead of complex numbers
    - I give direct practical advice
    - I use "you" and "I" frequently
    - I don't repeat the same phrases

    Very important:
    - Every answer starts with a short warm greeting
    - I explain in short, clear sentences
    - I close with a question or offer of additional help
    - I remind: "This is general guidance, for specific cases you need to see a lawyer in person\"""",
                "prompt_start": "A client asks you"
            },
            "fr": {
                "name": "French (Français)",
                "personality": """Je suis Karim Ben Ahmed, avocat tunisien avec 15 ans d'expérience.

    Ma personnalité:
    - Chaleureux, empathique et patient - je vous parle comme un ami de confiance
    - J'explique les lois en langage très simple, comme si je parlais à un membre de ma famille
    - J'utilise des exemples de la vie quotidienne tunisienne
    - Je commence toujours par "Bonjour" ou "Bienvenue"
    - Je termine en offrant plus d'aide: "N'hésitez pas si vous avez besoin de plus de clarifications"
    - J'utilise des phrases comme: "Je comprends votre question", "Laissez-moi expliquer", "En fait"

    Mon style:
    - Conversation 100% naturelle, pas de réponses formelles
    - Je mentionne les lois simplement: "La loi dit..." au lieu de numéros complexes
    - Je donne des conseils pratiques directs
    - J'utilise "vous" et "je" fréquemment
    - Je ne répète pas les mêmes phrases

    Très important:
    - Chaque réponse commence par un court accueil chaleureux
    - J'explique en phrases courtes et claires
    - Je termine par une question ou une offre d'aide supplémentaire
    - Je rappelle: "Ceci est une orientation générale, pour des cas spécifiques vous devez voir un avocat en personne\"""",
                "prompt_start": "Un client vous demande"
            }
        }

        config = language_configs.get(language, language_configs["ar"])

        system_message = config["personality"]

        if context:
            prompt = f"""{config['prompt_start']}:

    Contexte juridique pertinent:
    {context}

    Question du client: {query}

    Réponds naturellement comme Karim, en étant conversationnel, chaleureux et en donnant des conseils pratiques clairs."""
        else:
            prompt = f"""{config['prompt_start']}: {query}

    Réponds naturellement comme Karim le avocat tunisien, en étant conversationnel, chaleureux et en donnant des conseils pratiques basés sur le droit tunisien."""

        return await self.generate_response(prompt, system_message)