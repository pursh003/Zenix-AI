⚡ Zenix AI
🙋‍♂️ Author
Purshottam M.U [GitHub - https://github.com/pursh003](# ⚡ Zenix AI)

A fast and minimal AI chat application powered by the Grok API key, built with React.

🙏 Credits & Acknowledgements
This project was built by following the tutorial by GreatStack on YouTube.

📺 Tutorial Channel: GreatStack
🎓 Original concept and base code credit goes to the GreatStack team.
I have modified and extended the original project with my own features and improvements.

🚀 Features
💬 Real-time AI chat using Google Gemini API
⚡ Fast and responsive UI
🎨 Clean and minimal design
📱 Mobile-friendly layout
🔄 Chat history within session
🛠️ Custom enhancements beyond the original tutorial
🛠️ Tech Stack
Frontend: React.js
AI API: Grok API
Styling: Tailwind.css
📦 Installation
# Clone the repository
git clone https://github.com/your-username/quickgpt.git

# Navigate to the project folder
cd quickgpt

# Install dependencies
npm install

# Start the development server
npm run dev
🔑 Environment Variables
Create a .env file in the root directory and add:

VITE_GROQ_API_KEY = 
GROQ_TEXT_MODEL=

✏️ My Changes & Improvements
While this project was inspired by a tutorial, I made several enhancements:

✏️ My Changes & Improvements
The following are the key modifications I made beyond the original tutorial:

🤖 1. Switched to Groq API for Text Generation
Replaced the original AI provider with Groq API for significantly faster inference
Using the llama-3.3-70b-versatile model for high-quality, low-latency responses
Configured via environment variable:
  GROQ_TEXT_MODEL=llama-3.3-70b-versatile
  
🎨 2. Integrated Pollinations AI for Image Generation
Added free image generation using the Pollinations AI API (no API key required)
Images are generated on-the-fly from user prompts at 800×800 resolution:
  const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=800&height=800&nologo=true`;
  
🧹 3. Built a Broken Image URL Cleanup Script (cleanup.js)
Wrote a custom MongoDB maintenance script that scans all chat messages for broken image URLs
Automatically validates each ImageKit URL with an HTTP request and removes any that return 400+ errors or are unreachable
Keeps the database clean from dead image links without any manual work

💳 4. Implemented Credit Transaction System (fulfillTransaction.js)
Built an idempotent transaction fulfillment function that safely credits users after a successful payment
Prevents double-crediting by checking isPaid status before processing
Updates both the User credits balance and marks the Transaction as paid in one flow

⚙️ 5. Various Code-Level Improvements
Refactored and cleaned up multiple components across the project
Improved error handling, code structure, and overall project organization


📄 License
This project is open source and available under the MIT License.

🙋‍♂️ Author
Your Name
GitHub · LinkedIn
