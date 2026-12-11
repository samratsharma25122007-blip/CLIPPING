import { useEffect } from 'react';
import { useStore } from './store/store';
import { AppShell, JourneyPanel } from './components/Layout';
import { Toasts } from './components/ui';
import Landing from './pages/Landing';
import { Auth, RoleSelect } from './pages/Auth';
import Marketplace from './pages/clipper/Marketplace';
import MyCampaigns from './pages/clipper/MyCampaigns';
import Submissions from './pages/clipper/Submissions';
import Earnings from './pages/clipper/Earnings';
import Leaderboard from './pages/clipper/Leaderboard';
import Premium from './pages/clipper/Premium';
import Overview from './pages/creator/Overview';
import CreatorCampaigns from './pages/creator/Campaigns';
import CreateCampaign from './pages/creator/CreateCampaign';
import Review from './pages/creator/Review';
import Analytics from './pages/creator/Analytics';
import CreatorWallet from './pages/creator/Wallet';
import CampaignDetail from './pages/shared/CampaignDetail';
import Notifications from './pages/shared/Notifications';
import Profile from './pages/shared/Profile';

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
