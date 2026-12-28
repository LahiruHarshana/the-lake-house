import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { HousekeepingBoardPanel } from "@/components/admin/housekeeping-board-panel";
import { isDatabaseConfigured } from "@/config/env";
import { getHousekeepingBoard } from "@/server/services/housekeeping-board-service";

type Props = { searchParams: Promise<{ filter?: string }> };

export default async function HousekeepingPage({ searchParams }: Props) {
  await connection();
  const { filter } = await searchParams;
  const initialRooms = isDatabaseConfigured() ? await getHousekeepingBoard() : [];
  return (
    <div>
      <AdminHeading eyebrow="Accommodation" title="Housekeeping board" description="Physical room readiness using live inventory and reservation occupancy." />
      <HousekeepingBoardPanel initialFilter={filter} initialRooms={initialRooms} />
    </div>
  );
}