<div align="center">
 
# 🎒 Back2You
 
### University Lost & Found Portal
 
**Report it. Search it. Claim it. Get it Back2You.**
 
 
[🌐 Live Demo](https://back2you-frontend.onrender.com) · [🐞 Report a Bug](../../issues) · [💡 Request a Feature](../../issues)
 
</div>
 
---
 
## 📑 Table of Contents
 
- [📌 Overview](#-overview)
- [🎯 Objectives](#-objectives)
- [✨ Features](#-features)
- [🛠️ Tech Stack](#️-tech-stack)
- [🏗️ System Architecture](#️-system-architecture)
- [🚀 Getting Started](#-getting-started)
- [🌍 Deployment](#-deployment)
- [🔮 Future Enhancements](#-future-enhancements)
- [📄 License](#-license)
 
---
 
## 📌 Overview
 
**Back2You** is a university-based Lost and Found Management System that helps students report lost belongings, share details of found items, and reconnect belongings with their rightful owners.
 
Losing something on campus is stressful, and traditional lost-and-found processes rely on manual communication and physical inquiries. Back2You replaces that with a centralized online platform where students can report items, browse listings, submit ownership claims, and receive notifications about claim updates.
 
The application provides separate **student** and **administrator** experiences, backed by a RESTful API and a MongoDB database.
 
---
 
## 🎯 Objectives
 
- 🏫 Provide a centralized platform for campus lost-and-found activities
- 📝 Let students report lost and found belongings
- 🔍 Make reported items easy to search and browse
- 🧾 Enable ownership claims with details and proof
- 🛡️ Give administrators tools to manage listings and claims
- 🔔 Notify students about important claim updates
- 🗄️ Maintain user information and item records in a database
 
---
 
## ✨ Features
 
### 👨‍🎓 Student Features
 
| Feature | Description |
|---|---|
| 📝 **Registration** | Create an account with student details |
| 🔐 **Secure Login** | Log in with JWT-based authentication |
| 📦 **Browse Items** | View reported lost and found belongings |
| 🔎 **Search & Filter** | Find items by keyword, category, or type |
| ❌ **Report Lost Items** | Submit details of belongings you have lost |
| ✅ **Report Found Items** | Report belongings found on campus |
| 🖼️ **Image Upload** | Attach item photos using Base64 data URLs |
| 📄 **Item Details** | View complete information on any item |
| 🧾 **Submit Claims** | Claim an item with student details and proof |
| 📋 **My Claims** | Track the status of submitted claims |
| 📂 **My Reported Items** | See items you have reported |
| 👤 **Profile Management** | View and update your profile |
| 🔔 **Notifications** | Receive claim decisions and activity updates |
 
### 🛡️ Administrator Features
 
| Feature | Description |
|---|---|
| 🔑 **Admin Login** | Protected authentication for administrators |
| 📊 **Dashboard** | System statistics at a glance |
| 🗂️ **Manage Items** | View and manage all reported items |
| 📑 **Manage Claims** | Review submitted ownership claims |
| ✔️ **Approve / Reject** | Decide on claims based on submitted proof |
| 🎓 **Student Information** | Retrieve registered student details |
| 🏷️ **Item Status Tracking** | Track items as available, claimed, or returned |
 
### 🔔 Notification System
 
Students are notified about:
 
- ✅ Claim approval
- ❌ Claim rejection
- 📦 Item updates
- 💬 General activity
 
Notifications can be filtered, marked as read, or deleted.
 
---
 
## 🛠️ Tech Stack
 
| Layer | Technologies |
|---|---|
| 🎨 **Frontend** | HTML5, CSS3, JavaScript |
| ⚙️ **Backend** | Node.js, Express.js |
| 🗄️ **Database** | MongoDB Atlas |
| 🔗 **ODM** | Mongoose |
| 🔐 **Authentication** | JSON Web Token (JWT) |
| 🔒 **Password Security** | bcryptjs |
| 🧪 **API Testing** | Postman |
| 🌿 **Version Control** | Git & GitHub |
| ☁️ **Backend Hosting** | Render |
| 🌐 **Frontend Hosting** | Render Static Site |
 
---
 
## 🏗️ System Architecture
 
Back2You follows a **client-server architecture**:
 
1. 🎨 **Frontend:** Users interact through HTML, CSS, and JavaScript pages.
2. 📡 **API Communication:** JavaScript sends HTTP requests to the backend using the Fetch API.
3. ⚙️ **Backend:** Express.js receives, validates, and processes requests.
4. 🔐 **Authentication:** JWT protects authorized routes.
5. 🗄️ **Database:** MongoDB Atlas stores users, items, claims, and notifications.
6. 📤 **Response:** The backend returns JSON, and the frontend updates the interface.
 
```text
          STUDENT / ADMIN
                 |
                 v
     FRONTEND (HTML, CSS, JS)
                 |
                 v
          REST API REQUESTS
                 |
                 v
       NODE.JS + EXPRESS.JS
                 |
        +--------+---------+
        |                  |
        v                  v
   JWT AUTH &         MONGOOSE ODM
   VALIDATION               |
                            v
                     MONGODB ATLAS
          (Users, Items, Claims, Notifications)
```
 
---
 
## 🚀 Getting Started
 
### 📋 Prerequisites
 
- [Node.js](https://nodejs.org/) (v16 or later)
- [MongoDB Atlas](https://www.mongodb.com/atlas) account (or a local MongoDB instance)
- [Git](https://git-scm.com/)
 
### 📥 Installation
 
```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo>.git
 
# 2. Go to the backend folder
cd <your-backend-folder>
 
# 3. Install dependencies
npm install
```
 
### 🔑 Environment Variables
 
Create a `.env` file in the backend folder:
 
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```
 
> ⚠️ Never commit your `.env` file to GitHub.
 
### ▶️ Run the Application
 
```bash
# Start the backend server
npm start
```
 
Then open the frontend's `index.html` in your browser (or serve it with a tool such as Live Server) and make sure the API base URL in your JavaScript files points to your running backend.
 
---
 
## 🌍 Deployment
 
| Service | Platform |
|---|---|
| ⚙️ Backend (Node.js + Express) | Render Web Service |
| 🎨 Frontend (Static Site) | Render Static Site |
| 🗄️ Database | MongoDB Atlas |
 
🔗 **Live site:** [back2you-frontend.onrender.com](https://back2you-frontend.onrender.com)
 
---
 
## 🔮 Future Enhancements
 
- 📧 Email notifications for claim updates
- 📱 Mobile-friendly progressive web app
- 🤖 Smart matching between lost and found reports
- ☁️ Cloud image storage for item photos
 
---
 
## 📄 License
 
This project was developed for educational purposes as part of a university Web Technologies project.
 
---
 
<div align="center">
 
**Made with ❤️ to help belongings find their way home 🎒**
 
⭐ If you like this project, give it a star!
 
</div>
 
