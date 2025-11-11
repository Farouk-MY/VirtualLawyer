from gtts import gTTS
import os
from pathlib import Path
import hashlib


class TextToSpeechService:
    """Text-to-Speech service using Google TTS (Free)"""

    def __init__(self):
        self.audio_dir = Path("./temp_audio")
        self.audio_dir.mkdir(exist_ok=True)

    def text_to_speech(self, text: str, language: str = "ar") -> str:
        """
        Convert text to speech and return audio file path

        Args:
            text: Text to convert
            language: Language code (ar, en, fr)

        Returns:
            Path to generated audio file
        """
        # Map language codes
        lang_map = {
            "ar": "ar",
            "en": "en",
            "fr": "fr"
        }

        tts_lang = lang_map.get(language, "ar")

        # Create unique filename based on text hash
        text_hash = hashlib.md5(text.encode()).hexdigest()
        audio_file = self.audio_dir / f"{text_hash}_{tts_lang}.mp3"

        # Return existing file if already generated
        if audio_file.exists():
            return str(audio_file)

        try:
            # Generate speech
            tts = gTTS(text=text, lang=tts_lang, slow=False)
            tts.save(str(audio_file))
            return str(audio_file)
        except Exception as e:
            print(f"TTS Error: {e}")
            return None

    def cleanup_old_files(self, max_files: int = 100):
        """Clean up old audio files"""
        files = sorted(self.audio_dir.glob("*.mp3"), key=os.path.getmtime)
        if len(files) > max_files:
            for old_file in files[:-max_files]:
                old_file.unlink()