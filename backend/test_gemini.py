import os
import sys
from dotenv import load_dotenv

load_dotenv()

key = os.getenv('GEMINI_API_KEY')
print('Key loaded:', bool(key))
print('Key prefix:', key[:15] if key else 'None')

from google import genai

client = genai.Client(api_key=key)

print('Testing basic call...')
try:
    r = client.models.generate_content(
        model='gemini-3.5-flash-lite',
        contents='Say hello in one sentence.'
    )
    print('SUCCESS:', r.text[:200])
except Exception as e:
    print('BASIC CALL FAILED')
    print('Type:', type(e).__name__)
    print('Message:', str(e)[:1000])
    sys.exit(1)

print('Testing structured output...')
from pydantic import BaseModel
from typing import List, Literal

class TestModel(BaseModel):
    summary: str

try:
    r2 = client.models.generate_content(
        model='gemini-3.5-flash-lite',
        contents='Summarise: I need a restaurant website.',
        config={
            'response_mime_type': 'application/json',
            'response_schema': TestModel,
        }
    )
    print('STRUCTURED SUCCESS:', r2.text[:200])
except Exception as e:
    print('STRUCTURED CALL FAILED')
    print('Type:', type(e).__name__)
    print('Message:', str(e)[:1000])
