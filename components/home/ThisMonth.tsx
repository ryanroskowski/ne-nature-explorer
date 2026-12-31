"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "@/components/ui/AppLink";
import MoreLink from "@/components/ui/MoreLink";
import MonthSelector, { MONTHS } from "@/components/browse/MonthSelector";
import type { MonthPick } from "@/lib/data/this-month";

/** What to look for month by month, opening on the visitor's current month. */
export default function ThisMonth({
  picks,
  builtMonth,
}: {
  picks: MonthPick[][];
  /** The month when the page was built, shown until the browser takes over. */
  builtMonth: number;
}) {
  const [month, setMonth] = useState(builtMonth);

  useEffect(() => {
    // The page is prerendered, so today's date is only known in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMonth(new Date().getMonth());
  }, []);

  const { key, label } = MONTHS[month];

  return (
    <section className="page-shell pt-14 sm:pt-20" aria-labelledby="this-month">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id="this-month" className="text-3xl font-bold sm:text-4xl">
          What to look for in {label}
        </h2>
        <MoreLink href={`/browse/monthly?month=${key}`}>Everything seen in {label}</MoreLink>
      </div>

      <div className="mt-4">
        <MonthSelector
          selectedMonth={key}
          availableMonths={MONTHS.map((m) => m.key)}
          onSelect={(selected) => setMonth(MONTHS.findIndex((m) => m.key === selected))}
        />
      </div>

      <ul className="grid gap-x-10 gap-y-7 md:grid-cols-2 xl:grid-cols-3">
        {picks[month].map((pick) => (
          <li key={pick.slug}>
            <Link href={`/species/${pick.slug}`} className="group flex gap-4">
              <span className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-paper-dark sm:h-32 sm:w-32">
                <Image src={pick.photoUrl} alt="" fill className="object-cover" sizes="128px" />
              </span>
              <span className="min-w-0 self-center">
                <span className="link-title block font-display text-lg font-semibold capitalize leading-snug">
                  {pick.commonName}
                </span>
                <span className="mt-1 line-clamp-4 text-base leading-snug text-text-secondary">
                  {pick.note}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
