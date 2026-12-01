import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import {
  CheckIcon,
  EllipsisIcon,
  PencilIcon,
  PlusIcon,
  RepeatIcon,
} from "lucide-react";

import { RatingStars } from "@/components/brew/rating-stars";
import { RecipeReadout } from "@/components/brew/recipe-readout";
import { methodIcons } from "@/components/icons/methods";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { ToastDemo } from "./toast-demo";

export const metadata: Metadata = {
  title: "Styleguide · BrewDB",
};

const swatches = [
  { name: "paper", className: "bg-paper" },
  { name: "surface", className: "bg-surface" },
  { name: "sunken", className: "bg-sunken" },
  { name: "ink", className: "bg-ink" },
  { name: "muted-foreground", className: "bg-muted-foreground" },
  { name: "cherry", className: "bg-cherry" },
  { name: "line", className: "bg-line" },
  { name: "field", className: "bg-field" },
  { name: "sour", className: "bg-sour" },
  { name: "under", className: "bg-under" },
  { name: "balanced", className: "bg-balanced" },
  { name: "over", className: "bg-over" },
  { name: "bitter", className: "bg-bitter" },
  { name: "roast-light", className: "bg-roast-light" },
  { name: "roast-medium-light", className: "bg-roast-medium-light" },
  { name: "roast-medium", className: "bg-roast-medium" },
  { name: "roast-medium-dark", className: "bg-roast-medium-dark" },
  { name: "roast-dark", className: "bg-roast-dark" },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="mb-4 section-title">{title}</h2>
      {children}
    </section>
  );
}

function Spec({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <span className="text-xs text-muted-foreground">{label}</span>
      <div>{children}</div>
    </>
  );
}

export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="mx-auto flex w-full max-w-280 flex-col gap-6 px-4 py-8 md:px-8">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Styleguide</h1>
          <p className="mt-1 text-muted-foreground">
            Tokens and components. Only available in development.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <Section title="Palette">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {swatches.map((swatch) => (
            <div
              key={swatch.name}
              className="overflow-hidden rounded-lg border bg-surface text-xs"
            >
              <div className={`h-14 ${swatch.className}`} />
              <div className="px-2 py-1.5">{swatch.name}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Type">
        <div className="grid items-baseline gap-x-5 gap-y-4 sm:grid-cols-[200px_1fr]">
          <Spec label="page-title, 30/36, 720, wdth 112">
            <span className="page-title">Log a brew</span>
          </Spec>
          <Spec label="section-title, 18/24, 680, wdth 106">
            <span className="section-title">Best recipe per method</span>
          </Spec>
          <Spec label="text-base, 15/22, 420">
            Juicy blackcurrant up front, tomato leaf as it cools.
          </Spec>
          <Spec label="text-sm, 13/18">
            <Label>Water temperature</Label>
          </Spec>
          <Spec label="readout-xl, 64, wdth 68">
            <span className="readout-xl">2:41</span>
          </Spec>
          <Spec label="RecipeReadout lg">
            <RecipeReadout
              basis="water"
              doseG={15}
              outputG={250}
              tempC={94}
              timeS={175}
              size="lg"
            />
          </Spec>
          <Spec label="RecipeReadout md, yield">
            <RecipeReadout basis="yield" doseG={18} outputG={38} size="md" />
          </Spec>
          <Spec label="RecipeReadout sm">
            <RecipeReadout
              basis="water"
              doseG={14}
              outputG={210}
              tempC={85}
              timeS={120}
              size="sm"
            />
          </Spec>
          <Spec label="RecipeReadout sm, missing values">
            <RecipeReadout
              basis="water"
              doseG={17}
              outputG={null}
              tempC={null}
              timeS={null}
              size="sm"
            />
          </Spec>
        </div>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Buttons">
          <div className="flex flex-wrap gap-2">
            <Button>
              <CheckIcon />
              Save brew
            </Button>
            <Button variant="outline">
              <PencilIcon />
              Edit
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Cancel</Button>
            <Button variant="destructive">Delete brew</Button>
            <Button variant="link">View all</Button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button size="sm">
              <PlusIcon />
              Add bean
            </Button>
            <Button size="lg">Log a brew</Button>
            <Button variant="outline" size="icon" aria-label="More">
              <EllipsisIcon />
            </Button>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Brew again">
                  <RepeatIcon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Brew again</TooltipContent>
            </Tooltip>
            <Button disabled>Disabled</Button>
          </div>
        </Section>

        <Section title="Rating and badges">
          <div className="flex flex-wrap items-center gap-4">
            <RatingStars rating={7} size="lg" />
            <RatingStars rating={10} size="md" />
            <RatingStars rating={3} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="destructive">Destructive</Badge>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        </Section>
      </div>

      <Section title="Form controls">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sg-dose">Dose</Label>
            <Input id="sg-dose" inputMode="decimal" defaultValue="15.0" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sg-dose-error">Dose</Label>
            <Input
              id="sg-dose-error"
              inputMode="decimal"
              defaultValue="0"
              aria-invalid="true"
              aria-describedby="sg-dose-error-message"
            />
            <p id="sg-dose-error-message" className="text-xs text-destructive">
              Enter a dose between 0.1 and 500 g
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sg-method">Method</Label>
            <Select defaultValue="V60">
              <SelectTrigger id="sg-method" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="V60">V60</SelectItem>
                <SelectItem value="AEROPRESS">AeroPress</SelectItem>
                <SelectItem value="ESPRESSO">Espresso</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sg-brewed-at">Brewed at</Label>
            <Input id="sg-brewed-at" type="datetime-local" />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="sg-notes">Notes</Label>
            <Textarea
              id="sg-notes"
              placeholder="How did it taste? What would you change?"
            />
          </div>
          <div className="flex items-center gap-3">
            <Switch id="sg-inverted" />
            <Label htmlFor="sg-inverted">Inverted</Label>
          </div>
          <div className="flex flex-col gap-3">
            <Label id="sg-grind-label">Grind</Label>
            <Slider
              aria-labelledby="sg-grind-label"
              defaultValue={[24]}
              max={40}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label id="sg-filter-label">Filter</Label>
            <ToggleGroup
              type="single"
              variant="outline"
              defaultValue="paper"
              aria-labelledby="sg-filter-label"
            >
              <ToggleGroupItem value="paper">Paper</ToggleGroupItem>
              <ToggleGroupItem value="metal">Metal</ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
      </Section>

      <Section title="Overlays">
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Open dialog</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add bean</DialogTitle>
                <DialogDescription>
                  Add the bag you&apos;re brewing with so it&apos;s one tap next
                  time.
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="sg-bean-name">Name</Label>
                <Input id="sg-bean-name" placeholder="Kiamugumo AA" />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost">Cancel</Button>
                </DialogClose>
                <Button>Add bean</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Delete brew</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this brew?</AlertDialogTitle>
                <AlertDialogDescription>
                  The V60 brew from today at 08:12 will be deleted. This
                  can&apos;t be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction variant="destructive">
                  Delete brew
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">Open menu</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Edit</DropdownMenuItem>
              <DropdownMenuItem>Brew again</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                Delete brew
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">Open popover</Button>
            </PopoverTrigger>
            <PopoverContent>
              <p className="text-sm">
                Grind two clicks finer next time; it drew down fast.
              </p>
            </PopoverContent>
          </Popover>
        </div>
        <div className="mt-4">
          <ToastDemo />
        </div>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Command">
          <Command className="h-auto rounded-lg border">
            <CommandInput placeholder="Search methods" />
            <CommandList>
              <CommandEmpty>No methods found.</CommandEmpty>
              <CommandGroup heading="Methods">
                {Object.entries(methodIcons).map(([method, Icon]) => (
                  <CommandItem key={method}>
                    <Icon />
                    {method}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </Section>

        <Section title="Tabs">
          <Tabs defaultValue="shelf">
            <TabsList>
              <TabsTrigger value="shelf">On the shelf</TabsTrigger>
              <TabsTrigger value="archived">Archived</TabsTrigger>
            </TabsList>
            <TabsContent value="shelf" className="pt-3 text-muted-foreground">
              Five beans on the shelf.
            </TabsContent>
            <TabsContent
              value="archived"
              className="pt-3 text-muted-foreground"
            >
              No archived beans.
            </TabsContent>
          </Tabs>
        </Section>
      </div>

      <Section title="Brew method icons">
        <div className="grid grid-cols-5 gap-4 sm:grid-cols-10">
          {Object.entries(methodIcons).map(([method, Icon]) => (
            <div
              key={method}
              className="flex flex-col items-center gap-1.5 text-center text-xs text-muted-foreground"
            >
              <Icon className="size-8 text-foreground" strokeWidth={1.4} />
              <code>{method}</code>
            </div>
          ))}
        </div>
      </Section>
    </main>
  );
}
