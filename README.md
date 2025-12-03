# 🤖 AI-Powered Resume Analyzer

This is a full-stack application that leverages a Retrieval-Augmented Generation (RAG) pipeline to intelligently analyze resumes against job descriptions. It provides a detailed match analysis, a percentage score, and an interactive chat interface to ask specific questions about the documents.

## ✨ Features

-   **📄 Resume & Job Description Upload:** Easily upload a PDF resume and paste a job description to start the analysis.
-   **🧠 AI-Powered Match Analysis:** The backend uses Large Language Models (LLMs) to compare your resume against the job description, providing a score and a qualitative breakdown of how well you match the role.
-   **💬 Interactive Chat:** "Chat with your documents." Ask specific questions (e.g., "How many years of Python experience are listed?") and get context-aware answers.
-   **🚀 Semantic Search:** Powered by a Pinecone vector database, the system understands the *meaning* of your resume content, leading to highly relevant search results.

## ⚙️ How It Works

The application uses a RAG (Retrieval-Augmented Generation) architecture to provide accurate, context-aware information.

1.  **Ingestion:** When a resume is uploaded, the backend parses the text, splits it into smaller chunks using **LangChain.js**, and converts these chunks into vector embeddings using a **Google Generative AI** model.
2.  **Storage:** These embeddings are stored in a **Pinecone** vector database, which allows for efficient semantic search.
3.  **Retrieval:** When a user requests an analysis or asks a question, the system embeds their query and retrieves the most relevant text chunks from the resume stored in Pinecone.
4.  **Generation:** The retrieved chunks (the context) and the user's original query are passed to a **Google Generative AI** model, which generates the final, human-readable answer or analysis.

## 🛠️ Tech Stack

| Frontend                         | Backend                                      |
| -------------------------------- | -------------------------------------------- |
| **React**                        | **Node.js**                                  |
| **Vite**                         | **Express.js**                               |
| **TypeScript**                   | **TypeScript**                               |
| **CSS**                          | **LangChain.js** (`@langchain/google-genai`) |
| `fetch` for API Communication    | **Pinecone** (Vector Database)               |
|                                  | **Google Generative AI** (Embeddings & LLM)  |
|                                  | **Multer** (File Uploads)                    |
|                                  | `pdf-parse` (PDF text extraction)            |

## 🚀 Getting Started

Follow these instructions to get the project running on your local machine.

### Prerequisites

-   Node.js and npm (or your preferred package manager)
-   A Pinecone account (API Key)
-   A Google AI API Key (e.g., for Gemini)

### Backend Setup

1.  **Navigate to the backend directory:**
    ```bash
    cd backend
    ```

2.  **Create an environment file:**
    Create a file named `.env` in the `backend` directory and add the following variables.

    ```env
    # .env
    GOOGLE_API_KEY="YOUR_GOOGLE_API_KEY"
    PINECONE_API_KEY="YOUR_PINECONE_API_KEY"
    EMBEDDING_MODEL="text-embedding-004"
    # Add any other required environment variables for Pinecone (e.g., PINECONE_ENVIRONMENT)
    ```

3.  **Install dependencies:**
    ```bash
    npm install
    ```

4.  **Run the development server:**
    ```bash
    npm run dev 
    ```
    The backend server should now be running, typically on a port like `3001`.

### Frontend Setup

1.  **Navigate to the frontend directory:**
    ```bash
    cd frontend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```
    The frontend React application should now be running, typically on port `5173`. You can open your browser to `http://localhost:5173` to view the application.

## 📡 API Endpoints

The backend exposes the following REST API endpoints:

| Method | Endpoint              | Description                                                                                                   |
| ------ | --------------------- | ------------------------------------------------------------------------------------------------------------- |
| `POST` | `/api/upload/resume`  | Uploads a resume PDF. The server processes and stores it in the vector database.                               |
| `POST` | `/api/upload/jd`      | Submits a job description for analysis.                                                                       |
| `POST` | `/api/analyze`        | Triggers the analysis between the uploaded resume and the job description. Returns a match score and details.   |
| `POST` | `/api/chat`           | Sends a message to the chat endpoint and receives a context-aware response based on the uploaded resume.        |
