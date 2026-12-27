import { OpenSourcePrs } from "@/components/open-source/open-source-prs";

export function OpenSource() {
  return (
    <section
      id="open-source"
      aria-labelledby="open-source-heading"
      className="relative overflow-clip bg-panel text-panel-ink"
    >
      <div className="section-pad section-y">
        <OpenSourcePrs />
      </div>
    </section>
  );
}

