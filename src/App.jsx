import React from 'react';
import { Outlet } from 'react-router-dom';
import { createAppKit } from '@reown/appkit/react';
import { WagmiProvider } from 'wagmi';
import { bsc } from '@reown/appkit/networks';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'react-toastify/dist/ReactToastify.css';
import { useLocation } from 'react-router-dom';

// ✅ Import local image
import blockchainBg from './assets/cover.jpg'; // adjust path if necessary

const queryClient = new QueryClient();

const projectId = import.meta.env.VITE_PROJECT_ID;

const metadata = {
  name: 'SmartRecovery',
  description: 'SmartRecovery Authentication',
  url: 'https://auth.smartrecovery.vip',
  icons: ['https://auth.smartrecovery.vip']
};

const networks = [bsc];

const wagmiAdapter = new WagmiAdapter({
  networks,
  projectId,
  ssr: true
});

createAppKit({
  adapters: [wagmiAdapter],
  networks,
  projectId,
  metadata,
  features: { analytics: true }
});

function App({ children }) {
  const location = useLocation();
  const getTitle = () => {
    switch (location.pathname) {
      case '/deposit':
        return 'Deposit';
      case '/register':
        return 'Register';
      default:
        return 'Login';
    }
  };

  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <div
          className="conts"
          style={{
            width: '100%',
            minHeight: '100vh',
            backgroundImage: `url(${blockchainBg})`, // ✅ use imported image
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <Outlet />
        </div>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;
