# e-Governance Hub: User Guide

Welcome to the e-Governance Hub! This guide will walk you through the key features of the application from the perspective of each user role: Citizen, Head of Department (HOD), and Admin.

Since this is a demo application, all data is stored in your browser. You can act as all three roles simultaneously by signing up or logging in with the appropriate credentials.

---

## Part 1: Getting Started - Accounts & Login

The login system is based on email. There is no password.

### 1.1 Acting as an Admin
The Admin account is pre-created.

*   **To log in as an Admin:**
    1.  Go to the login page.
    2.  Enter the email: `admin@gov.com`
    3.  Click "Sign In".
    4.  You will be redirected to the Admin Dashboard.

### 1.2 Acting as a Head of Department (HOD)
An HOD account for the "Water Supply" department is pre-created.

*   **To log in as an existing HOD:**
    1.  Go to the login page.
    2.  Enter the email: `hod@water.gov.com`
    3.  Click "Sign In".
    4.  You will be redirected to the Department Dashboard.

*   **To create a new Department and HOD account:**
    1.  From the login page, click "Sign up".
    2.  Fill in your name and email.
    3.  For the role, select "HOD (Head of Department)".
    4.  A new field will appear: "New Department Name". Enter the name for your proposed department (e.g., "Public Health").
    5.  Click "Create Account".
    6.  **Your request must be approved by the Admin.** Log in as the Admin (see 1.1) to approve your request. Once approved, you can log in with your new HOD account.

### 1.3 Acting as a Citizen
To act as a citizen, you need to create a new account.

*   **To sign up as a Citizen:**
    1.  From the login page, click "Sign up".
    2.  Fill in your name and email.
    3.  Ensure the role is set to "Citizen".
    4.  Click "Create Account".
    5.  You will be redirected to the login page. Use the email you just provided to sign in.

---

## Part 2: The Citizen Dashboard

As a citizen, your primary role is to report civic issues and track their resolution.

### 2.1 Filing a New Complaint
On your dashboard, the "New Complaint" form is on the left.

1.  **Title of Issue:** Enter a short, clear title (e.g., "Broken swing in Central Park").
2.  **Detailed Description:** Provide more details about the problem.
3.  **Relevant Department:** Select the government department responsible for the issue.
4.  **Upload Image (Optional):** You can upload a photo of the issue.
5.  **Location:** You have two options:
    *   **Use Current Location (Recommended):** Toggle the switch on. Your browser will ask for permission to access your location. The app will capture your GPS coordinates and use an AI to find the nearest physical address.
    *   **Manual Address:** If you toggle the switch off, you can type the address manually.
6.  **Submit:** Click "Submit Complaint".

### 2.2 Managing Your Reports
Your submitted complaints appear on the right side of your dashboard.

*   **Track Status:** Each complaint card displays a badge showing its current status (`Submitted`, `In Progress`, or `Resolved`).
*   **Edit a Complaint:** If a complaint's status is still "Submitted", you can click the "Edit" button to open a dialog and modify its details.
*   **Delete a Complaint:** You can delete any of your complaints by clicking the "Delete" button. A confirmation will be required.

---

## Part 3: The Head of Department (HOD) Dashboard

As an HOD, you manage your department's complaints and employees.

### 3.1 Dashboard Overview
The main "Overview" tab gives you a snapshot of your department's performance with two charts:
*   **Complaint Hotspots:** Shows which localities have the most complaints.
*   **Employee Performance:** Shows how many complaints each employee has resolved.

### 3.2 Managing Complaints
Navigate to the "All Complaints" tab.

1.  **View Complaints:** You'll see a table of all complaints filed for your department.
2.  **View Details:** Click the "View" button on any complaint to see its full details, including the citizen's description and any uploaded image.
3.  **Locate on Map:** In the details view, click the "Locate on Map" button to open Google Maps with the precise location pinned.
4.  **Assign Employees:** Click the "Assign" button. A dialog will appear listing your employees. Check the box next to one or more employees to assign them the task. The complaint status will automatically update to "In Progress".

### 3.3 Managing Employees
Navigate to the "Employee Management" tab.

1.  **Approve New Employees:** If an employee has signed up for your department, their request will appear in the "Pending Employee Approvals" table. Click "Approve" or "Reject".
2.  **View Employees:** The "Manage Employees" table lists all approved employees in your department.
3.  **Edit Employee:** Click the "Edit" button next to an employee. You can change their name and email.
4.  **Delete Employee:** Click the "Delete" button to remove an employee from your department. This will also un-assign them from any active complaints.

---

## Part 4: The Admin Dashboard

As the Admin, you have the highest level of control over the system.

### 4.1 Dashboard Overview
Your dashboard shows system-wide statistics: total users, departments, and complaints.

### 4.2 Managing Departments
Navigate to the "Departments" page via the sidebar or the "Quick Actions" button.

1.  **Approve New HODs:** When a user signs up to be an HOD for a new department, their request appears in the "Pending Department Head Requests" table. Click "Approve" to create the new department and make them its head. Click "Reject" to deny the request.
2.  **Add a Department:** Click the "Add Department" button. You can define a new department name and simultaneously create a new HOD user account for it by providing the HOD's name and email.
3.  **Edit a Department:** Click the "Actions" (three dots) menu on any department and select "Edit". In the dialog, you can:
    *   Change the department's name.
    *   Edit the name and email of the currently assigned HOD.
    *   Assign a new HOD by entering their name and email (this creates a new user).
    *   Un-assign an HOD by clearing the HOD name and email fields.
4.  **Delete a Department:** Click the "Actions" menu and select "Delete" to permanently remove a department.

---

## Part 5: General Features (All Roles)

### 5.1 Settings & Profile
1.  Click your profile picture in the top-right corner.
2.  Select "Settings" from the dropdown.
3.  On the Settings page, you can:
    *   Update your name.
    *   Change your email.
    *   Select a new pre-defined avatar or upload and crop a custom profile picture.

### 5.2 Dark Mode
*   Click the sun/moon icon in the header to toggle between light and dark mode.

### 5.3 AI Assistant
*   Click the floating chat bubble in the bottom-right corner to open the e-Gov Assistant.
*   Ask it questions about how to use the platform (e.g., "How do I file a complaint?" or "What can an admin do?").
