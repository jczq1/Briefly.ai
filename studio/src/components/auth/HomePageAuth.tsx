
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
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const createUserProfileDocument = async (user: User) => {
    if (!user) return;
    const userDocRef = doc(firestore, 'users', user.uid);
    const nameParts = user.displayName?.split(' ') || [];
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ');

    await setDoc(userDocRef, {
      id: user.uid,
      googleId: user.providerData.find(p => p.providerId === 'google.com')?.uid || '',
      email: user.email,
      firstName: firstName,
      lastName: lastName,
      createdAt: new Date().toISOString(),
    }, { merge: true });
  };

  const handleSuccessfulLogin = (user: User) => {
    createUserProfileDocument(user);
    toast({
      title: 'Successfully signed in!',
      description: 'Redirecting to your dashboard...',
    });
    router.push('/dashboard');
  }

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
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

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const adminEmail = 'cahove16@gmail.com';
    const adminPassword = 'password';

    if (username !== adminEmail || password !== adminPassword) {
      toast({
        title: 'Invalid Credentials',
        description: 'Please check your username and password.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, adminEmail, adminPassword);
      handleSuccessfulLogin(userCredential.user);
    } catch (error: any) {
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, adminEmail, adminPassword);
          handleSuccessfulLogin(userCredential.user);
        } catch (creationError) {
          toast({
            title: 'Admin Creation Failed',
            description: 'Could not create the admin account.',
            variant: 'destructive',
          });
        }
      } else if (error.code === 'auth/wrong-password') {
        toast({
          title: 'Invalid Credentials',
          description: 'Please check your username and password.',
          variant: 'destructive',
        });
      }
      else {
        toast({
          title: 'Admin Login Failed',
          description: error.message,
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
                <TabsTrigger value="admin">Admin</TabsTrigger>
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
            <TabsContent value="admin" className="pt-4">
                <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="cahove16@gmail.com"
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
                    Login as Admin
                </Button>
                </form>
            </TabsContent>
            </Tabs>
        </CardContent>
    </Card>
  );
}
