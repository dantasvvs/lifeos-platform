import { SplitText } from "@/components/motion/reveal";

/** Title and one-line lead of a sign-in page. The title rises in word by word. */
export function AuthHeading({ title, lead }: { title: string; lead: string }) {
  return (
    <header className="mb-9">
      <SplitText
        as="h1"
        onScroll={false}
        delay={0.1}
        text={title}
        className="font-display text-[clamp(2.25rem,4.2vw,3.25rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-fg"
      />
      <p className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-fg-muted motion-safe:animate-[rise-in_0.7s_cubic-bezier(.16,1,.3,1)_0.25s_backwards]">{lead}</p>
    </header>
  );
}
