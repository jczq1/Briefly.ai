
'use client';

import React, { useState, useEffect } from 'react';
import { TemplateSelector } from '@/components/dashboard/TemplateSelector';
import { CategorySelector } from '@/components/dashboard/CategorySelector';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

interface UserProfile {
  mode?: string | null;
  categories?: string[];
}

export default function DashboardPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

  useEffect(() => {
    if (!isProfileLoading) {
      if (userProfile?.mode) {
        setSelectedTemplate(userProfile.mode);
      } else {
        setSelectedTemplate(null);
      }
      setIsLoading(false);
    }
  }, [userProfile, isProfileLoading]);

  if (isLoading || isProfileLoading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">
            Your Daily Briefing
          </h1>
          <p className="text-muted-foreground">
            Customize your newsletter by selecting a template or choosing your own
            topics.
          </p>
        </div>
        <p>Loading your preferences...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Your Daily Briefing
        </h1>
        <p className="text-muted-foreground">
          Customize your newsletter by selecting a template or choosing your own
          topics.
        </p>
      </div>

      <div>
        <h2 className="text-2xl font-bold font-headline tracking-tight mb-4">Templates</h2>
        <TemplateSelector selectedTemplate={selectedTemplate} onSelectTemplate={setSelectedTemplate} />
      </div>

      {selectedTemplate === null && (
        <div>
           <h2 className="text-2xl font-bold font-headline tracking-tight mb-4">Custom Topics</h2>
          <CategorySelector />
        </div>
      )}
    </div>
  );
}
