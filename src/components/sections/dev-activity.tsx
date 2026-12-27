import { ActivityPanels } from "@/components/activity/activity-panels";
import { Reveal } from "@/components/ui/reveal";

export function DevActivity() {
  return (
    <section
      id="activity"
      aria-labelledby="activity-heading"
      className="relative overflow-clip bg-panel text-panel-ink"
    >
      <div className="section-pad section-y">
        <div className="grid gap-y-8 lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <Reveal className="lg:col-span-8">
            <p className="eyebrow flex items-center gap-3 text-panel-ink/65">
              <span aria-hidden className="h-px w-8 bg-panel-ink/40" />
              06 — Dev Activity
            </p>
            <h2
              id="activity-heading"
              className="display mt-5 text-[clamp(2.9rem,6.9vw,7rem)] text-panel-ink"
            >
              Dev Activity
              <br />
              <span className="heading-green-outline">In The Open</span>
            </h2>
          </Reveal>
        </div>

        <ActivityPanels />
      </div>
    </section>
  );
}

