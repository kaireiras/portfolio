import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import AdminDashboard from '../../components/AdminDashboard';
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from '../../lib/auth';
import { getPortfolioData } from '../../lib/portfolio-store';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const session = await verifyAdminSessionToken(token);

  if (!session) {
    redirect('/login');
  }

  const data = await getPortfolioData();
  return <AdminDashboard initialData={data} adminEmail={session.email} />;
}
