# 🌟 AI Collab Moodboard

The **AI Collab Moodboard** is a full-stack, real-time web application that allows multiple authenticated users to collaborate on a digital canvas. Users can generate high-quality images directly onto shared boards using an integrated AI engine, demonstrating modern MERN stack development and real-time data handling.

---

## 🚀 Key Features

* **Real-time Collaboration:** Users connected to the same board instantly see new elements appear via **Socket.IO**.
* **Secure Authentication:** User registration and login protected by **JWT (JSON Web Tokens)**.
* **AI Image Generation:** Integration with the **Stability AI** API to generate images from text prompts.
* **Efficient Data Handling:** Generated images are securely uploaded to **ImgBB** (or similar service) to avoid server crashes from large `base64` payloads, saving only the fast URL to MongoDB.
* **Professional UI:** Sleek, high-contrast, dark-mode inspired design.

---

## ⚙️ Technology Stack

| Category | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | **React (Vite)** | UI, Routing (`react-router-dom`), and State Management. |
| **Real-time** | **Socket.IO** | Bi-directional communication for live updates. |
| **Backend** | **Node.js, Express** | RESTful API and WebSocket Server. |
| **Database** | **MongoDB (Mongoose)** | User accounts and persistent storage for boards/elements. |
| **Security** | **JWT, `bcryptjs`** | Authentication and password hashing. |
| **APIs** | **Stability AI** | Generates the art from user prompts. |
| **Hosting** | **ImgBB / Postimage** | Cloud service for uploading and hosting generated images. |

---

## 🔧 Setup and Installation

Follow these steps to get the project running on your local machine.

### 1. Prerequisites

You must have **Node.js** installed and accounts for **MongoDB** and **Stability AI**.

### 2. Backend Setup (`moodboard-server`)

1.  Navigate into the server directory and install dependencies:
    ```bash
    cd moodboard-server
    npm install
    ```

2.  Create a **`.env`** file in the `moodboard-server` directory and fill in your keys:

    ```ini
    MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/moodboardDB
    PORT=5001
    JWT_SECRET=YOUR_VERY_LONG_SECRET_KEY
    STABILITY_API_KEY=sk-YOUR_STABILITY_AI_KEY
    IMGBB_API_KEY=YOUR_IMGBB_API_KEY 
    ```

3.  Start the server:
    ```bash
    npm run dev
    ```
    (The server will start at `http://localhost:5001`)

### 3. Frontend Setup (`moodboard-client`)

1.  Open a new terminal and navigate into the client directory:
    ```bash
    cd ../moodboard-client
    npm install
    ```

2.  Start the client application:
    ```bash
    npm run dev
    ```
    (The app will be accessible at `http://localhost:5173`)

---

## 💡 Usage

1.  Navigate to `http://localhost:5173/signup` to create a new user.
2.  Log in and navigate to the Dashboard.
3.  Create a new board and click on it.
4.  Enter a detailed prompt in the text box (e.g., "A highly detailed cosmic astronaut holding a glowing rose") and click **Generate Image**.
5.  After 10-20 seconds, a clickable link will appear on the board, demonstrating the full workflow.
