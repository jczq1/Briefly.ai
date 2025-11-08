
'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useUser, useFirestore, useMemoFirebase, useDoc } from "@/firebase";
import { useEffect, useTransition, useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { useRouter } from "next/navigation";
import { sendTestEmail } from "@/app/actions/sendEmail";

const settingsSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email(),
  newsletter: z.boolean().default(false),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

// Define a type for the user profile data stored in Firestore
interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  newsletter_on?: boolean;
}

const EMAIL_COOLDOWN_KEY = 'briefly_email_cooldown_timestamp';
const COOLDOWN_DURATION_MS = 30000; // 30 seconds

export function SettingsForm() {
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [cooldownTimeLeft, setCooldownTimeLeft] = useState(0);

  useEffect(() => {
    const lastSentTime = localStorage.getItem(EMAIL_COOLDOWN_KEY);
    if (lastSentTime) {
      const timePassed = Date.now() - parseInt(lastSentTime, 10);
      if (timePassed < COOLDOWN_DURATION_MS) {
        setCooldownTimeLeft(Math.ceil((COOLDOWN_DURATION_MS - timePassed) / 1000));
      }
    }
  }, []);

  useEffect(() => {
    if (cooldownTimeLeft <= 0) return;

    const timer = setTimeout(() => {
      setCooldownTimeLeft(cooldownTimeLeft - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [cooldownTimeLeft]);


  // Create a memoized reference to the user's document in Firestore
  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, "users", user.uid);
  }, [user, firestore]);

  // Use the useDoc hook to get real-time updates for the user's profile data
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      name: "",
      email: "",
      newsletter: false,
    },
  });

  useEffect(() => {
    // We only want to reset the form data once the user profile is loaded from Firestore.
    // This avoids hydration errors and ensures the form is populated with the correct data.
    if (userProfile) {
      const fullName = `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim();
      form.reset({
        name: fullName || user?.displayName || "",
        email: userProfile.email || user?.email || "",
        newsletter: userProfile.newsletter_on ?? false, 
      });
    }
  }, [user, userProfile, form]);


  async function onSubmit(data: SettingsFormValues) {
    if (!user || !userDocRef) {
      toast({
        title: "Error",
        description: "You must be logged in to update settings.",
        variant: "destructive",
      });
      return;
    }

    try {
      // 1. Update Firebase Authentication display name
      await updateProfile(user, { displayName: data.name });

      // 2. Update Firestore document (using set with merge to create if not exists)
      const nameParts = data.name.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ');

      await setDoc(userDocRef, { 
        firstName: firstName,
        lastName: lastName,
        newsletter_on: data.newsletter,
      }, { merge: true });
      
      toast({
        title: "Settings updated!",
        description: "Your preferences have been saved.",
      });

      // Force a refresh of the page to get the latest user data
      router.refresh();

    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: "Update failed",
        description: "Could not save your changes. Please try again.",
        variant: "destructive",
      });
    }
  }

  const handleSendTestEmail = () => {
    if (!user || !user.email) {
       toast({
        title: "Error",
        description: "You must be logged in to send a test email.",
        variant: "destructive",
      });
      return;
    }

    if (cooldownTimeLeft > 0) {
      return;
    }

    startTransition(async () => {
      try {
        await sendTestEmail({ to: user.email! });
        toast({
          title: "Email Sent!",
          description: `A test email has been sent to ${user.email}.`,
        });
        localStorage.setItem(EMAIL_COOLDOWN_KEY, Date.now().toString());
        setCooldownTimeLeft(Math.ceil(COOLDOWN_DURATION_MS / 1000));
      } catch (error) {
        console.error("Error sending test email:", error);
        toast({
          title: "Email Failed",
          description: "Could not send the test email. Please try again.",
          variant: "destructive",
        });
      }
    });
  }

  const isLoading = isUserLoading || isProfileLoading;
  const isEmailButtonDisabled = isPending || cooldownTimeLeft > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile Settings</CardTitle>
        <CardDescription>Manage your account and newsletter preferences.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Your name" {...field} disabled={isLoading} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="Your email" {...field} readOnly />
                  </FormControl>
                  <FormDescription>
                    Your email address cannot be changed.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="newsletter"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Daily Newsletter</FormLabel>
                    <FormDescription>
                      Receive daily news summaries in your inbox.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isLoading}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <div className="flex gap-2">
              <Button type="submit" disabled={form.formState.isSubmitting || isLoading}>
                {form.formState.isSubmitting || isLoading ? "Saving..." : "Save Changes"}
              </Button>
               <Button type="button" variant="outline" onClick={handleSendTestEmail} disabled={isEmailButtonDisabled}>
                {isPending
                  ? "Sending..."
                  : cooldownTimeLeft > 0
                  ? `Wait ${cooldownTimeLeft}s`
                  : "Send Test Email"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
