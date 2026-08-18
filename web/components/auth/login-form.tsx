'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LogIn } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm(): JSX.Element {
  const { register, handleSubmit } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = (values: LoginValues): void => {
    console.info('login', values.email);
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Sign in to TaskFlow</h1>
          <p className="mt-2 text-sm text-gray-600">Manage your work from one calm place.</p>
        </div>
        <Input type="email" placeholder="Email" autoComplete="email" {...register('email')} />
        <Input type="password" placeholder="Password" autoComplete="current-password" {...register('password')} />
        <Button className="w-full" type="submit">
          <LogIn size={18} aria-hidden="true" />
          Sign in
        </Button>
      </form>
    </main>
  );
}
