# Deploying to Vercel

This guide provides step-by-step instructions for deploying your Next.js application to [Vercel](https://vercel.com). Vercel is a platform from the creators of Next.js that is optimized for deploying Next.js applications.

## Prerequisites

1.  **Vercel Account**: You'll need a Vercel account. You can sign up for a free account on the [Vercel website](https://vercel.com/signup).
2.  **Git Repository**: Your project code needs to be in a Git repository hosted on a service like [GitHub](https://github.com/), [GitLab](https://gitlab.com/), or [Bitbucket](https://bitbucket.org/).

---

## Step 1: Push Your Code to a Git Repository

If you haven't already, push your project code to your preferred Git hosting service.

```bash
# Initialize a new Git repository (if you haven't already)
git init
git add .
git commit -m "Initial commit"

# Add your remote repository and push the code
git remote add origin <your-git-repository-url>
git branch -M main
git push -u origin main
```

---

## Step 2: Import Your Project on Vercel

1.  Log in to your [Vercel dashboard](https://vercel.com/dashboard).
2.  Click the "**Add New...**" button and select "**Project**".
3.  The "Import Git Repository" screen will appear. If you haven't already, connect your Vercel account to your Git provider (e.g., GitHub).
4.  Find your project repository in the list and click the "**Import**" button next to it.

---

## Step 3: Configure Your Project

Vercel will automatically detect that you are using Next.js and pre-configure most of the settings for you. However, you need to add an environment variable for the AI features to work.

1.  On the "Configure Project" screen, expand the "**Environment Variables**" section.
2.  Add the following variable:

    | Name            | Value                              |
    | --------------- | ---------------------------------- |
    | `GEMINI_API_KEY`| Your API key from Google AI Studio |

3.  To get a `GEMINI_API_KEY`, visit [Google AI Studio](https://aistudio.google.com/app/apikey) and create a new API key.

---

## Step 4: Deploy

1.  Click the "**Deploy**" button.
2.  Vercel will now build and deploy your application. You'll see the build logs in real-time.
3.  Once the deployment is complete, Vercel will provide you with a URL where your live application can be accessed. Congratulations!

---

## Important Note on Data Persistence

This application is currently configured for demonstration purposes and uses the browser's `localStorage` to store all data (users, complaints, departments, etc.).

**What this means for your deployed app:**

*   **Data is Not Shared:** Each visitor to your deployed site will have their own separate, empty database stored locally in their browser. The data you see in your development environment will not be on the live site.
*   **Data is Not Persistent Across Devices:** If a user signs up on their desktop, they will not be logged in on their phone.
*   **No Real Backend:** There is no central database.

For a production application where data needs to be shared and persisted for all users, you would need to migrate to a cloud-based database solution like **Firebase Firestore**, **Supabase**, or another database service.
