'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Newspaper } from 'lucide-react';
import { placeHolderImages } from '@/lib/placeholder-images';
import { useUser } from '@/firebase';
import { HomePageAuthCard } from '@/components/auth/HomePageAuth';

const Logo = () => (
  <Link href="/" className="flex items-center gap-2">
    <Newspaper className="h-6 w-6 text-primary" />
    <span className="font-headline text-2xl font-bold text-primary">
      Briefly<span className="text-foreground">.ai</span>
    </span>
  </Link>
);

export default function LandingPage() {
  const heroImage = placeHolderImages.find((img) => img.id === 'world-1');
  const { user, isUserLoading } = useUser();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <Logo />
          <div className="ml-auto flex items-center gap-2">
            {isUserLoading ? null : user ? (
              <Button asChild>
                <Link href="/dashboard">Dashboard</Link>
              </Button>
            ) : (
              <Button variant="ghost" asChild><Link href="#login">Login</Link></Button>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="container grid grid-cols-1 items-center gap-12 py-12 md:grid-cols-2 md:py-24">
          <div className="flex flex-col items-start gap-6">
            <h1 className="font-headline text-4xl font-extrabold tracking-tight md:text-5xl lg:text-6xl">
              Your Daily Briefing, Intelligently Summarized.
            </h1>
            <p className="max-w-prose text-lg text-muted-foreground">
              Briefly.ai delivers personalized news summaries straight to your
              inbox. Cut through the noise and stay informed on what matters to
              you.
            </p>
            <div className="relative h-64 w-full overflow-hidden rounded-lg shadow-2xl md:h-96">
              {heroImage && (
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  fill
                  className="object-cover"
                  data-ai-hint={heroImage.imageHint}
                />
              )}
            </div>
          </div>
          <div className="flex items-center justify-center" id="login">
            <HomePageAuthCard />
          </div>
        </section>
      </main>
      <footer className="border-t">
        <div className="container flex h-16 items-center justify-between">
          <Logo />
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Briefly.ai. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
