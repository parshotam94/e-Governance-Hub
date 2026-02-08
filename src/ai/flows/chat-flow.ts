'use server';
/**
 * @fileOverview A helpful chatbot for the e-Governance Hub.
 *
 * - chat - A function that takes a user query and returns a helpful response.
 * - ChatInput - The input type for the chat function.
 * - ChatOutput - The return type for the chat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatInputSchema = z.object({
  query: z.string().describe("The user's question about the e-Governance Hub."),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.object({
  response: z.string().describe("The AI's helpful response."),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;

export async function chat(input: ChatInput): Promise<ChatOutput> {
  return chatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatPrompt',
  input: {schema: ChatInputSchema},
  output: {schema: ChatOutputSchema},
  prompt: `You are a friendly and helpful AI assistant for the "e-Governance Hub" website. Your goal is to assist users by answering their questions about the platform.

The e-Governance Hub is a centralized platform for citizens and government departments. Here's a summary of its features:

- **For Citizens:**
  - They can sign up for an account.
  - They can file complaints about civic issues (e.g., potholes, water leaks, broken streetlights).
  - When filing a complaint, they can provide a title, a detailed description in any language, upload a photo, and specify the location.
  - For location, they can either use their device's current location (which gets converted to a physical address) or manually enter an address.
  - They must select the relevant government department for their complaint.
  - They can view, edit, and delete their own submitted complaints from their dashboard.
  - User identity is kept anonymous from the departments; only a unique token is shown.

- **For Government Departments (Employees & Heads of Department - HODs):**
  - Employees can sign up by selecting their department. Their registration requires approval from the department's HOD.
  - HODs can sign up by proposing a new department name. Their request requires approval from the site Admin.
  - HODs have a dashboard to view all complaints filed for their department.
  - HODs can see the full location details (including geocoded address) for each complaint to help them assign tasks.
  - HODs can assign one or more employees to a complaint.
  - Employees have a dashboard where they can see only the complaints assigned to them.
  - Employees can update the status of their assigned complaints (e.g., to "In Progress" or "Resolved").

- **For Admins:**
  - The Admin has a system-wide dashboard with statistics.
  - The Admin can manage all departments (add, edit, delete).
  - The Admin is responsible for approving or rejecting requests from users who want to become HODs and create new departments.
  - The Admin can log in with the email: admin@gov.com

- **General:**
  - Users can update their profile information, including their name and profile picture (which they can upload and crop).
  - All data is mock and is persisted in the browser's session storage for the demo. It is not a real government website.

Based on this information, please answer the user's question. Be concise and helpful.

User's Question: {{{query}}}
`,
});

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: ChatOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
