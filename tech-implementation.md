###  Technical Implementation Plan (MVP Phase)

To rapidly prototype and deliver this application as an MVP, the engineering team will utilize a purely serverless, frontend-driven architecture leveraging the native multimodal capabilities of modern LLMs.

### 1 Tech Stack

* **Frontend Framework:** React.js bootstrapped with Vite for fast, lightweight performance.
* **Styling & UI:** Tailwind CSS and a component library (e.g., shadcn/ui or Material UI) for a professional, split-screen Checker Dashboard.
* **State Management:** React Context API or Zustand (no complex database required for the MVP; session state is managed in-browser).
* **AI & Processing Engine:**  **Google Gemini 1.5 Flash API** . This single multimodal API will act as both the OCR (Optical Character Recognition) tool to read the PDF and the Classification Engine to parse the data into structured JSON.

### 2 System Architecture Flow

1. **Ingestion & UI (Client-Side):** The Underwriter uploads the bank statement PDF and enters the CIBIL score via the React Vite frontend.
2. **Multimodal API Call (Gemini 1.5 Flash):**
   * The React app converts the PDF into a Base64 string/File object.
   * A prompt is sent to the **Gemini 1.5 Flash API** containing the PDF and a strictly formatted "System Instruction".
   * *The Prompt Instruction:* "Act as a financial underwriter. Read this PDF bank statement. Extract all transactions, classify them into [List of Categories], and output strictly in JSON format."
3. **Local Logic & Rule Evaluation (React):**
   * The frontend receives the structured, categorized JSON array of transactions from Gemini.
   * A local JavaScript utility calculates the financial metrics (FOIR, Surplus, Ratios).
   * The frontend applies the Configurable Risk Rule Engine (checking against RED/ORANGE/GREEN thresholds) entirely in the browser.
4. **Report Generation (UI Rendering):** The React components ingest the processed data and render the 7-part Underwriting Report dashboard instantly.

### 3 Data Privacy & Security Guardrails (MVP)

* **Zero-Footprint Architecture:** Because there is no backend database, no user data or PII is permanently stored. The PDF exists only in the browser's memory and is sent transiently over a secure TLS connection to the Gemini API.
* **API Key Security:** For the MVP/assignment, the Gemini API key should be stored securely in an `.env` file (`VITE_GEMINI_API_KEY`) and explicitly excluded from source control.
