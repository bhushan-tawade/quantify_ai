// app/document-view/layout.tsx
import React from 'react';

export default function FileViewerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="no-scrollbar" style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif', overflow: 'scroll' }}>
     

      {/* Main Container where page.tsx content renders */}
      <main className='p-20' style={{ flex: 1, background: '#0000' }}>
        {children}
      </main>
    </div>
  );
}
