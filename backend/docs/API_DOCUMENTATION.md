# API quick reference
Base URL `/api/v1`. Protected endpoints require `Authorization: Bearer <accessToken>`.
Login: `POST /auth/login`.
Create sales agent: `POST /sales-agents` with role ObjectId, fullName, email, password, confirmPassword.
Create lead: `POST /leads` with whatsappNumber and designation.
Lead code preview: `GET /leads/next-code`.
List leads: `GET /leads?page=1&limit=10&search=term`.
Import: `POST /leads/import` multipart `file`.
Report: `POST /reports/filter` JSON filter object.
Export: `POST /reports/export` JSON filter object; returns XLSX.
