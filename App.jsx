import { useEffect } from 'react';
import { useStore } from './store';
import { AppShell, JourneyPanel } from './Layout';
import { Toasts } from './ui';
import Landing from './Landing';
import { Auth, RoleSelect } from './Auth';
import Marketplace from './Marketplace';
import MyCampaigns from './MyCampaigns';
import Submissions from './Submissions';
import Earnings from './Earnings';
import Leaderboard from './Leaderboard';
import Premium from './Premium';
import Overview from './Overview';
import CreatorCampaigns from './Campaigns';
import CreateCampaign from './CreateCampaign';
import Review from './Review';
import Analytics from './Analytics';
import CreatorWallet from './Wallet';
import CampaignDetail from './CampaignDetail';
import Notifications from './Notifications';
import Profile from './Profile';

const ROUTES = {
  clipper: { marketplace: Marketplace, mycampaigns: MyCampaigns, submissions: Submissions, earnings: Earnings, leaderboard: Leaderboard, premium: Premium },
  creator: { overview: Overview, campaigns: CreatorCampaigns, create: CreateCampaign, review: Review, analytics: Analytics, wallet: CreatorWallet },
  shared: { campaign: CampaignDetail, notifications: Notifications, profile: Profile },
};

export default function App() {
  const { s, do: act } = useStore();
  const { page } = s.route;
  useEffect(() => { if (page === 'landing') act('journey', { keys: ['landing'] }); }, [page, act]);

  let body;
  if (!s.session) {
    body = page === 'auth' ? <Auth key={s.route.mode + s.route.role} /> : page === 'role' ? <RoleSelect /> : <Landing />;
  } else {
    const role = s.session.role;
    const C = ROUTES[role][page] || ROUTES.shared[page] || ROUTES[role][role === 'creator' ? 'overview' : 'marketplace'];
    body = <AppShell><C key={page + (s.route.id || '') + (s.route.campaign || '')} /></AppShell>;
  }
  return <>{body}<JourneyPanel /><Toasts /></>;
}
