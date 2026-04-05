# ERP Project - Development Setup Instructions

To ensure everyone works in the same environment, please follow these steps:

## 1. Install the Following

| Tool    | Version | Download Link                          |
|---------|---------|--------------------------------------|
| Python  | 3.10.x  | https://www.python.org/downloads/    |
| Node.js | 18.x    | https://nodejs.org/en/download       |
| Git     | Latest  | https://git-scm.com/downloads        |

## 2. VS Code Setup (Recommended)

Install Visual Studio Code and add these extensions:

**For Backend (Django):**

- Python  
- Django Snippets  
- Pylance  
- Prettier  
- GitLens  

**For Frontend (React):**

- ES7+ React/Redux Snippets  
- Prettier  
- ESLint  
- GitLens  

## 3. Setup Project (Once Repo is Cloned)

```bash
git clone <your-repo-url>
cd <project-folder>

# Set up Python environment
python -m venv env
source env/bin/activate   # On Windows: env\Scripts\activate
pip install -r requirements.txt

# Set up frontend dependencies
cd frontend
npm install
cd ..

# Run servers
# Backend
cd backend
python manage.py runserver

# Frontend (open a new terminal)
cd frontend
Npm run dev
