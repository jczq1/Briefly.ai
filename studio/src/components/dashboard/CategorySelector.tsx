'use client';

import React, { useState, useTransition, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { PlusCircle, X, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { suggestRelevantTopics } from '@/ai/flows/suggest-relevant-topics';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';

const predefinedCategories = ['Politics', 'Finance', 'Technology', 'Health', 'Sports', 'Entertainment'];

export function CategorySelector() {
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['Finance', 'Technology']);
  const [customTopic, setCustomTopic] = useState('');
  const [suggestedTopics, setSuggestedTopics] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: userProfile } = useDoc<{ categories: string[] }>(userDocRef);

  useEffect(() => {
    if (userProfile?.categories) {
      setSelectedCategories(userProfile.categories);
    }
  }, [userProfile]);

  const updateCategoriesInDb = async (categories: string[]) => {
    if (user) {
      const userDocRef = doc(firestore, 'users', user.uid);
      await setDoc(userDocRef, { categories, mode: null }, { merge: true });
    }
  };

  const handleToggleCategory = (category: string) => {
    const newCategories = selectedCategories.includes(category)
      ? selectedCategories.filter((c) => c !== category)
      : [...selectedCategories, category];
    setSelectedCategories(newCategories);
    updateCategoriesInDb(newCategories);
  };

  const handleAddCustomTopic = () => {
    if (customTopic && !selectedCategories.includes(customTopic)) {
      const newCategories = [...selectedCategories, customTopic];
      setSelectedCategories(newCategories);
      updateCategoriesInDb(newCategories);
      setCustomTopic('');
    }
  };

  const handleRemoveCategory = (category: string) => {
    const newCategories = selectedCategories.filter((c) => c !== category);
    setSelectedCategories(newCategories);
    updateCategoriesInDb(newCategories);
  };
  
  const handleSuggestTopics = () => {
    startTransition(async () => {
      if (selectedCategories.length === 0) {
        toast({
          title: 'Select a category first',
          description: 'Please select at least one category to get suggestions.',
          variant: 'destructive',
        });
        return;
      }
      try {
        const result = await suggestRelevantTopics({ categories: selectedCategories });
        setSuggestedTopics(result.suggestedTopics);
      } catch (error) {
        console.error('Failed to suggest topics:', error);
        toast({
          title: 'Error',
          description: 'Could not fetch topic suggestions.',
          variant: 'destructive',
        });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4 font-headline">Your Topics</h3>
        <div className="flex flex-wrap gap-2">
          {selectedCategories.map((category) => (
            <Badge key={category} variant="secondary" className="text-sm py-1 pl-3 pr-2">
              {category}
              <button onClick={() => handleRemoveCategory(category)} className="ml-2 rounded-full hover:bg-muted-foreground/20">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-3 font-headline">Select Categories</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {predefinedCategories.map((category) => (
            <div key={category} className="flex items-center space-x-2">
              <Checkbox
                id={category}
                checked={selectedCategories.includes(category)}
                onCheckedChange={() => handleToggleCategory(category)}
              />
              <Label htmlFor={category} className="cursor-pointer">{category}</Label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-3 font-headline">Add a Custom Topic</h3>
        <div className="flex items-center gap-2">
          <Input
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            placeholder="e.g., Artificial Intelligence"
          />
          <Button onClick={handleAddCustomTopic}><PlusCircle className="mr-2 h-4 w-4" /> Add</Button>
        </div>
      </div>
      
      <div>
        <h3 className="text-lg font-semibold mb-3 font-headline">Discover More Topics</h3>
        <p className="text-sm text-muted-foreground mb-3">
          Let AI suggest topics based on your current selections.
        </p>
        <Button onClick={handleSuggestTopics} disabled={isPending}>
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
          Suggest Topics
        </Button>
        {suggestedTopics.length > 0 && (
          <div className="mt-4 space-y-2">
            <h4 className="font-semibold">Suggestions:</h4>
            <div className="flex flex-wrap gap-2">
              {suggestedTopics.map((topic, index) => (
                <Button key={index} variant="outline" size="sm" onClick={() => handleToggleCategory(topic)}>
                  <PlusCircle className="mr-2 h-3 w-3" /> {topic}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
