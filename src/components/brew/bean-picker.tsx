"use client";

import { ChevronsUpDownIcon } from "lucide-react";
import { type Ref, useState } from "react";

import type { FieldControlProps } from "@/components/form-field";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { daysOffRoast, formatDaysOffRoast } from "@/lib/beans";
import type { BeanDTO } from "@/server/data/beans";

/** What the picker needs to show a bean. */
export type BeanOption = Pick<BeanDTO, "id" | "name" | "roaster" | "roastDate">;

const NO_BEAN = "none";

// Matches the name and roaster only; cmdk's default would also match the id.
function filterBeans(_value: string, search: string, keywords?: string[]) {
  const text = keywords?.join(" ").toLowerCase() ?? "";
  return text.includes(search.trim().toLowerCase()) ? 1 : 0;
}

function BeanSummary({ bean, today }: { bean: BeanOption; today: string }) {
  return (
    <span className="block min-w-0 text-left">
      <span className="block truncate font-semibold">{bean.name}</span>
      <span className="sr-only">, </span>
      <span className="block truncate text-sm font-normal text-muted-foreground">
        {bean.roaster}
        {bean.roastDate &&
          `, ${formatDaysOffRoast(daysOffRoast(bean.roastDate, today)).toLowerCase()}`}
      </span>
    </span>
  );
}

type BeanPickerProps = FieldControlProps & {
  labelId: string;
  ref?: Ref<HTMLButtonElement>;
  beans: readonly BeanOption[];
  /** YYYY-MM-DD, for days off roast. */
  today: string;
  value: string | null;
  onChange: (beanId: string | null) => void;
  onBlur?: () => void;
};

/** A button that opens a searchable list of the beans on the shelf. */
export function BeanPicker({
  id,
  labelId,
  ref,
  beans,
  today,
  value,
  onChange,
  onBlur,
  ...describedBy
}: BeanPickerProps) {
  const [open, setOpen] = useState(false);
  const selected = beans.find((bean) => bean.id === value);
  const valueId = `${id}-value`;

  function choose(beanId: string | null) {
    onChange(beanId);
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          ref={ref}
          id={id}
          type="button"
          variant="outline"
          // The label alone would replace the button's text as its name, so
          // name it by both: "Bean, Kiamugumo AA, Ridgeline Roasters".
          aria-labelledby={`${labelId} ${valueId}`}
          {...describedBy}
          onBlur={onBlur}
          className="h-auto min-h-9.5 w-full justify-between px-2.5 py-1.5 text-base font-normal whitespace-normal"
        >
          <span id={valueId} className="min-w-0">
            {selected ? (
              <BeanSummary bean={selected} today={today} />
            ) : (
              <span className="text-muted-foreground">Choose a bean</span>
            )}
          </span>
          <ChevronsUpDownIcon
            aria-hidden="true"
            className="text-muted-foreground"
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-72 p-0"
      >
        <Command filter={filterBeans}>
          <CommandInput placeholder="Search beans" aria-label="Search beans" />
          <CommandList>
            <CommandEmpty>
              {beans.length > 0
                ? "No beans match."
                : "No beans on the shelf yet."}
            </CommandEmpty>
            <CommandGroup>
              {beans.map((bean) => (
                <CommandItem
                  key={bean.id}
                  value={bean.id}
                  keywords={[bean.name, bean.roaster]}
                  data-checked={bean.id === value}
                  onSelect={() => choose(bean.id)}
                >
                  <BeanSummary bean={bean} today={today} />
                </CommandItem>
              ))}
              {value && (
                <CommandItem
                  value={NO_BEAN}
                  keywords={["No bean"]}
                  onSelect={() => choose(null)}
                >
                  No bean
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
