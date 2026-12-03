"use client";

import { SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { beanShelfHref } from "@/lib/beans";

const DEBOUNCE_MS = 300;

type BeanSearchProps = {
  /** The search in the URL. */
  q: string;
  archived: boolean;
};

/**
 * Updates ?q= as you type. Without JavaScript it's a plain GET form, so
 * pressing Enter still searches.
 */
export function BeanSearch({ q, archived }: BeanSearchProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Follow the URL when it changes from elsewhere (Clear search, the back
  // button), but never while someone is typing: the URL lags their input.
  useEffect(() => {
    const input = inputRef.current;
    if (input && document.activeElement !== input) input.value = q;
  }, [q]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function search(value: string) {
    clearTimeout(timer.current);
    startTransition(() => {
      // replace, not push: one history entry per keystroke would make Back useless.
      router.replace(beanShelfHref({ archived, q: value }), { scroll: false });
    });
  }

  return (
    <form
      role="search"
      action="/beans"
      onSubmit={(event) => {
        event.preventDefault();
        search(inputRef.current?.value ?? "");
      }}
      className="w-full sm:w-70"
    >
      {archived && <input type="hidden" name="tab" value="archived" />}
      <InputGroup aria-busy={isPending}>
        <InputGroupAddon>
          <SearchIcon aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          ref={inputRef}
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search beans or roasters"
          aria-label="Search beans"
          onChange={(event) => {
            const { value } = event.target;
            clearTimeout(timer.current);
            timer.current = setTimeout(() => search(value), DEBOUNCE_MS);
          }}
        />
      </InputGroup>
    </form>
  );
}
