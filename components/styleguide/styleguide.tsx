import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusPill } from "@/components/ui/status-pill";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { StyleguideInteractive } from "./interactive";

const COLOURS = [
  ["bg", "bg-bg"],
  ["surface", "bg-surface"],
  ["surface-warm", "bg-surface-warm"],
  ["ink", "bg-ink"],
  ["ink-muted", "bg-ink-muted"],
  ["night", "bg-night"],
  ["line", "bg-line"],
  ["accent", "bg-accent"],
  ["accent-ink", "bg-accent-ink"],
  ["good", "bg-good"],
  ["warn", "bg-warn"],
  ["bad", "bg-bad"],
] as const;

const TYPE = [
  ["Display", "t-display", "Pay when it's done."],
  ["H1", "t-h1", "Gate-ready contractors"],
  ["H2", "t-h2", "How it works"],
  ["H3", "t-h3", "Geyser valve replacement"],
  ["Body", "", "A contractor who is cleared at your gate, paid only once you sign off."],
  ["Small", "t-small", "Booked for Tuesday between 08:00 and 10:00."],
  ["Label", "t-label", "01 / How it works"],
  ["Numbers", "t-num text-2xl", "R 1 250.00  HC-1042"],
] as const;

const RADII = [
  ["r-sm 8px", "rounded-sm"],
  ["r-md 16px", "rounded-md"],
  ["r-lg 24px", "rounded-lg"],
  ["r-pill", "rounded-pill"],
] as const;

// Forced visual states so every state can be seen at once in a screenshot.
const FORCED = {
  default: "",
  hover: "brightness-110",
  focus: "outline-2 outline-offset-2 outline-accent",
  active: "scale-[0.98]",
} as const;

function Section({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 border-t border-line pt-8">
      <p className="t-label text-ink-muted">{label}</p>
      <h2 className="t-h2">{title}</h2>
      {children}
    </section>
  );
}

export function Styleguide() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-10 md:px-8">
      <header className="flex flex-col gap-2">
        <h1 className="t-h1">Style guide</h1>
        <p className="measure text-ink-muted">
          Every token and component from DESIGN.md, in every state. Staff only.
        </p>
      </header>

      <Section label="01 / Colour" title="Colour tokens">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {COLOURS.map(([name, cls]) => (
            <div key={name} className="flex flex-col gap-2">
              <div className={`h-16 rounded-md border border-line ${cls}`} />
              <code className="text-sm">--{name}</code>
            </div>
          ))}
        </div>
      </Section>

      <Section label="02 / Type" title="Type scale">
        <div className="flex flex-col gap-5">
          {TYPE.map(([name, cls, sample]) => (
            <div key={name} className="grid gap-1 md:grid-cols-[8rem_1fr] md:items-baseline">
              <span className="t-small text-ink-muted">{name}</span>
              <span className={cls}>{sample}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section label="03 / Shape" title="Space, radius and shadow">
        <div className="flex flex-wrap items-end gap-3">
          {[1, 2, 3, 4, 6, 8, 12, 16, 24, 30].map((n) => (
            <div key={n} className="flex flex-col items-center gap-1">
              <div className="bg-accent" style={{ width: n * 4, height: n * 4 }} />
              <span className="t-small text-ink-muted">{n * 4}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-4">
          {RADII.map(([name, cls]) => (
            <div
              key={name}
              className={`flex h-20 w-32 items-center justify-center border border-line bg-surface ${cls}`}
            >
              <span className="t-small">{name}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-6">
          <div className="flex h-24 w-40 items-center justify-center rounded-md bg-surface shadow-sm">
            shadow-sm
          </div>
          <div className="flex h-24 w-40 items-center justify-center rounded-md bg-surface shadow-lg">
            shadow-lg
          </div>
        </div>
      </Section>

      <Section label="04 / Glass" title="Liquid glass">
        <p className="measure text-ink-muted">
          Shown over the darkest and lightest backdrops it may sit on. Text contrast is checked by a
          unit test.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {(["bg-night", "bg-surface"] as const).map((backdrop) => (
            <div key={backdrop} className={`grain flex flex-col gap-4 rounded-lg p-6 ${backdrop}`}>
              <div className="glass-light rounded-pill px-5 py-3">Light glass: Book a service</div>
              <div className="glass-dark rounded-lg p-5">
                <p className="t-label">Step 2</p>
                <p>A cleared contractor arrives.</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section label="05 / Buttons" title="Buttons in every state">
        <div className="flex flex-col gap-4">
          {(["primary", "secondary", "ghost", "danger", "link"] as const).map((variant) => (
            <div key={variant} className="flex flex-wrap items-center gap-3">
              <span className="w-24 t-small text-ink-muted">{variant}</span>
              {(Object.keys(FORCED) as Array<keyof typeof FORCED>).map((state) => (
                <Button key={state} variant={variant} className={FORCED[state]}>
                  {state}
                </Button>
              ))}
              <Button variant={variant} disabled>
                disabled
              </Button>
              <Button variant={variant} loading>
                loading
              </Button>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <span className="w-24 t-small text-ink-muted">sizes</span>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large pill</Button>
            <Button size="touch">
              <Mail aria-hidden strokeWidth={1.5} /> Touch 48px
            </Button>
          </div>
        </div>
      </Section>

      <Section label="06 / Forms" title="Fields in every state">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sg-default">Default</Label>
            <Input id="sg-default" placeholder="Stand number" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sg-focus">Focus</Label>
            <Input
              id="sg-focus"
              defaultValue="1002"
              className="outline-2 outline-offset-2 outline-accent"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sg-hover">Hover</Label>
            <Input id="sg-hover" defaultValue="Midlands" className="border-ink-muted" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sg-invalid">Invalid</Label>
            <Input
              id="sg-invalid"
              aria-invalid="true"
              aria-describedby="sg-invalid-msg"
              defaultValue="abc"
            />
            <span id="sg-invalid-msg" className="t-small text-bad">
              Enter a stand number.
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sg-disabled">Disabled</Label>
            <Input id="sg-disabled" disabled defaultValue="Locked" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sg-notes">Notes</Label>
            <Textarea id="sg-notes" placeholder="Anything the contractor should know" />
          </div>
        </div>
      </Section>

      <Section label="07 / Status" title="Status pills, cards and loading">
        <div className="flex flex-wrap gap-2">
          <StatusPill tone="good">Signed off</StatusPill>
          <StatusPill tone="warn">Expires in 12 days</StatusPill>
          <StatusPill tone="bad">Insurance expired</StatusPill>
          <StatusPill tone="neutral">New</StatusPill>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardTitle>Static card</CardTitle>
            <p className="t-small text-ink-muted">Solid surface for forms and jobs.</p>
          </Card>
          <Card interactive className="shadow-sm md:-translate-y-0.5">
            <CardTitle>Hovered card</CardTitle>
            <p className="t-small text-ink-muted">Lifts 2px with shadow-sm on desktop.</p>
          </Card>
          <Card aria-busy="true">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-1/2" />
          </Card>
        </div>
      </Section>

      <Section label="08 / Table" title="Table">
        <Table>
          <THead>
            <TR>
              <TH>Job</TH>
              <TH>Contractor</TH>
              <TH>Status</TH>
              <TH className="text-right">Amount</TH>
            </TR>
          </THead>
          <TBody>
            <TR>
              <TD className="t-label whitespace-nowrap">HC-1042</TD>
              <TD>Reliable Plumbing</TD>
              <TD>
                <StatusPill tone="warn">Due</StatusPill>
              </TD>
              <TD className="t-num whitespace-nowrap text-right">R 1 075.00</TD>
            </TR>
            <TR>
              <TD className="t-label whitespace-nowrap">HC-1043</TD>
              <TD>Spark Electrical</TD>
              <TD>
                <StatusPill tone="good">Paid</StatusPill>
              </TD>
              <TD className="t-num whitespace-nowrap text-right">R 860.00</TD>
            </TR>
          </TBody>
        </Table>
      </Section>

      <Section label="09 / Interactive" title="Tabs, menu, dialog, sheet and toast">
        <StyleguideInteractive />
      </Section>
    </div>
  );
}
