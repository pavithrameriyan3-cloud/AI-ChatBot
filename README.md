# CodeMind — AI Assistant

A modern, web-based AI assistant specializing in code analysis, debugging, and general assistance. Built with a clean, dark interface and powered by OpenRouter's AI models.

![CodeMind Interface](https://via.placeholder.com/800x400/0c0e14/4f8ef7?text=CodeMind+AI+Assistant)

## Features

### 🤖 AI-Powered Assistance
- **Code Analysis**: Debug, review, and optimize code
- **Explanations**: Get clear explanations of programming concepts
- **Code Generation**: Write new code or refactor existing code
- **Security Analysis**: Identify potential security vulnerabilities
- **General Q&A**: Ask anything - from technical questions to casual conversation

### 📁 File Support
- **Multi-format Support**: Upload and analyze code files (.js, .ts, .py, .html, .css, .java, .cpp, .c, .cs, .php, .rb, .go, .rs, .sql, .sh, .yaml, .yml, .xml, .md, .txt, .json)
- **Image Attachments**: Share screenshots and diagrams
- **File Previews**: See file names, sizes, and types before sending
- **Context-Aware**: AI considers attached files when responding

### 💬 Chat Management
- **Persistent Sessions**: Chat history saved locally in your browser
- **Multiple Conversations**: Create and manage separate chat sessions
- **Session Titles**: Auto-generated titles based on first message
- **Delete Sessions**: Clean up old conversations

### 🎨 Modern Interface
- **Dark Theme**: Easy on the eyes with carefully chosen colors
- **Responsive Design**: Works on desktop and mobile devices
- **Smooth Animations**: Polished user experience
- **Copy Responses**: One-click copying of AI responses
- **Markdown Support**: Formatted code blocks and text

## Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- An OpenRouter API key (free to obtain)

### Installation
1. **Clone or Download** this repository
2. **Open** `index.html` in your web browser
3. **Get API Key**: Visit [openrouter.ai/keys](https://openrouter.ai/keys) to get your free API key
4. **Enter Key**: Paste your API key when prompted
5. **Start Chatting!**

### Usage
1. **First Time**: Enter your OpenRouter API key
2. **New Chat**: Click "New Chat" to start a conversation
3. **Attach Files**: Use the paperclip icon to attach code files or images
4. **Send Messages**: Type your question or paste code, then press Enter or click Send
5. **Copy Responses**: Click the "Copy" button on any AI response
6. **Manage Chats**: View chat history in the sidebar, delete old conversations

## API Configuration

CodeMind uses OpenRouter to access AI models. The current configuration:
- **Model**: `stepfun/step-3.5-flash:free`
- **Provider**: StepFun (free tier)
- **API Endpoint**: `https://openrouter.ai/api/v1/chat/completions`

### Changing Models
To use a different model, modify the `model` parameter in `script.js`:
```javascript
model: 'your-preferred-model-here'
```

Available models can be found at [openrouter.ai/models](https://openrouter.ai/models).

## File Structure

```
AI-AISSTANT/
├── index.html      # Main HTML structure and inline CSS
├── script.js       # JavaScript functionality
├── style.css       # Additional styling
└── README.md       # This file
```

## Browser Storage

CodeMind stores data locally in your browser:
- **API Key**: Saved securely in localStorage
- **Chat Sessions**: All conversations and messages stored locally
- **Settings**: No external data collection

Your data never leaves your browser except for API calls to OpenRouter.

## Privacy & Security

- 🔒 **Local Storage**: All chat data stays on your device
- 🔑 **API Key Security**: Key stored locally, sent only to OpenRouter
- 🚫 **No Tracking**: No analytics or data collection
- ✅ **Open Source**: Code is transparent and auditable

## Customization

### Styling
Modify `style.css` or the inline styles in `index.html` to customize the appearance:
- Color scheme via CSS custom properties
- Layout and spacing
- Animations and transitions

### Functionality
Extend `script.js` to add features:
- Additional file type support
- Custom AI prompts
- Export/import chat sessions
- Theme switching

## Troubleshooting

### Common Issues

**"API Key Required"**
- Ensure you've entered a valid OpenRouter API key
- Check that the key starts with `sk-or-v1-`

**"Network Error"**
- Verify internet connection
- Check OpenRouter service status
- Try refreshing the page

**"File Upload Issues"**
- Ensure file size is under limits (typically 10MB)
- Check supported file types
- Try refreshing the page

**"Chat Not Loading"**
- Clear browser cache and localStorage
- Try a different browser
- Check browser console for errors

### Getting Help
- Check browser developer console (F12) for error messages
- Verify API key format and validity
- Test with a simple text message first

## Contributing

This is a personal project, but feel free to:
- Report bugs or issues
- Suggest improvements
- Fork and modify for your own use

## License

This project is open source. Feel free to use, modify, and distribute.

## Acknowledgments

- **OpenRouter**: For providing access to multiple AI models
- **StepFun**: For the free AI model used
- **Web Technologies**: HTML5, CSS3, JavaScript ES6+

---

**Built with ❤️ for developers, by developers.**