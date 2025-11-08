'use client';

import React from 'react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserNav } from './UserNav';
import { useUser } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { useEffect, useState } from 'react';

export function DashboardHeader() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [showUserNav, setShowUserNav] = useState(false);

  useEffect(() => {
    const checkUserDoc = async () => {
      if (user) {
        const userDocRef = doc(firestore, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setShowUserNav(true);
        }
      }
    };
    checkUserDoc();
  }, [user, firestore]);


  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <SidebarTrigger className="md:hidden" />
      <div className="ml-auto flex items-center gap-4">
        <div className="md:hidden">
            {showUserNav && <UserNav />}
        </div>
      </div>
    </header>
  );
}
