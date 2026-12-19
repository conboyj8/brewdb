import { methodIcons } from "@/components/icons/methods";
import { BREW_METHODS, type BrewMethod } from "@/lib/brew-methods";

type MethodPickerProps = {
  /** The radio group's name, shared by every tile. */
  name: string;
  /** The id of the element that names the group. */
  labelledBy: string;
  value: BrewMethod;
  onChange: (method: BrewMethod) => void;
};

/**
 * A tile per method. The tiles are native radio buttons, so the arrow keys
 * move between them and Tab treats the group as one stop.
 */
export function MethodPicker({
  name,
  labelledBy,
  value,
  onChange,
}: MethodPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      // A strip that scrolls sideways on phones, running to the panel's edges.
      className="-mx-5 flex gap-2 overflow-x-auto px-5 py-0.5 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0"
    >
      {BREW_METHODS.map((method) => {
        const Icon = methodIcons[method.id];
        return (
          <label
            key={method.id}
            className="group relative flex min-w-19 shrink-0 cursor-pointer flex-col items-center gap-2 rounded-lg border bg-card px-1.5 pt-3.5 pb-2.5 text-center text-sm leading-4 font-medium text-muted-foreground has-checked:border-foreground has-checked:text-foreground has-checked:ring-1 has-checked:ring-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
          >
            <input
              type="radio"
              name={name}
              value={method.id}
              checked={value === method.id}
              onChange={() => onChange(method.id)}
              className="sr-only"
            />
            <Icon className="size-8 text-foreground" strokeWidth={1.4} />
            {method.label}
            <span
              aria-hidden="true"
              className="absolute top-2 right-2 hidden size-2 rounded-full bg-cherry group-has-checked:block"
            />
          </label>
        );
      })}
    </div>
  );
}
