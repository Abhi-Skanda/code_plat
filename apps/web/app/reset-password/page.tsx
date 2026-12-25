// app/reset-password/page.tsx
import { redirect } from 'next/navigation';
import ResetPasswordForm from '../../components/ResetPasswordForm';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  if (!token) redirect('/forgot-password');

  return <ResetPasswordForm token={token} />;
}
