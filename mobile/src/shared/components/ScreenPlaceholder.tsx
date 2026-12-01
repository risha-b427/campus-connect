import { EmptyState, Screen } from "@/shared/ui/components";

type ScreenPlaceholderProps = {
  title: string;
  message?: string;
};

// For screens that aren't built yet. Matches the rest of the app.
export function ScreenPlaceholder({ title, message = "We're still building this one." }: ScreenPlaceholderProps) {
  return (
    <Screen>
      <EmptyState title={`${title} is coming soon`} message={message} />
    </Screen>
  );
}
