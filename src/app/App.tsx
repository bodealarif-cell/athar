import React from 'react';
import { StoreProvider } from './StoreProvider';
import { WorkspaceLayout } from '../features/workspace/WorkspaceLayout';

export const App: React.FC = () => {
  return (
    <StoreProvider>
      <WorkspaceLayout />
    </StoreProvider>
  );
};

export default App;