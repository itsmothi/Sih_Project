# 🚀 Quick Setup Guide (For Windows & macOS)

Follow these simple steps when cloning the project for the first time.

---

### Step 1: Clone the Repository
```bash
git clone <your-repository-url>
cd sihproject
```

---

### Step 2: Set Up Backend (Python)

1. Open terminal in the `backend` directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   * **On Windows (PowerShell / CMD):**
     ```cmd
     python -m venv venv
     venv\Scripts\activate
     ```
   * **On macOS / Linux:**
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```
3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the Backend API server:
   ```bash
   uvicorn main:app --reload --host 127.0.0.1 --port 8000
   ```

---

### Step 3: Set Up Frontend (React + Vite)

1. Open a **new terminal window** in the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install Node packages:
   ```bash
   npm install
   ```
3. Start the Frontend development server:
   ```bash
   npm run dev
   ```

---

🎉 Your browser will automatically open or visit `http://localhost:5173`.
