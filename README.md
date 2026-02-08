# e-Governance Hub

This is a NextJS starter project created in Firebase Studio, demonstrating a full-stack application for managing civic complaints.

## Project Documentation

*   **[User Guide](./USER_GUIDE.md):** For a step-by-step walkthrough of how to use the application for all roles (Admin, HOD, Citizen).
*   **[Deploying to Vercel](./DEPLOYING.md):** For instructions on how to deploy this application to Vercel.

---

## Project Overview

The **e-Governance Hub** is a modern, web-based application designed to serve as a centralized platform connecting citizens with various government departments. Its primary purpose is to streamline the process of reporting and resolving civic issues, enhancing transparency and efficiency in public services.

The application is built as a demonstration project, showcasing a complete, feature-rich system with distinct user roles, role-based access control, and integrated AI capabilities.

---

### Key User Roles & Capabilities

The platform is built around four distinct user roles, each with a tailored dashboard and specific permissions:

1.  **Citizens:**
    *   **Sign Up & Log In:** Can create a personal account.
    *   **File Complaints:** Report civic issues like potholes, water leaks, or broken streetlights. A complaint includes a title, a detailed description, an optional photo, the relevant department, and the location.
    *   **Location Tagging:** Can either use their device's GPS for precise location or manually enter an address.
    *   **Track Reports:** View the status of their submitted complaints (`Submitted`, `In Progress`, `Resolved`).
    *   **Manage Complaints:** Can edit (if still in 'submitted' status) or delete their own reports.
    *   **Anonymity:** Their identity is kept anonymous from the government departments; only a unique complaint token is visible.

2.  **Government Employees:**
    *   **Sign Up:** Can register by selecting their specific department. Their registration must be approved by the department's HOD.
    *   **Dashboard:** Have a focused dashboard showing only the complaints that have been assigned to them.
    *   **Update Status:** Can update the status of their assigned tasks to "In Progress" or "Resolved".

3.  **Heads of Department (HODs):**
    *   **Sign Up:** Can propose the creation of a new department, which requires approval from the site Admin.
    *   **Department Dashboard:** Get an overview of all complaints filed for their department, including performance charts and complaint hotspots.
    *   **Assign Tasks:** Can assign one or more employees to a specific complaint.
    *   **Employee Management:** Can approve new employee sign-ups for their department, view all their employees, and edit or delete employee records.
    *   **Full Location Access:** Can see the complete geocoded address for a complaint to aid in task assignment.

4.  **Admin:**
    *   **System-wide Dashboard:** Has access to a high-level dashboard with statistics across all users, departments, and complaints.
    *   **Department Management:** Has full control to create, edit, and delete any department in the system.
    *   **Approval Authority:** Responsible for approving or rejecting requests from users who want to become HODs and create new departments.

---

### Core Features & Technology

*   **Responsive UI:** Built with **Next.js**, **React**, and **TypeScript**. The user interface is styled with **Tailwind CSS** and uses **ShadCN UI** for a modern, consistent component library. A dark mode is available on all pages.
*   **AI-Powered Chatbot:** A floating chat widget is available sitewide. It uses **Genkit** to power an AI assistant that can answer user questions about how to use the platform.
*   **AI Reverse Geocoding:** When a citizen uses their GPS to report an issue, a **Genkit** AI flow automatically performs reverse geocoding to convert the coordinates into a structured, human-readable address.
*   **Interactive Dashboards:** Each user role gets a custom dashboard with relevant charts, tables, and quick actions to perform their duties efficiently.
*   **Data Persistence (Demo Mode):** For this demonstration, all application data (users, complaints, departments) is stored locally in the browser's `localStorage`. This means data is not shared across different browsers or devices and resets if the cache is cleared. In a production environment, this would be replaced with a cloud database like Firebase Firestore.
*   **Profile Management:** All users can update their profile information, including their name and avatar. The avatar system allows both selecting from predefined images and uploading/cropping a custom picture.
*   **Ready for Deployment:** The project includes a `DEPLOYING.md` file with complete, step-by-step instructions for deploying the application to **Vercel**, including how to set up the necessary `GEMINI_API_KEY` for the AI features to function.
