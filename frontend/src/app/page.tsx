import { Container } from "@/components/ui/container";

export default function Home() {
  return (
    <main className="grid min-h-screen place-items-center bg-background py-16 text-foreground">
      <Container className="space-y-4 text-center">
        <h1 className="font-headline text-4xl font-normal tracking-normal text-primary-500 sm:text-6xl">
          Pesona Kulon Progo
        </h1>
        <p className="text-base text-foreground-muted">
          Jelajahi keindahan alam, budaya, dan kuliner Kulon Progo.
        </p>
      </Container>
    </main>
  );
}
