import { z } from 'zod';

export const greetingSchema = z.object({
  name: z.string().trim().min(1).max(100)
});

export type Greeting = z.infer<typeof greetingSchema>;

export const formatGreeting = ({ name }: Greeting) => `hello ${name}`;
