# OpenAI Assistant API Demo

A Next.js application demonstrating the integration with OpenAI's Assistant API. This app allows you to create, manage, and chat with custom AI assistants.

## Features

- **Chat Interface**: Interactive chat with AI assistants
- **Assistant Management**: Create, edit, and delete custom assistants
- **Thread Management**: Persistent conversation threads
- **Model Selection**: Choose from different GPT models
- **Custom Instructions**: Set specific behaviors for each assistant

## Prerequisites

- Node.js 18+
- OpenAI API key with access to the Assistant API
- OpenAI account with billing enabled

## Setup

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd gilyprototype
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env.local` file in the root directory:

   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local` and add your OpenAI API key:

   ```env
   OPENAI_API_KEY=your_openai_api_key_here

   # Optional: Set a default assistant ID
   ASSISTANT_ID=your_assistant_id_here
   ```

4. **Run the development server**

   ```bash
   npm run dev
   ```

5. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### Chat Tab

- Start conversations with your AI assistants
- Messages are automatically threaded for context
- Real-time responses with loading indicators

### Manage Assistants Tab

- **Create**: Build new assistants with custom instructions
- **Edit**: Modify existing assistant configurations
- **Delete**: Remove assistants you no longer need
- **Configure**: Set names, descriptions, and model preferences

## API Endpoints

- `POST /api/assistant` - Send messages to assistants
- `GET /api/assistant` - List available assistants
- `GET /api/assistants` - Get assistant details
- `POST /api/assistants` - Create new assistant
- `PUT /api/assistants` - Update existing assistant
- `DELETE /api/assistants` - Delete assistant

## Creating Your First Assistant

1. Go to the "Manage Assistants" tab
2. Click "Create New Assistant"
3. Fill in the required fields:

   - **Name**: A descriptive name for your assistant
   - **Instructions**: Detailed instructions on how the assistant should behave
   - **Model**: Choose from available GPT models
   - **Description**: Optional description for organization

4. Click "Create" to save your assistant

## Example Instructions

Here are some example instructions you can use:

**Code Assistant:**

```
You are a helpful programming assistant. You help users write, debug, and understand code. Always provide clear explanations and examples. When suggesting code, include comments and explain the logic.
```

**Writing Assistant:**

```
You are a professional writing assistant. Help users improve their writing by providing constructive feedback, suggesting improvements, and helping with grammar and style. Be encouraging and specific in your suggestions.
```

**Math Tutor:**

```
You are a patient math tutor. Help students understand mathematical concepts by breaking them down into simple steps. Use examples and encourage questions. Don't just give answers - explain the reasoning.
```

## Environment Variables

| Variable         | Description                 | Required |
| ---------------- | --------------------------- | -------- |
| `OPENAI_API_KEY` | Your OpenAI API key         | Yes      |
| `ASSISTANT_ID`   | Default assistant ID to use | No       |

## Troubleshooting

### Common Issues

1. **"OpenAI API key not found"**

   - Ensure your `.env.local` file exists and contains the correct API key
   - Restart your development server after adding environment variables

2. **"Assistant not found"**

   - Check that your assistant ID is correct
   - Verify the assistant exists in your OpenAI account

3. **"Rate limit exceeded"**

   - Check your OpenAI billing and usage limits
   - Consider upgrading your plan if needed

4. **"Model not available"**
   - Ensure your OpenAI account has access to the selected model
   - Check OpenAI's model availability page

### Getting Help

- Check the [OpenAI API documentation](https://platform.openai.com/docs)
- Review the [Assistant API guide](https://platform.openai.com/docs/assistants)
- Check the browser console for detailed error messages

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Other Platforms

- Ensure environment variables are properly set
- The app requires Node.js 18+ runtime
- API routes are located in `/api` directory

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

For issues related to:

- **This application**: Open an issue in the repository
- **OpenAI API**: Check [OpenAI's support](https://help.openai.com/)
- **Next.js**: Visit [Next.js documentation](https://nextjs.org/docs)
