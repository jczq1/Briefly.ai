
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import {
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  User,
} from 'firebase/auth';
import { useAuth, useFirestore } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GoogleIcon } from '@/components/icons/google';

export function HomePageAuthCard() {
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const createUserProfileDocument = async (user: User) => {
    if (!user) return;
    const userDocRef = doc(firestore, 'users', user.uid);
    
    // For email/password users, displayName might be null initially.
    // For Google users, it will be populated.
    const nameParts = user.displayName?.split(' ') || (user.email?.split('@')[0] || '').split('.') || [];
    const firstName = nameParts[0] || 'New';
    const lastName = nameParts.slice(1).join(' ') || 'User';

    await setDoc(userDocRef, {
      id: user.uid,
      googleId: user.providerData.find(p => p.providerId === 'google.com')?.uid || '',
      email: user.email,
      firstName: firstName,
      lastName: lastName,
      createdAt: new Date().toISOString(),
      newsletter_on: false,
    }, { merge: true });
  };

  const handleSuccessfulLogin = (user: User) => {
    createUserProfileDocument(user).then(() => {
        toast({
            title: 'Successfully signed in!',
            description: 'Redirecting to your dashboard...',
        });
        router.push('/dashboard');
    });
  }

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const result = await signInWithPopup(auth, provider);
      handleSuccessfulLogin(result.user);
    } catch (error) {
      console.error('Error signing in with Google: ', error);
      toast({
        title: 'Authentication failed',
        description: 'Could not sign you in with Google. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
        toast({
            title: 'Missing Fields',
            description: 'Please enter both email and password.',
            variant: 'destructive',
        });
        return;
    }

    try {
      // First, try to sign in
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      handleSuccessfulLogin(userCredential.user);
    } catch (error: any) {
      // If user not found or wrong password, try to create a new user
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        try {
          const newUserCredential = await createUserWithEmailAndPassword(auth, email, password);
          handleSuccessfulLogin(newUserCredential.user);
        } catch (creationError: any) {
          toast({
            title: 'Sign Up Failed',
            description: creationError.message || 'Could not create a new account.',
            variant: 'destructive',
          });
        }
      } else {
        // Handle other errors like weak password during sign up attempt (if logic was different)
        // or other sign-in errors.
        toast({
          title: 'Login Failed',
          description: error.message || 'An unexpected error occurred.',
          variant: 'destructive',
        });
      }
    }
  };

  return (
    <Card className="w-full max-w-md">
       <CardHeader className="text-center">
        <CardTitle className="font-headline text-2xl">Get Started</CardTitle>
        <CardDescription>
            Sign in or create an account to continue.
        </CardDescription>
        </CardHeader>
        <CardContent>
            <Tabs defaultValue="user" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="user">User</TabsTrigger>
                <TabsTrigger value="email">Email</TabsTrigger>
            </TabsList>
            <TabsContent value="user" className="pt-4">
                <Button
                variant="outline"
                className="w-full"
                type="button"
                onClick={signInWithGoogle}
                >
                <GoogleIcon className="mr-2 h-4 w-4" />
                Continue with Google
                </Button>
            </TabsContent>
            <TabsContent value="email" className="pt-4">
                <form onSubmit={handleEmailLogin} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    />
                </div>
                <Button type="submit" className="w-full">
                    Sign In / Sign Up
                </Button>
                </form>
            </TabsContent>
            </Tabs>
        </CardContent>
    </Card>
  );
}
