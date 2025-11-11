import asyncio
from core.llm.groq_client import GroqLLMClient


async def test_groq():
    print("🧪 Testing Groq LLM Client...\n")

    try:
        client = GroqLLMClient()
        print("✅ Groq client initialized successfully!\n")

        # Test 1: Simple English question
        print("📝 Test 1: English Question")
        print("-" * 50)
        response = await client.generate_response(
            "What is Tunisian law?",
            system_message="You are a helpful legal assistant."
        )
        print(f"Response: {response[:300]}...\n")

        # Test 2: Arabic legal question
        print("📝 Test 2: Arabic Legal Question")
        print("-" * 50)
        response = await client.ask_legal_question(
            query="ما هي حقوق العامل في تونس؟",
            language="ar"
        )
        print(f"Response: {response[:300]}...\n")

        # Test 3: French legal question
        print("📝 Test 3: French Legal Question")
        print("-" * 50)
        response = await client.ask_legal_question(
            query="Quels sont les droits du travailleur en Tunisie?",
            language="fr"
        )
        print(f"Response: {response[:300]}...\n")

        print("✅ All tests passed! Groq is working perfectly! 🎉")

    except Exception as e:
        print(f"❌ Error: {str(e)}")
        print("\n💡 Make sure you've added your GROQ_API_KEY to the .env file!")


if __name__ == "__main__":
    asyncio.run(test_groq())