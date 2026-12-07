/** One full-width statement whose words brighten as it scrolls past. */
export function Statement({ text }: { text: string }) {
  return (
    <section className="bg-bg px-6 py-[72px] md:py-[120px]">
      <p data-statement className="t-display mx-auto max-w-5xl text-center">
        {text.split(" ").map((word, i) => (
          <span key={`${word}-${i}`} data-word className="inline-block">
            {word}&nbsp;
          </span>
        ))}
      </p>
    </section>
  );
}
