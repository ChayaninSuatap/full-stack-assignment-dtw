"use client";

import { type FC, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConcertList } from "@/components/concerts/ConcertList";
import { CreateConcertForm } from "./CreateConcertForm";

const TAB_TRIGGER =
  "h-11 flex-none px-4 text-base sm:text-lg data-active:text-cta after:bg-cta";

/**
 * Overview (the concert list) and Create; a new concert brings you back to
 * Overview, which mounts the list again and so loads the new concert.
 */
export const ConcertTabs: FC = () => {
  const [tab, setTab] = useState("overview");

  return (
    <Tabs value={tab} onValueChange={setTab} className="gap-6">
      <TabsList variant="line" className="h-auto gap-4">
        <TabsTrigger value="overview" className={TAB_TRIGGER}>
          Overview
        </TabsTrigger>
        <TabsTrigger value="create" className={TAB_TRIGGER}>
          Create
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <ConcertList />
      </TabsContent>
      <TabsContent value="create">
        <CreateConcertForm onCreated={() => setTab("overview")} />
      </TabsContent>
    </Tabs>
  );
};
