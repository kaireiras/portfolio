import PortfolioView from '../components/PortfolioView';
import { getPortfolioData } from '../lib/portfolio-store';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const data = await getPortfolioData();
  return <PortfolioView data={data} />;
}
