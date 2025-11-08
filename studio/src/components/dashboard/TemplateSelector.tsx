
'use client';

import React from 'react';
import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useUser, useFirestore } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { placeHolderImages } from '@/lib/placeholder-images';
import { Badge } from '@/components/ui/badge';

const templates = [
  {
    name: 'Finance',
    imageId: 'finance-1',
    description: 'Stay on top of market trends and financial news.',
    categories: ['finance', 'business', 'economy'],
    keywords: ['Stock Performance', 'Market Changes', 'Investment Strategies', 'Economic Indicators', 'Corporate Earnings', 'Venture Capital', 'IPOs', 'Cryptocurrency'],
  },
  {
    name: 'Tech Today',
    imageId: 'tech-1',
    description: 'The latest in innovation, startups, and gadgets.',
    categories: ['technology', 'science', 'ai'],
    keywords: ['Artificial Intelligence', 'Gadgets', 'Software Development', 'Cybersecurity', 'Startups', 'Big Tech', 'Cloud Computing', 'Space Tech'],
  },
  {
    name: 'World News',
    imageId: 'politics-1',
    description: 'Global events and political updates.',
    categories: ['politics', 'world', 'breaking-news'],
    keywords: ['International Relations', 'Global Economy', 'Conflict Zones', 'Human Rights', 'Climate Pacts', 'Elections', 'United Nations'],
  },
  {
    name: 'Health & Wellness',
    imageId: 'health-1',
    description: 'Tips, research, and news for a healthier life.',
    categories: ['health', 'wellness', 'medicine'],
    keywords: ['Medical Research', 'Nutrition', 'Fitness', 'Mental Health', 'Pharmaceuticals', 'Public Health', 'Longevity'],
  },
  {
    name: 'Sports Daily',
    imageId: 'sports-1',
    description: 'Scores, highlights, and stories from the world of sports.',
    categories: ['sports', 'football', 'basketball'],
    keywords: ['Player Trades', 'Championships', 'Fantasy Sports', 'Olympics', 'Team News', 'Match Analysis', 'Athlete Interviews'],
  },
];

interface TemplateSelectorProps {
    selectedTemplate: string | null;
    onSelectTemplate: (template: string | null) => void;
}

export function TemplateSelector({ selectedTemplate, onSelectTemplate }: TemplateSelectorProps) {
  const { user } = useUser();
  const firestore = useFirestore();

  const handleSelectTemplate = async (templateName: string | null) => {
    onSelectTemplate(templateName);
    if (user) {
      const userDocRef = doc(firestore, 'users', user.uid);
      const mode = templateName;
      let categories: string[] = [];
      if (templateName) {
        categories = templates.find(t => t.name === templateName)?.keywords || [];
      }
      await setDoc(userDocRef, { mode, categories }, { merge: true });
    }
  };

  const currentTemplate = templates.find(t => t.name === selectedTemplate);

  return (
    <div className="space-y-8">
      <div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {templates.map((template) => {
            const image = placeHolderImages.find((img) => img.id === template.imageId);
            return (
              <Card
                key={template.name}
                onClick={() => handleSelectTemplate(template.name)}
                className={cn(
                  'cursor-pointer transition-all hover:shadow-md overflow-hidden relative group aspect-square',
                  selectedTemplate === template.name ? 'ring-2 ring-primary shadow-lg' : 'ring-1 ring-border'
                )}
              >
                {image && (
                    <Image
                        src={image.imageUrl}
                        alt={image.description}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        data-ai-hint={image.imageHint}
                    />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-0 left-0 p-4">
                    <h3 className="text-white font-bold text-lg">{template.name}</h3>
                </div>
              </Card>
            );
        })}
        </div>

        {currentTemplate && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-3 font-headline">Topics for {currentTemplate.name}</h3>
            <div className="flex flex-wrap gap-2">
              {currentTemplate.keywords.map((keyword) => (
                <Badge key={keyword} variant="secondary">{keyword}</Badge>
              ))}
            </div>
          </div>
        )}

        <div className="relative my-8">
          <Separator />
          <div className="absolute inset-0 flex items-center justify-center">
            <Button
              variant="secondary"
              className="px-4"
              onClick={() => handleSelectTemplate(null)}
            >
              or Custom
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
