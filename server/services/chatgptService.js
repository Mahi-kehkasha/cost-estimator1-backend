import OpenAI from 'openai';

let openaiClient = null;

function getOpenAIClient() {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not set in environment variables');
    }
    openaiClient = new OpenAI({
      apiKey: apiKey,
    });
  }
  return openaiClient;
}

export async function callChatGPT(inputJson) {
  try {
    const client = getOpenAIClient();
    
    if (!inputJson || typeof inputJson !== 'object') {
      throw new Error('Input for ChatGPT must be a valid object');
    }

    // Convert inputJson to a chat completion request
    const messages = [
      {
        role: 'user',
        content: JSON.stringify(inputJson)
      }
    ];

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: messages,
      temperature: 0.7,
      max_tokens: 2000
    });

    // Extract and return the response content
    const responseContent = response.choices[0].message.content;
    
    try {
      // Try to parse as JSON if the response is JSON
      return JSON.parse(responseContent);
    } catch (e) {
      // If not JSON, return as string
      return { result: responseContent };
    }

  } catch (error) {
    console.error('ChatGPT API Error:', error.message);
    if (error.status === 401) {
      throw new Error('Invalid OpenAI API key');
    } else if (error.status === 429) {
      throw new Error('OpenAI API rate limit exceeded');
    } else if (error.status === 500) {
      throw new Error('OpenAI API server error');
    } else {
      throw new Error(`ChatGPT API call failed: ${error.message}`);
    }
  }
}
