"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast, Toaster } from "@/components/ui/toaster";

export function StyleguideInteractive() {
  return (
    <div className="flex flex-col gap-6">
      <Tabs defaultValue="due">
        <TabsList>
          <TabsTrigger value="due">Due</TabsTrigger>
          <TabsTrigger value="paid">Paid</TabsTrigger>
        </TabsList>
        <TabsContent value="due" className="pt-3">
          Payouts waiting to be paid.
        </TabsContent>
        <TabsContent value="paid" className="pt-3">
          Payouts already paid.
        </TabsContent>
      </Tabs>
      <div className="flex flex-wrap gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary">Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Assign</DropdownMenuItem>
            <DropdownMenuItem>Cancel job</DropdownMenuItem>
            <DropdownMenuItem disabled>Resolve dispute</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="secondary">Dialog</Button>
          </DialogTrigger>
          <DialogContent
            title="Cancel this job?"
            description="The customer is told by staff, not automatically."
          >
            <Button variant="danger">Cancel job</Button>
          </DialogContent>
        </Dialog>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="secondary">Sheet</Button>
          </SheetTrigger>
          <SheetContent title="Check in">
            <p>Slides up on phones, fades in on desktop.</p>
          </SheetContent>
        </Sheet>
        <Button variant="secondary" onClick={() => toast("Job accepted")}>
          Toast
        </Button>
      </div>
      <Toaster />
    </div>
  );
}
