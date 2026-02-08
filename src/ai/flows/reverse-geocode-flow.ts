'use server';
/**
 * @fileOverview A flow to perform reverse geocoding.
 *
 * - reverseGeocode - A function that takes coordinates and returns a structured address.
 * - ReverseGeocodeInput - The input type for the reverseGeocode function.
 * - ReverseGeocodeOutput - The return type for the reverseGeocode function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const ReverseGeocodeInputSchema = z.object({
  lat: z.number().describe('The latitude of the location.'),
  lng: z.number().describe('The longitude of the location.'),
});
export type ReverseGeocodeInput = z.infer<typeof ReverseGeocodeInputSchema>;

export const ReverseGeocodeOutputSchema = z.object({
  address: z.string().describe('The full address of the location.'),
  tehsil: z.string().describe('The tehsil (sub-district) of the location.'),
  district: z.string().describe('The district of the location.'),
  state: z.string().describe('The state of the location.'),
});
export type ReverseGeocodeOutput = z.infer<typeof ReverseGeocodeOutputSchema>;

export async function reverseGeocode(input: ReverseGeocodeInput): Promise<ReverseGeocodeOutput> {
  return reverseGeocodeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'reverseGeocodePrompt',
  input: {schema: ReverseGeocodeInputSchema},
  output: {schema: ReverseGeocodeOutputSchema},
  prompt: `You are a reverse geocoding expert. Given the following latitude and longitude, provide the full address, including the tehsil (sub-district), district, and state.

Latitude: {{{lat}}}
Longitude: {{{lng}}}

Please provide the output in the requested JSON format. Identify the tehsil, district, and state accurately.`,
});

const reverseGeocodeFlow = ai.defineFlow(
  {
    name: 'reverseGeocodeFlow',
    inputSchema: ReverseGeocodeInputSchema,
    outputSchema: ReverseGeocodeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
