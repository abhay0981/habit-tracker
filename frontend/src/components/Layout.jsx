// Layout.jsx - Wraps all protected pages with the sidebar layout
// Any page that requires login will use this layout

import Sidebar from './Sidebar';

function Layout({ children }) {
  return (
    <div className="d-flex">
      {/* Sidebar on the left */}
      <Sidebar />

      {/* Main page content on the right */}
      <div className="main-content flex-grow-1">
        {children}
      </div>
    </div>
  );
}

export default Layout;
